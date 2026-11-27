
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.connection import Base, engine
from routes.auth import router as auth_router
from routes.career import router as career_router
from routes.interview import router as interview_router
from routes.resume import router as resume_router

# Import models so SQLAlchemy can create their tables
from models.user import User
from models.career_profile import CareerProfile
from models.career_assessment import CareerAssessment
from models.interview_session import InterviewSession
from models.resume import Resume

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="UPTRAIL API",
    description="AI-Powered Career Development Platform",
    version="1.0.0"
)

# Frontend connection. Add deployed URLs via CORS_ORIGINS="https://a.com,https://b.com"
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:5176",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5176",
] + [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication routes
app.include_router(auth_router)

# Career profile routes
app.include_router(career_router)

# Mock interview routes
app.include_router(interview_router)

# Resume upload + job-description matching
app.include_router(resume_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to UPTRAIL API!",
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "platform": "UPTRAIL"
    }
