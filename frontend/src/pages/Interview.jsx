import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Video,
  Loader2,
  CheckCircle2,
  Lightbulb,
  History,
  RotateCcw,
} from "lucide-react";

import BrandLogo from "../components/BrandLogo";
import { API_URL } from "../config";
import "./Interview.css";

const API = API_URL;

function Interview() {
  const navigate = useNavigate();

  // stage: setup | interview | evaluating | results
  const [stage, setStage] = useState("setup");

  const [form, setForm] = useState({
    role: "",
    interviewType: "Technical",
    difficulty: "Beginner",
    questionCount: 5,
    jobDescription: "",
    useResume: true,
  });
  const [hasResume, setHasResume] = useState(false);

  const [session, setSession] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getToken = () => {
    const token = localStorage.getItem("uptrail_token");
    if (!token) {
      navigate("/login");
      return null;
    }
    return token;
  };

  const request = async (path, options = {}) => {
    const token = getToken();
    if (!token) throw new Error("Please log in to continue.");

    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      localStorage.removeItem("uptrail_token");
      navigate("/login");
      throw new Error("Session expired. Please log in again.");
    }

    if (!response.ok) {
      const detail = Array.isArray(data.detail)
        ? "Please check the details you entered."
        : data.detail;
      throw new Error(detail || "Something went wrong.");
    }

    return data;
  };

  const loadHistory = async () => {
    try {
      const data = await request("/interview/sessions");
      setHistory(data.sessions || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadHistory();
    request("/resume")
      .then((data) => setHasResume(Boolean(data.has_resume)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "questionCount" ? Number(value) : value,
    }));
  };

  const startInterview = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.role.trim()) {
      setError("Please enter the role you are preparing for.");
      return;
    }

    setLoading(true);
    try {
      const data = await request("/interview/start", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setSession(data);
      setAnswers(new Array(data.questions.length).fill(""));
      setCurrent(0);
      setStage("interview");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitInterview = async () => {
    setError("");
    setStage("evaluating");

    try {
      const data = await request(`/interview/${session.id}/submit`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });

      setSession(data);
      setStage("results");
      loadHistory();
    } catch (err) {
      setError(err.message);
      setStage("interview");
    }
  };

  const openPastSession = async (id) => {
    setError("");
    try {
      const data = await request(`/interview/sessions/${id}`);
      setSession(data);
      setAnswers(data.answers || []);
      setStage(data.status === "completed" ? "results" : "interview");
      if (data.status !== "completed") {
        setAnswers(new Array(data.questions.length).fill(""));
        setCurrent(0);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const reset = () => {
    setSession(null);
    setAnswers([]);
    setCurrent(0);
    setError("");
    setStage("setup");
  };

  const scoreClass = (score) =>
    score >= 75 ? "good" : score >= 50 ? "average" : "low";

  const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString() : "";

  return (
    <div className="iv-page">
      <header className="iv-navbar">
        <Link to="/dashboard" className="iv-brand">
          <BrandLogo />
        </Link>
        <Link to="/dashboard" className="iv-back">
          <ArrowLeft size={17} /> Dashboard
        </Link>
      </header>

      <main className="iv-main">
        <div className="iv-heading">
          <div className="iv-icon">
            <Video size={26} />
          </div>
          <div>
            <h1>Interview Studio</h1>
            <p>
              Practice with AI-generated questions and receive detailed
              feedback on every answer.
            </p>
          </div>
        </div>

        {error && <div className="iv-error">{error}</div>}

        {/* ---------- SETUP ---------- */}
        {stage === "setup" && (
          <>
            <form className="iv-card" onSubmit={startInterview}>
              <h2>Start a mock interview</h2>

              <label>
                Target role
                <input
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  placeholder="e.g. Python Developer, Data Analyst"
                  maxLength={150}
                />
              </label>

              <div className="iv-row">
                <label>
                  Interview type
                  <select
                    name="interviewType"
                    value={form.interviewType}
                    onChange={handleChange}
                  >
                    <option>Technical</option>
                    <option>HR</option>
                    <option>Behavioral</option>
                  </select>
                </label>

                <label>
                  Difficulty
                  <select
                    name="difficulty"
                    value={form.difficulty}
                    onChange={handleChange}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </label>

                <label>
                  Questions
                  <select
                    name="questionCount"
                    value={form.questionCount}
                    onChange={handleChange}
                  >
                    <option value={3}>3</option>
                    <option value={5}>5</option>
                    <option value={7}>7</option>
                    <option value={10}>10</option>
                  </select>
                </label>
              </div>

              <label>
                Job description (optional)
                <textarea
                  name="jobDescription"
                  rows={4}
                  value={form.jobDescription}
                  onChange={handleChange}
                  placeholder="Paste a job description to get questions tailored to it"
                  maxLength={6000}
                />
              </label>

              {hasResume ? (
                <label style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <input
                    type="checkbox"
                    style={{ width: "auto" }}
                    checked={form.useResume}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, useResume: e.target.checked }))
                    }
                  />
                  Personalise questions using my uploaded resume
                </label>
              ) : (
                <p className="iv-muted">
                  Tip: <Link to="/dashboard/resume">upload your resume</Link> to
                  get questions based on your own projects.
                </p>
              )}

              <button className="iv-btn" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={17} className="iv-spin" /> Preparing
                    questions...
                  </>
                ) : (
                  <>
                    Start interview <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            <div className="iv-card">
              <h2>
                <History size={18} /> Past interviews
              </h2>

              {history.length === 0 ? (
                <p className="iv-muted">
                  No interviews yet. Your completed sessions will appear here.
                </p>
              ) : (
                <ul className="iv-history">
                  {history.map((h) => (
                    <li key={h.id}>
                      <button onClick={() => openPastSession(h.id)}>
                        <div>
                          <strong>{h.role}</strong>
                          <span>
                            {h.interview_type} · {h.difficulty} ·{" "}
                            {formatDate(h.created_at)}
                          </span>
                        </div>
                        {h.status === "completed" ? (
                          <b className={`iv-score ${scoreClass(h.overall_score)}`}>
                            {h.overall_score}/100
                          </b>
                        ) : (
                          <b className="iv-score pending">Unfinished</b>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        {/* ---------- INTERVIEW ---------- */}
        {stage === "interview" && session && (
          <div className="iv-card">
            <div className="iv-progress-text">
              Question {current + 1} of {session.questions.length} ·{" "}
              {session.interview_type} · {session.role}
            </div>
            <div className="iv-progress">
              <div
                style={{
                  width: `${((current + 1) / session.questions.length) * 100}%`,
                }}
              />
            </div>

            <h2 className="iv-question">{session.questions[current]}</h2>

            <textarea
              rows={8}
              placeholder="Type your answer here..."
              value={answers[current] || ""}
              onChange={(e) => {
                const copy = [...answers];
                copy[current] = e.target.value;
                setAnswers(copy);
              }}
            />

            <div className="iv-actions">
              <button
                className="iv-btn secondary"
                disabled={current === 0}
                onClick={() => setCurrent(current - 1)}
              >
                <ArrowLeft size={16} /> Previous
              </button>

              {current < session.questions.length - 1 ? (
                <button
                  className="iv-btn"
                  onClick={() => setCurrent(current + 1)}
                >
                  Next <ArrowRight size={16} />
                </button>
              ) : (
                <button className="iv-btn" onClick={submitInterview}>
                  Submit for feedback <CheckCircle2 size={16} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ---------- EVALUATING ---------- */}
        {stage === "evaluating" && (
          <div className="iv-card iv-center">
            <Loader2 size={34} className="iv-spin" />
            <h2>Evaluating your answers...</h2>
            <p className="iv-muted">This usually takes 10–30 seconds.</p>
          </div>
        )}

        {/* ---------- RESULTS ---------- */}
        {stage === "results" && session?.evaluation && (
          <>
            <div className="iv-card iv-result-top">
              <div
                className={`iv-big-score ${scoreClass(session.overall_score)}`}
              >
                <span>{session.overall_score}</span>
                <small>/ 100</small>
              </div>
              <div>
                <h2>
                  {session.role} · {session.interview_type}
                </h2>
                <p>{session.evaluation.summary}</p>
                <p className="iv-muted">
                  AI-generated feedback is indicative, not a validated
                  assessment.
                </p>
              </div>
            </div>

            <div className="iv-two">
              <div className="iv-card">
                <h3>Strengths</h3>
                <ul className="iv-list good">
                  {session.evaluation.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="iv-card">
                <h3>Areas to improve</h3>
                <ul className="iv-list low">
                  {session.evaluation.improvements.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            {session.questions.map((q, i) => {
              const fb = session.evaluation.question_feedback[i];
              return (
                <div className="iv-card" key={i}>
                  <div className="iv-q-head">
                    <h3>
                      Q{i + 1}. {q}
                    </h3>
                    <b className={`iv-score ${scoreClass(fb.score * 10)}`}>
                      {fb.score}/10
                    </b>
                  </div>
                  <p className="iv-answer">
                    <strong>Your answer: </strong>
                    {session.answers?.[i]?.trim() || "(No answer given)"}
                  </p>
                  <p>{fb.feedback}</p>
                  {fb.better_answer_tip && (
                    <p className="iv-tip">
                      <Lightbulb size={16} /> {fb.better_answer_tip}
                    </p>
                  )}
                </div>
              );
            })}

            <button className="iv-btn" onClick={reset}>
              <RotateCcw size={16} /> Practice again
            </button>
          </>
        )}
      </main>
    </div>
  );
}

export default Interview;