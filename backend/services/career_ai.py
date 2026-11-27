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


def generate_career_insights(profile: dict):

    if not OPENROUTER_API_KEY:
        raise RuntimeError("OpenRouter API key is missing.")

    prompt = f"""
You are UPTRAIL, an intelligent AI career mentor.

Analyze the following user's career profile:

Education: {profile.get("education")}
Degree: {profile.get("degree")}
Current Year: {profile.get("current_year")}
Graduation Year: {profile.get("graduation_year")}
Skills: {profile.get("skills")}
Interests: {profile.get("interests")}
Career Goal: {profile.get("career_goal")}
Preferred Role: {profile.get("preferred_role")}

Generate personalized career guidance.

Return ONLY valid JSON using this exact structure:

{{
    "readiness_score": 65,
    "summary": "A short personalized career assessment.",
    "career_matches": [
        {{
            "title": "AI Engineer",
            "match_percentage": 90,
            "reason": "Why this career matches the profile."
        }}
    ],
    "skill_gaps": [
        {{
            "skill": "Deep Learning",
            "importance": "High",
            "reason": "Why this skill is important."
        }}
    ],
    "recommended_skills": [
        {{
            "skill": "TensorFlow",
            "reason": "Why the user should learn it."
        }}
    ],
    "roadmap": [
        {{
            "phase": "Phase 1",
            "title": "Strengthen Foundations",
            "duration": "4 weeks",
            "tasks": [
                "Revise Python fundamentals",
                "Practice problem solving"
            ]
        }}
    ]
}}

Rules:
- readiness_score must be an integer from 0 to 100.
- Give 3 career matches.
- Give 4 skill gaps.
- Give 4 recommended skills.
- Give 3 roadmap phases.
- Keep recommendations realistic and relevant.
- Do not claim the user has skills they did not mention.
- Treat the readiness score as an indicative estimate, not a validated assessment.
- Return JSON only. Do not use Markdown code fences.
"""

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "X-Title": "UPTRAIL Career Intelligence"
    }

    payload = {
        "model": OPENROUTER_MODEL,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.4,
        "max_tokens": 2500
    }

    try:
        response = requests.post(
            OPENROUTER_URL,
            headers=headers,
            json=payload,
            timeout=90
        )

        response.raise_for_status()

        result = response.json()
        content = result["choices"][0]["message"]["content"]

        if not content:
            raise ValueError("The AI returned an empty response.")

        content = content.strip()

        # Handle responses wrapped in Markdown code fences.
        if content.startswith("```"):
            content = content.replace("```json", "", 1)
            content = content.replace("```", "").strip()

        insights = json.loads(content)

        return insights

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