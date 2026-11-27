# UPTRAIL – AI Mock Interview & Career Platform

An AI-powered platform where students and professionals can discover career paths, upload a resume, compare it with a job description, and practise mock interviews with personalised questions and detailed feedback.

## Features

| Module | What it does |
|---|---|
| Authentication | Register / login with bcrypt-hashed passwords and JWT tokens |
| Career Profile | Save education, skills, interests and goals |
| Career Discovery | AI career matches, skill gaps, readiness score and roadmap |
| **Resume Intelligence** | Upload a resume (PDF / DOCX / TXT), paste a job description, get a match score, matched / missing skills and improvement tips |
| **Interview Studio** | Technical / HR / Behavioral mock interviews. Questions are personalised using the saved career profile, the uploaded resume and an optional job description. Every answer gets a score, feedback and a better-answer tip. Past sessions are saved |

## Tech stack

- **Frontend:** React 19, Vite, React Router, Tailwind, Recharts, Lucide
- **Backend:** FastAPI, SQLAlchemy, PostgreSQL, JWT (python-jose), bcrypt
- **AI:** LLM via the OpenRouter API (default `meta-llama/llama-3.3-70b-instruct`)
- **File parsing:** pypdf, python-docx

## Run locally

### 1. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows  (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env         # then fill in your values
uvicorn main:app --reload
```
API docs: http://127.0.0.1:8000/docs

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. For a deployed backend, set `VITE_API_URL` in `frontend/.env` (see `.env.example`) and add the frontend URL to `CORS_ORIGINS` in `backend/.env`.

## Main API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Account creation and login |
| GET / POST | `/career/profile` | Read / save career profile |
| POST | `/career/discover` | Generate career assessment |
| POST | `/resume/upload` | Upload resume (replaces the previous one) |
| GET / DELETE | `/resume` | View / delete the stored resume |
| POST | `/resume/analyze` | Compare resume with a job description |
| POST | `/interview/start` | Generate questions (supports `jobDescription`, `useResume`) |
| POST | `/interview/{id}/submit` | Submit answers and get AI evaluation |
| GET | `/interview/sessions` | Interview history |

## Notes and limitations

- Scores produced by the AI are indicative estimates, not validated assessments.
- Scanned (image-only) PDFs cannot be read; use a text-based PDF or DOCX.
- Never commit `backend/.env`; it is listed in `.gitignore`.
