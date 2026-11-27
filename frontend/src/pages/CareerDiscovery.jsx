import { useEffect, useState } from "react";

import {
  Compass,
  BriefcaseBusiness,
  Target,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Code2,
  Brain,
  Clock,
  Lightbulb,
  LoaderCircle,
  AlertCircle,
  History,
} from "lucide-react";

import { API_URL } from "../config";
import "./CareerDiscovery.css";

function CareerDiscovery() {
  const [insights, setInsights] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch saved assessments when the page opens
  const fetchAssessments = async () => {
    try {
      const token = localStorage.getItem("uptrail_token");

      if (!token) {
        throw new Error("Please log in again to view your assessments.");
      }

      const response = await fetch(
        `${API_URL}/career/assessments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load assessment history.");
      }

      const savedAssessments = data.assessments || [];

      setAssessments(savedAssessments);

      // Automatically display the latest saved assessment
      if (savedAssessments.length > 0) {
        const latest = savedAssessments[0];

        setSelectedAssessment(String(latest.id));
        setInsights(latest.insights || latest);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  // Generate a new AI career assessment
  const generateInsights = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("uptrail_token");

      if (!token) {
        throw new Error("Please log in again to generate career insights.");
      }

      const response = await fetch(
        `${API_URL}/career/discover`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to generate career insights."
        );
      }

      setInsights(data.insights);
      setSelectedAssessment(String(data.assessment_id));

      // Refresh saved assessment history
      await fetchAssessments();

      // Keep the newly generated assessment selected
      if (data.assessment_id) {
        setSelectedAssessment(String(data.assessment_id));
        setInsights(data.insights);
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Switch between previously saved assessments
  const handleAssessmentChange = (event) => {
    const assessmentId = event.target.value;

    setSelectedAssessment(assessmentId);

    const selected = assessments.find(
      (item) => String(item.id) === assessmentId
    );

    if (selected) {
      setInsights(selected.insights || selected);
    }
  };

  const careerMatches = insights?.career_matches || [];
  const skillGaps = insights?.skill_gaps || [];
  const recommendedSkills = insights?.recommended_skills || [];
  const roadmap = insights?.roadmap || [];

  const getCareerIcon = (title = "") => {
    const role = title.toLowerCase();

    if (role.includes("ai") || role.includes("machine")) {
      return Brain;
    }

    if (role.includes("developer") || role.includes("software")) {
      return Code2;
    }

    return BriefcaseBusiness;
  };

  return (
    <div className="discovery-page">

      {/* Header */}
      <div className="discovery-header">
        <div>
          <span className="discovery-eyebrow">
            <Compass size={15} />
            AI CAREER INTELLIGENCE
          </span>

          <h1>Discover your career direction.</h1>

          <p>
            Explore career opportunities, identify skill gaps and
            create a roadmap towards your professional goals.
          </p>
        </div>

        <button
          className="discovery-generate-btn"
          onClick={generateInsights}
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={17} />
              {insights ? "Regenerate Insights" : "Generate Career Insights"}
            </>
          )}
        </button>
      </div>

      {/* Assessment History */}
      {assessments.length > 0 && (
        <div className="assessment-history">
          <div className="assessment-history-label">
            <History size={19} />
            <span>Previous Assessments</span>
          </div>

          <select
            value={selectedAssessment}
            onChange={handleAssessmentChange}
            className="assessment-history-select"
          >
            {assessments.map((assessment) => (
              <option
                key={assessment.id}
                value={String(assessment.id)}
              >
                Assessment #{assessment.id}
                {assessment.created_at
                  ? ` - ${new Date(assessment.created_at).toLocaleDateString()}`
                  : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="discovery-error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {/* Loading Message */}
      {(loading || historyLoading) && (
        <div className="discovery-loading">
          <LoaderCircle size={25} className="animate-spin" />
          <div>
            <h3>
              {loading
                ? "UPTRAIL is analysing your career profile..."
                : "Loading your career assessments..."}
            </h3>
            <p>
              {loading
                ? "Identifying career opportunities and preparing your personalized recommendations."
                : "Retrieving your previously saved career insights."}
            </p>
          </div>
        </div>
      )}

      {/* Initial State */}
      {!insights && !loading && !historyLoading && !error && (
        <div className="discovery-loading">
          <Sparkles size={25} />
          <div>
            <h3>Your career journey starts here.</h3>
            <p>
              Generate your first AI-powered career assessment
              using your saved career profile.
            </p>
          </div>
        </div>
      )}

      {/* AI Results */}
      {insights && !historyLoading && (
        <>
          {/* Readiness Overview */}
          <section className="discovery-overview">

            <div className="readiness-card">
              <div className="readiness-icon">
                <Target size={22} />
              </div>

              <span>Career Readiness</span>

              <div className="readiness-score">
                {insights.readiness_score}
                <span>/100</span>
              </div>

              <div className="readiness-progress">
                <div
                  style={{
                    width: `${insights.readiness_score}%`,
                  }}
                />
              </div>

              <p>AI-generated indicative estimate</p>
            </div>

            <div className="overview-stat">
              <div className="overview-stat-icon purple">
                <BriefcaseBusiness size={21} />
              </div>

              <span>Career Matches</span>
              <h2>{String(careerMatches.length).padStart(2, "0")}</h2>
              <p>Potential career directions</p>
            </div>

            <div className="overview-stat">
              <div className="overview-stat-icon orange">
                <TrendingUp size={21} />
              </div>

              <span>Skill Gaps</span>
              <h2>{String(skillGaps.length).padStart(2, "0")}</h2>
              <p>Areas to develop</p>
            </div>

            <div className="overview-stat">
              <div className="overview-stat-icon green">
                <BookOpen size={21} />
              </div>

              <span>Roadmap Phases</span>
              <h2>{String(roadmap.length).padStart(2, "0")}</h2>
              <p>Suggested milestones</p>
            </div>

          </section>

          {/* AI Summary */}
          <section className="career-insight-card">
            <div className="career-insight-icon">
              <Lightbulb size={25} />
            </div>

            <div>
              <span>YOUR CAREER SUMMARY</span>

              <h3>Here's what UPTRAIL discovered about you.</h3>

              <p>{insights.summary}</p>
            </div>

            <CheckCircle2 size={25} />
          </section>

          {/* Career Matches */}
          <section className="discovery-section">

            <div className="discovery-section-heading">
              <div>
                <span>EXPLORE OPPORTUNITIES</span>
                <h2>Recommended Career Paths</h2>
                <p>
                  Career directions identified from your profile.
                </p>
              </div>
            </div>

            <div className="career-match-grid">

              {careerMatches.map((career) => {
                const Icon = getCareerIcon(career.title);

                return (
                  <div className="career-match-card" key={career.title}>

                    <div className="career-match-top">
                      <div className="career-match-icon">
                        <Icon size={23} />
                      </div>

                      <span className="match-badge">
                        {career.match_percentage}% match
                      </span>
                    </div>

                    <span className="career-category">
                      Career Recommendation
                    </span>

                    <h3>{career.title}</h3>

                    <p>{career.reason}</p>

                    <button className="career-explore-btn">
                      Explore career <ArrowRight size={16} />
                    </button>

                  </div>
                );
              })}

            </div>
          </section>

          {/* Skill Gap Analysis */}
          <section className="discovery-section">

            <div className="discovery-section-heading">
              <div>
                <span>UNDERSTAND YOUR SKILLS</span>
                <h2>Skill Gap Analysis</h2>
                <p>
                  Skills that can strengthen your career opportunities.
                </p>
              </div>
            </div>

            <div className="skill-analysis-card">

              <div className="skill-analysis-header">
                <div>
                  <h3>Areas to Develop</h3>
                  <p>AI-identified skill development priorities.</p>
                </div>

                <Brain size={25} />
              </div>

              {skillGaps.map((skill) => (
                <div className="skill-row" key={skill.skill}>

                  <div className="skill-row-info">
                    <span>{skill.skill}</span>

                    <span
                      className={`skill-status ${
                        (skill.importance || "medium").toLowerCase()
                      }`}
                    >
                      {skill.importance} Priority
                    </span>
                  </div>

                  <p className="skill-gap-reason">
                    {skill.reason}
                  </p>

                </div>
              ))}

            </div>
          </section>

          {/* Recommended Skills */}
          <section className="discovery-section">

            <div className="discovery-section-heading">
              <div>
                <span>YOUR NEXT LEARNING STEPS</span>
                <h2>Recommended Skills</h2>
                <p>
                  Technologies worth learning to improve your profile.
                </p>
              </div>
            </div>

            <div className="learning-recommendation-grid">

              {recommendedSkills.map((skill, index) => (
                <div
                  className="learning-recommendation-card"
                  key={skill.skill}
                >
                  <div className="recommendation-icon">
                    {index % 2 === 0 ? (
                      <Code2 size={22} />
                    ) : (
                      <Brain size={22} />
                    )}
                  </div>

                  <h3>{skill.skill}</h3>

                  <p>{skill.reason}</p>

                  <span>
                    <Sparkles size={14} />
                    AI Recommendation
                  </span>
                </div>
              ))}

            </div>
          </section>

          {/* Career Roadmap */}
          <section className="discovery-section">

            <div className="discovery-section-heading">
              <div>
                <span>PLAN YOUR PROGRESS</span>
                <h2>Your Career Roadmap</h2>
                <p>
                  A personalized sequence of suggested milestones.
                </p>
              </div>
            </div>

            <div className="career-roadmap-card">

              {roadmap.map((item, index) => (
                <div className="roadmap-item" key={item.phase}>

                  <div className="roadmap-number">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="roadmap-content">
                    <h3>{item.title}</h3>

                    <p>{item.phase}</p>

                    <span>
                      <Clock size={14} /> {item.duration}
                    </span>

                    {item.tasks?.length > 0 && (
                      <ul className="roadmap-task-list">
                        {item.tasks.map((task, taskIndex) => (
                          <li key={taskIndex}>{task}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {index === 0 && (
                    <span className="roadmap-current">
                      Suggested first step
                    </span>
                  )}

                  {index !== roadmap.length - 1 && (
                    <div className="roadmap-connector" />
                  )}

                </div>
              ))}

            </div>
          </section>

          <div className="discovery-footer">
            UPTRAIL Career Intelligence · Your journey, your direction.
          </div>

          <p className="discovery-disclaimer">
            Career readiness and career matches are AI-generated
            guidance, not guaranteed employment outcomes.
          </p>
        </>
      )}

    </div>
  );
}

export default CareerDiscovery;