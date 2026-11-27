from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from models.resume import Resume
from utils.security import get_current_user
from services.resume_parser import extract_resume_text, MAX_BYTES
from services.resume_ai import analyze_resume_match

router = APIRouter(prefix="/resume", tags=["Resume Intelligence"])


class AnalyzeRequest(BaseModel):
    jobDescription: str = Field(min_length=30, max_length=6000)


def _summary(resume: Resume):
    return {
        "has_resume": True,
        "filename": resume.filename,
        "characters": len(resume.text),
        "preview": resume.text[:400],
        "updated_at": (
            (resume.updated_at or resume.created_at).isoformat()
            if (resume.updated_at or resume.created_at) else None
        ),
    }


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    data = await file.read(MAX_BYTES + 1)

    try:
        text = extract_resume_text(file.filename, data)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()

    if resume:
        resume.filename = file.filename[:255]
        resume.text = text
    else:
        resume = Resume(
            user_id=current_user.id,
            filename=file.filename[:255],
            text=text
        )
        db.add(resume)

    try:
        db.commit()
        db.refresh(resume)
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Unable to save the resume.")

    return _summary(resume)


@router.get("")
def get_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    return _summary(resume) if resume else {"has_resume": False}


@router.delete("")
def delete_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()

    if resume:
        db.delete(resume)
        db.commit()

    return {"message": "Resume deleted."}


@router.post("/analyze")
def analyze_resume(
    request: AnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()

    if not resume:
        raise HTTPException(status_code=404, detail="Please upload your resume first.")

    try:
        return analyze_resume_match(resume.text, request.jobDescription)
    except RuntimeError as error:
        raise HTTPException(status_code=502, detail=str(error))
