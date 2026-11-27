import os
import json
import requests

from dotenv import load_dotenv

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_MODEL = os.getenv(
    "OPENROUTER_MODEL",
    "meta-llama/llama-3.3-70b-instruct"
)
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"


def _call_ai(prompt: str, max_tokens: int = 2500, temperature: float = 0.5):
    """Send a prompt to OpenRouter and return parsed JSON."""

    if not OPENROUTER_API_KEY:
        raise RuntimeError("OpenRouter API key is missing.")

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "X-Title": "UPTRAIL Interview Studio"
    }

    payload = {
        "model": OPENROUTER_MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": temperature,
        "max_tokens": max_tokens
    }

    try:
        response = requests.post(
            OPENROUTER_URL, headers=headers, json=payload, timeout=90
        )
        response.raise_for_status()

        content = response.json()["choices"][0]["message"]["content"]

        if not content:
            raise ValueError("Empty AI response")

        # Extract the JSON object even if the model adds extra text / code fences
        start = content.find("{")
        end = content.rfind("}")

        if start == -1 or end == -1:
            raise ValueError("No JSON found in AI response")

        return json.loads(content[start:end + 1])

    except requests.exceptions.Timeout:
        raise RuntimeError("The AI service took too long to respond.")

    except requests.exceptions.HTTPError as error:
        raise RuntimeError(
            f"OpenRouter API request failed with status "
            f"{error.response.status_code}."
        )

    except requests.exceptions.RequestException:
        raise RuntimeError("Unable to connect to the OpenRouter AI service.")

    except (KeyError, IndexError, ValueError, TypeError):
        raise RuntimeError("The AI returned an invalid response.")


def generate_interview_questions(
    role: str,
    interview_type: str,
    difficulty: str,
    skills: str = "",
    count: int = 5,
    resume_text: str = "",
    job_description: str = ""
):
    context = ""
    if resume_text:
        context += f"\nCandidate resume (excerpt):\n{resume_text[:4000]}\n"
    if job_description:
        context += f"\nTarget job description:\n{job_description[:3000]}\n"

    prompt = f"""
You are UPTRAIL, an expert interviewer conducting a mock interview.

Role: {role}
Interview type: {interview_type}
Difficulty: {difficulty}
Candidate's skills: {skills or "Not provided"}
{context}
Generate exactly {count} interview questions.

Return ONLY valid JSON in this exact structure:

{{
    "questions": [
        "Question 1 text",
        "Question 2 text"
    ]
}}

Rules:
- Questions must suit the role, interview type and difficulty.
- Technical = concepts and problem solving. HR = motivation, goals, culture fit.
  Behavioral = past situations (STAR method style).
- If a resume or job description is provided, base several questions on the
  candidate's actual projects/experience and on the job requirements.
- Start easier and gradually get harder.
- Each question must be one clear sentence or two, answerable in text.
- Return JSON only. No Markdown, no explanations.
"""

    result = _call_ai(prompt, max_tokens=1200, temperature=0.7)

    questions = result.get("questions")

    if not isinstance(questions, list) or len(questions) == 0:
        raise RuntimeError("The AI returned an invalid response.")

    return [str(q).strip() for q in questions[:count] if str(q).strip()]


def evaluate_interview(
    role: str,
    interview_type: str,
    difficulty: str,
    questions: list,
    answers: list
):
    qa_text = "\n\n".join(
        f"Q{i + 1}: {q}\nCandidate answer: {a.strip() or '(No answer given)'}"
        for i, (q, a) in enumerate(zip(questions, answers))
    )

    prompt = f"""
You are UPTRAIL, a fair and constructive interview coach.

Role: {role}
Interview type: {interview_type}
Difficulty: {difficulty}

Evaluate this mock interview:

{qa_text}

Return ONLY valid JSON in this exact structure:

{{
    "overall_score": 72,
    "summary": "2-3 sentence overall assessment.",
    "strengths": ["Strength 1", "Strength 2"],
    "improvements": ["Improvement 1", "Improvement 2"],
    "question_feedback": [
        {{
            "score": 7,
            "feedback": "Specific feedback on this answer.",
            "better_answer_tip": "How the answer could be improved."
        }}
    ]
}}

Rules:
- overall_score is an integer 0-100.
- question_feedback must have exactly {len(questions)} items, in question order.
- Each question score is an integer 0-10. Unanswered questions score 0.
- Be honest but encouraging. Do not invent things the candidate did not say.
- Return JSON only. No Markdown.
"""

    result = _call_ai(prompt, max_tokens=2500, temperature=0.3)

    feedback = result.get("question_feedback")

    if not isinstance(feedback, list):
        raise RuntimeError("The AI returned an invalid response.")

    # Normalise values so the frontend can rely on them
    cleaned_feedback = []
    for i in range(len(questions)):
        item = feedback[i] if i < len(feedback) and isinstance(feedback[i], dict) else {}
        try:
            score = max(0, min(10, int(item.get("score", 0))))
        except (TypeError, ValueError):
            score = 0
        cleaned_feedback.append({
            "score": score,
            "feedback": str(item.get("feedback", "")),
            "better_answer_tip": str(item.get("better_answer_tip", ""))
        })

    try:
        overall = max(0, min(100, int(result.get("overall_score", 0))))
    except (TypeError, ValueError):
        overall = 0

    return {
        "overall_score": overall,
        "summary": str(result.get("summary", "")),
        "strengths": [str(s) for s in result.get("strengths", [])][:5],
        "improvements": [str(s) for s in result.get("improvements", [])][:5],
        "question_feedback": cleaned_feedback
    }