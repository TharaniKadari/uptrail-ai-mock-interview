from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database.connection import get_db
from models.career_profile import CareerProfile
from models.career_assessment import CareerAssessment
from models.user import User
from utils.security import get_current_user
from services.career_ai import generate_career_insights

router = APIRouter(
    prefix="/career",
    tags=["Career Profile"]
)


class CareerProfileRequest(BaseModel):
    education: str
    degree: str
    college: str
    currentYear: str
    graduationYear: int
    skills: str
    interests: str
    careerGoal: str
    preferredRole: str


@router.post("/profile")
def save_career_profile(
    profile: CareerProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing_profile = db.query(CareerProfile).filter(
        CareerProfile.user_id == current_user.id
    ).first()

    if existing_profile:
        existing_profile.education = profile.education
        existing_profile.degree = profile.degree
        existing_profile.college = profile.college
        existing_profile.current_year = profile.currentYear
        existing_profile.graduation_year = profile.graduationYear
        existing_profile.skills = profile.skills
        existing_profile.interests = profile.interests
        existing_profile.career_goal = profile.careerGoal
        existing_profile.preferred_role = profile.preferredRole

    else:
        new_profile = CareerProfile(
            user_id=current_user.id,
            education=profile.education,
            degree=profile.degree,
            college=profile.college,
            current_year=profile.currentYear,
            graduation_year=profile.graduationYear,
            skills=profile.skills,
            interests=profile.interests,
            career_goal=profile.careerGoal,
            preferred_role=profile.preferredRole
        )

        db.add(new_profile)

    try:
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save career profile."
        )

    return {
        "message": "Career profile saved successfully!"
    }


@router.get("/profile")
def get_career_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(CareerProfile).filter(
        CareerProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Career profile not found."
        )

    return {
        "education": profile.education,
        "degree": profile.degree,
        "college": profile.college,
        "currentYear": profile.current_year,
        "graduationYear": profile.graduation_year,
        "skills": profile.skills,
        "interests": profile.interests,
        "careerGoal": profile.career_goal,
        "preferredRole": profile.preferred_role
    }


# Generate and save career assessment
@router.post("/discover")
def discover_careers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(CareerProfile).filter(
        CareerProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Please complete your career profile first."
        )

    profile_data = {
        "education": profile.education,
        "degree": profile.degree,
        "current_year": profile.current_year,
        "graduation_year": profile.graduation_year,
        "skills": profile.skills,
        "interests": profile.interests,
        "career_goal": profile.career_goal,
        "preferred_role": profile.preferred_role
    }

    try:
        insights = generate_career_insights(profile_data)

        # Save AI-generated assessment in PostgreSQL
        new_assessment = CareerAssessment(
            user_id=current_user.id,
            readiness_score=insights["readiness_score"],
            summary=insights["summary"],
            career_matches=insights["career_matches"],
            skill_gaps=insights["skill_gaps"],
            recommended_skills=insights["recommended_skills"],
            roadmap=insights["roadmap"]
        )

        db.add(new_assessment)
        db.commit()
        db.refresh(new_assessment)

        return {
            "message": "Career insights generated and saved successfully!",
            "assessment_id": new_assessment.id,
            "insights": insights
        }

    except RuntimeError as error:
        db.rollback()
        raise HTTPException(
            status_code=502,
            detail=str(error)
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to generate or save career assessment."
        )


# Retrieve previous career assessments
@router.get("/assessments")
def get_career_assessments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    assessments = db.query(CareerAssessment).filter(
        CareerAssessment.user_id == current_user.id
    ).order_by(
        CareerAssessment.created_at.desc()
    ).all()

    return {
        "assessments": [
            {
                "id": assessment.id,
                "readiness_score": assessment.readiness_score,
                "summary": assessment.summary,
                "career_matches": assessment.career_matches,
                "skill_gaps": assessment.skill_gaps,
                "recommended_skills": assessment.recommended_skills,
                "roadmap": assessment.roadmap,
                "created_at": (
                    assessment.created_at.isoformat()
                    if assessment.created_at else None
                )
            }
            for assessment in assessments
        ]
    }