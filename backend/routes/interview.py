from datetime import datetime, timezone
from typing import List, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from models.career_profile import CareerProfile
from models.resume import Resume
from models.interview_session import InterviewSession
from utils.security import get_current_user
from services.interview_ai import (
    generate_interview_questions,
    evaluate_interview
)

router = APIRouter(
    prefix="/interview",
    tags=["Mock Interview"]
)


class StartInterviewRequest(BaseModel):
    role: str
    interviewType: Literal["Technical", "HR", "Behavioral"]
    difficulty: Literal["Beginner", "Intermediate", "Advanced"]
    questionCount: int = 5
    jobDescription: str = Field(default="", max_length=6000)
    useResume: bool = True


class SubmitInterviewRequest(BaseModel):
    answers: List[str]


def _serialize(session: InterviewSession, include_details: bool = True):
    data = {
        "id": session.id,
        "role": session.role,
        "interview_type": session.interview_type,
        "difficulty": session.difficulty,
        "status": session.status,
        "overall_score": session.overall_score,
        "question_count": len(session.questions or []),
        "created_at": session.created_at.isoformat() if session.created_at else None,
    }

    if include_details:
        data["questions"] = session.questions
        data["answers"] = session.answers
        data["evaluation"] = session.evaluation

    return data


@router.post("/start")
def start_interview(
    request: StartInterviewRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    role = request.role.strip()

    if not role:
        raise HTTPException(status_code=400, detail="Please enter a target role.")

    count = max(3, min(10, request.questionCount))

    # Use the saved career profile (if any) to personalise questions
    profile = db.query(CareerProfile).filter(
        CareerProfile.user_id == current_user.id
    ).first()
    skills = profile.skills if profile else ""

    resume_text = ""
    if request.useResume:
        resume = db.query(Resume).filter(
            Resume.user_id == current_user.id
        ).first()
        resume_text = resume.text if resume else ""

    try:
        questions = generate_interview_questions(
            role=role,
            interview_type=request.interviewType,
            difficulty=request.difficulty,
            skills=skills,
            count=count,
            resume_text=resume_text,
            job_description=request.jobDescription.strip()
        )

        session = InterviewSession(
            user_id=current_user.id,
            role=role,
            interview_type=request.interviewType,
            difficulty=request.difficulty,
            questions=questions,
            status="in_progress"
        )

        db.add(session)
        db.commit()
        db.refresh(session)

        return _serialize(session)

    except RuntimeError as error:
        db.rollback()
        raise HTTPException(status_code=502, detail=str(error))

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to start the interview."
        )


@router.post("/{session_id}/submit")
def submit_interview(
    session_id: int,
    request: SubmitInterviewRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(InterviewSession).filter(
        InterviewSession.id == session_id,
        InterviewSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found.")

    if session.status == "completed":
        raise HTTPException(status_code=400, detail="This interview is already completed.")

    if len(request.answers) != len(session.questions):
        raise HTTPException(
            status_code=400,
            detail="Number of answers must match number of questions."
        )

    try:
        evaluation = evaluate_interview(
            role=session.role,
            interview_type=session.interview_type,
            difficulty=session.difficulty,
            questions=session.questions,
            answers=request.answers
        )

        session.answers = request.answers
        session.evaluation = evaluation
        session.overall_score = evaluation["overall_score"]
        session.status = "completed"
        session.completed_at = datetime.now(timezone.utc)

        db.commit()
        db.refresh(session)

        return _serialize(session)

    except RuntimeError as error:
        db.rollback()
        raise HTTPException(status_code=502, detail=str(error))

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to evaluate the interview."
        )


@router.get("/sessions")
def list_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    sessions = db.query(InterviewSession).filter(
        InterviewSession.user_id == current_user.id
    ).order_by(InterviewSession.created_at.desc()).all()

    return {"sessions": [_serialize(s, include_details=False) for s in sessions]}


@router.get("/sessions/{session_id}")
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(InterviewSession).filter(
        InterviewSession.id == session_id,
        InterviewSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found.")

    return _serialize(session)