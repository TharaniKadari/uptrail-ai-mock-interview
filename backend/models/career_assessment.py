from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, func
from database.connection import Base


class CareerAssessment(Base):
    __tablename__ = "career_assessments"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    readiness_score = Column(Integer, nullable=False)
    summary = Column(String, nullable=False)

    career_matches = Column(JSON, nullable=False)
    skill_gaps = Column(JSON, nullable=False)
    recommended_skills = Column(JSON, nullable=False)
    roadmap = Column(JSON, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())