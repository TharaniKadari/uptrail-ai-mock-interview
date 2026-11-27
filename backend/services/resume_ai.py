from services.interview_ai import _call_ai


def _clean_list(value, limit=8):
    if not isinstance(value, list):
        return []
    return [str(v).strip() for v in value if str(v).strip()][:limit]


def analyze_resume_match(resume_text: str, job_description: str):
    """Compare a resume against a job description using the AI service."""

    prompt = f"""
You are UPTRAIL, a careful resume reviewer and recruiter.

JOB DESCRIPTION:
{job_description[:6000]}

CANDIDATE RESUME:
{resume_text[:8000]}

Compare the resume with the job description.

Return ONLY valid JSON in this exact structure:

{{
    "match_score": 70,
    "summary": "2-3 sentence assessment of the fit.",
    "matched_skills": ["Skill found in both"],
    "missing_skills": ["Skill the job needs that the resume lacks"],
    "suggestions": ["Concrete suggestion to improve the resume for this job"]
}}

Rules:
- match_score is an integer 0-100 (an indicative estimate, not validated).
- Only list a skill as matched if it appears in the resume.
- Give 3-6 suggestions. Do not invent experience the candidate does not have.
- Return JSON only. No Markdown.
"""

    result = _call_ai(prompt, max_tokens=1500, temperature=0.3)

    try:
        score = max(0, min(100, int(result.get("match_score", 0))))
    except (TypeError, ValueError):
        score = 0

    return {
        "match_score": score,
        "summary": str(result.get("summary", "")),
        "matched_skills": _clean_list(result.get("matched_skills")),
        "missing_skills": _clean_list(result.get("missing_skills")),
        "suggestions": _clean_list(result.get("suggestions"), limit=6),
    }
