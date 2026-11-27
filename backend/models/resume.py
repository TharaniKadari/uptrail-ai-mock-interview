from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from database.connection import Base


class Resume(Base):
    """One uploaded resume per user (re-uploading replaces it)."""
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True
    )

    filename = Column(String(255), nullable=False)
    text = Column(Text, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
