from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, func
from database.connection import Base


class CareerProfile(Base):
    __tablename__ = "career_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    education = Column(String(100), nullable=False)
    degree = Column(String(150), nullable=False)
    college = Column(String(200), nullable=False)
    current_year = Column(String(50), nullable=False)
    graduation_year = Column(Integer, nullable=False)

    skills = Column(String(1000), nullable=False)
    interests = Column(String(1000), nullable=False)

    career_goal = Column(String(150), nullable=False)
    preferred_role = Column(String(150), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )