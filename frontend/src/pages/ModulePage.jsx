import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  BrainCircuit,
  FileText,
  Video,
  Code2,
  MessageSquare,
  BookOpen,
  Briefcase,
  ChartNoAxesCombined,
  Sparkles,
} from "lucide-react";

import BrandLogo from "../components/BrandLogo";
import "./ModulePage.css";

const moduleDetails = {
  "/dashboard/mentor": {
    title: "AI Career Mentor",
    description:
      "Your personal career guidance space. Discover your strengths, explore career paths and plan your next steps.",
    icon: BrainCircuit,
  },

  "/dashboard/resume": {
    title: "Resume Intelligence",
    description:
      "Analyze your resume, identify skill gaps and improve your professional profile.",
    icon: FileText,
  },

  "/dashboard/interview": {
    title: "Interview Studio",
    description:
      "Practice technical and HR interviews, improve your answers and build confidence.",
    icon: Video,
  },

  "/dashboard/coding": {
    title: "Coding Arena",
    description:
      "Strengthen your programming skills through coding exercises and assessments.",
    icon: Code2,
  },

  "/dashboard/communication": {
    title: "Communication Lab",
    description:
      "Improve your communication, speaking confidence and professional skills.",
    icon: MessageSquare,
  },

  "/dashboard/learning": {
    title: "Learning Hub",
    description:
      "Explore structured learning paths and resources to develop career-ready skills.",
    icon: BookOpen,
  },

  "/dashboard/jobs": {
    title: "Job Intelligence",
    description:
      "Explore career opportunities and understand how your skills match job requirements.",
    icon: Briefcase,
  },

  "/dashboard/analytics": {
    title: "Career Analytics",
    description:
      "Understand your progress, monitor skill development and track career readiness.",
    icon: ChartNoAxesCombined,
  },
};

function ModulePage() {
  const location = useLocation();
  const currentModule = moduleDetails[location.pathname];

  if (!currentModule) {
    return (
      <div className="module-not-found">
        <h1>Module not found</h1>
        <Link to="/dashboard">Return to dashboard</Link>
      </div>
    );
  }

  const Icon = currentModule.icon;

  return (
    <div className="module-page">

      {/* Navigation */}

      <header className="module-navbar">

        <Link to="/dashboard" className="module-brand">
          <BrandLogo />
        </Link>

        <Link to="/dashboard" className="module-back-link">
          <ArrowLeft size={17} />
          Dashboard
        </Link>

      </header>

      {/* Main content */}

      <main className="module-main">

        <div className="module-breadcrumb">
          <Link to="/dashboard">Overview</Link>
          <span>/</span>
          <span>{currentModule.title}</span>
        </div>

        <section className="module-hero">

          <div className="module-icon">
            <Icon size={30} strokeWidth={1.8} />
          </div>

          <div className="module-status">
            <span className="status-dot"></span>
            Module development
          </div>

          <h1>{currentModule.title}</h1>

          <p className="module-description">
            {currentModule.description}
          </p>

          <div className="module-divider"></div>

          <div className="module-information">

            <div className="module-info-icon">
              <Sparkles size={20} />
            </div>

            <div>
              <h3>Your next step starts here.</h3>

              <p>
                We're developing this experience to help you
                build skills, discover opportunities and make
                meaningful progress in your career.
              </p>
            </div>

          </div>

          <Link
            to="/dashboard"
            className="module-primary-button"
          >
            <ArrowLeft size={17} />
            Return to overview
          </Link>

        </section>

        <footer className="module-footer">
          © 2026 UPTRAIL. Build Skills. Find Direction. Move Forward.
        </footer>

      </main>

    </div>
  );
}

export default ModulePage;