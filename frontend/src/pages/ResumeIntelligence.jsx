import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  Upload,
  Loader2,
  Trash2,
  Sparkles,
} from "lucide-react";

import BrandLogo from "../components/BrandLogo";
import { API_URL } from "../config";
import "./Interview.css";

function ResumeIntelligence() {
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const request = async (path, options = {}) => {
    const token = localStorage.getItem("uptrail_token");
    if (!token) {
      navigate("/login");
      throw new Error("Please log in to continue.");
    }

    const isForm = options.body instanceof FormData;
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(isForm ? {} : { "Content-Type": "application/json" }),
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
        ? "Please check the details you entered (job description needs at least 30 characters)."
        : data.detail;
      throw new Error(detail || "Something went wrong.");
    }

    return data;
  };

  useEffect(() => {
    request("/resume")
      .then((data) => setResume(data.has_resume ? data : null))
      .catch((err) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setUploading(true);
    setAnalysis(null);

    try {
      const form = new FormData();
      form.append("file", file);
      setResume(await request("/resume/upload", { method: "POST", body: form }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    setError("");
    try {
      await request("/resume", { method: "DELETE" });
      setResume(null);
      setAnalysis(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError("");
    setAnalyzing(true);

    try {
      setAnalysis(
        await request("/resume/analyze", {
          method: "POST",
          body: JSON.stringify({ jobDescription }),
        })
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const scoreClass = (score) =>
    score >= 75 ? "good" : score >= 50 ? "average" : "low";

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
            <FileText size={26} />
          </div>
          <div>
            <h1>Resume Intelligence</h1>
            <p>
              Upload your resume, compare it with a job description and use it
              to personalise your mock interviews.
            </p>
          </div>
        </div>

        {error && <div className="iv-error">{error}</div>}

        {/* ---------- RESUME UPLOAD ---------- */}
        <div className="iv-card">
          <h2>1. Your resume</h2>

          {resume ? (
            <>
              <p>
                <strong>{resume.filename}</strong>{" "}
                <span className="iv-muted">
                  · {resume.characters.toLocaleString()} characters read
                </span>
              </p>
              <p className="iv-answer">{resume.preview}…</p>
            </>
          ) : (
            <p className="iv-muted">
              No resume uploaded yet. PDF, DOCX or TXT, up to 5 MB.
            </p>
          )}

          <div className="iv-row">
            <label className="iv-btn" style={{ flex: "0 0 auto", cursor: "pointer" }}>
              {uploading ? (
                <>
                  <Loader2 size={17} className="iv-spin" /> Reading...
                </>
              ) : (
                <>
                  <Upload size={17} /> {resume ? "Replace resume" : "Upload resume"}
                </>
              )}
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleUpload}
                disabled={uploading}
                style={{ display: "none" }}
              />
            </label>

            {resume && (
              <button className="iv-btn secondary" onClick={handleDelete}>
                <Trash2 size={16} /> Delete
              </button>
            )}
          </div>
        </div>

        {/* ---------- JOB DESCRIPTION MATCH ---------- */}
        <form className="iv-card" onSubmit={handleAnalyze}>
          <h2>2. Compare with a job description</h2>

          <label>
            Job description
            <textarea
              rows={8}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              maxLength={6000}
            />
          </label>

          <button
            className="iv-btn"
            disabled={!resume || jobDescription.trim().length < 30 || analyzing}
          >
            {analyzing ? (
              <>
                <Loader2 size={17} className="iv-spin" /> Analysing...
              </>
            ) : (
              <>
                <Sparkles size={17} /> Analyse match
              </>
            )}
          </button>

          {!resume && (
            <p className="iv-muted">Upload your resume first to enable this.</p>
          )}
        </form>

        {/* ---------- RESULT ---------- */}
        {analysis && (
          <>
            <div className="iv-card iv-result-top">
              <div className={`iv-big-score ${scoreClass(analysis.match_score)}`}>
                <span>{analysis.match_score}</span>
                <small>/ 100</small>
              </div>
              <div>
                <h2>Match score</h2>
                <p>{analysis.summary}</p>
                <p className="iv-muted">
                  AI-generated estimate, not a validated assessment.
                </p>
              </div>
            </div>

            <div className="iv-two">
              <div className="iv-card">
                <h3>Matched skills</h3>
                <ul className="iv-list good">
                  {analysis.matched_skills.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
              <div className="iv-card">
                <h3>Missing skills</h3>
                <ul className="iv-list low">
                  {analysis.missing_skills.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="iv-card">
              <h3>How to improve your resume for this job</h3>
              <ul className="iv-list good">
                {analysis.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <Link to="/dashboard/interview" className="iv-btn" style={{ textDecoration: "none", alignSelf: "flex-start" }}>
              Practise an interview for this role
            </Link>
          </>
        )}
      </main>
    </div>
  );
}

export default ResumeIntelligence;
