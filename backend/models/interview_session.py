from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, func
from database.connection import Base


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    role = Column(String(150), nullable=False)
    interview_type = Column(String(50), nullable=False)   # Technical / HR / Behavioral
    difficulty = Column(String(50), nullable=False)       # Beginner / Intermediate / Advanced

    questions = Column(JSON, nullable=False)              # list[str]
    answers = Column(JSON, nullable=True)                 # list[str]
    evaluation = Column(JSON, nullable=True)              # AI feedback

    overall_score = Column(Integer, nullable=True)
    status = Column(String(30), nullable=False, default="in_progress")  # in_progress / completed

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)