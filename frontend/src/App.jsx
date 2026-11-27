import { Routes, Route, Link } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import ModulePage from "./pages/ModulePage";
import BrandLogo from "./components/BrandLogo";
import Register from "./pages/Register";
import Login from "./pages/Login";
import CareerProfile from "./pages/CareerProfile";
import CareerDiscovery from "./pages/CareerDiscovery";
import Interview from "./pages/Interview";
import ResumeIntelligence from "./pages/ResumeIntelligence";
import {
  ArrowRight,
  BrainCircuit,
  Target,
  Code2,
  FileText,
  MessageSquare,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Menu,
} from "lucide-react";

import "./App.css";

/* =====================================
   LANDING PAGE
===================================== */

function HomePage() {
  const features = [
    {
      icon: FileText,
      title: "Resume Intelligence",
      description:
        "Build stronger resumes, discover skill gaps and understand how recruiters see your profile.",
      path: "/dashboard/resume",
    },
    {
      icon: BrainCircuit,
      title: "AI Career Mentor",
      description:
        "Get personalized career guidance and discover the skills you need to grow.",
      path: "/dashboard/mentor",
    },
    {
      icon: MessageSquare,
      title: "AI Mock Interviews",
      description:
        "Practice realistic interviews with intelligent questions and detailed feedback.",
      path: "/dashboard/interview",
    },
    {
      icon: Code2,
      title: "Coding Arena",
      description:
        "Improve your programming skills through challenges and practical assessments.",
      path: "/dashboard/coding",
    },
    {
      icon: Target,
      title: "Job Intelligence",
      description:
        "Discover suitable roles and understand how your skills match job requirements.",
      path: "/dashboard/jobs",
    },
    {
      icon: TrendingUp,
      title: "Career Analytics",
      description:
        "Track your progress and understand how your career readiness improves over time.",
      path: "/dashboard/analytics",
    },
  ];

  return (
    <div className="app">

      {/* NAVBAR */}

      <nav className="navbar">
        <div className="logo">
          <BrandLogo />
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="login-btn">
            Log in
          </Link>

          <Link to="/register" className="signup-btn">
            Get started <ArrowRight size={16} />
          </Link>
        </div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu />
        </button>
      </nav>

      {/* HERO SECTION */}

      <section className="hero">

        <div className="hero-content">

          <div className="announcement">
            <Sparkles size={15} />
            Your personal AI career companion
          </div>

          <h1>
            Your career deserves
            <br />
            more than <span>preparation.</span>
          </h1>

          <p>
            Learn new skills, practice interviews, discover opportunities
            and become career-ready with your personal AI-powered
            career development platform.
          </p>

          <div className="hero-buttons">

            <Link to="/register" className="primary-btn">
              Start your journey <ArrowRight size={18} />
            </Link>

            <a href="#features" className="secondary-btn">
              Explore platform
            </a>

          </div>

          <div className="hero-note">
            <CheckCircle2 size={16} />
            Free career development for everyone
          </div>

        </div>

        {/* HERO VISUAL */}

        <div className="hero-visual">

          <div className="visual-glow"></div>

          <div className="career-card">

            <div className="card-header">
              <div>
                <span className="card-label">
                  YOUR CAREER JOURNEY
                </span>
                <h3>Keep growing.</h3>
              </div>

              <div className="sparkle-icon">
                <Sparkles size={20} />
              </div>
            </div>

            <div className="progress-section">

              <div className="progress-heading">
                <span>Career development</span>
                <span>In progress</span>
              </div>

              <div className="progress-bar">
                <div className="progress-fill"></div>
              </div>

            </div>

            <div className="task-list">

              <div className="task">
                <div className="task-icon purple">
                  <BrainCircuit size={19} />
                </div>

                <div>
                  <h4>Technical practice</h4>
                  <span>Build your knowledge</span>
                </div>

                <CheckCircle2
                  className="task-check"
                  size={19}
                />
              </div>

              <div className="task">
                <div className="task-icon blue">
                  <MessageSquare size={19} />
                </div>

                <div>
                  <h4>Interview preparation</h4>
                  <span>Practice with AI</span>
                </div>

                <ArrowRight
                  size={18}
                  className="task-arrow"
                />
              </div>

              <div className="task">
                <div className="task-icon orange">
                  <Target size={19} />
                </div>

                <div>
                  <h4>Career development</h4>
                  <span>Discover your next step</span>
                </div>

                <ArrowRight
                  size={18}
                  className="task-arrow"
                />
              </div>

            </div>

            <div className="ai-message">
              <Sparkles size={18} />

              <div>
                <strong>Your AI companion</strong>
                <p>
                  Every small improvement brings you closer to your goals.
                </p>
              </div>
            </div>

          </div>
        </div>

      </section>

      {/* TRUST SECTION */}

      <section className="trust-section">

        <p>ONE PLATFORM. YOUR ENTIRE CAREER JOURNEY.</p>

        <div className="trust-items">
          <span>Learn</span>
          <span>Practice</span>
          <span>Improve</span>
          <span>Discover</span>
          <span>Get Hired</span>
        </div>

      </section>

      {/* FEATURES */}

      <section className="features-section" id="features">

        <div className="section-heading">

          <span className="section-tag">
            EVERYTHING IN ONE PLACE
          </span>

          <h2>
            Everything you need to
            <br />
            <span>move forward.</span>
          </h2>

          <p>
            From discovering your strengths to preparing for your dream job,
            UPTRAIL supports every step of your career journey.
          </p>

        </div>

        <div className="features-grid">

          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div className="feature-card" key={index}>

                <div className="feature-icon">
                  <Icon size={23} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <Link to={feature.path}>
                  Explore feature <ArrowRight size={15} />
                </Link>

              </div>
            );
          })}

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section className="how-section" id="how-it-works">

        <div className="section-heading">

          <span className="section-tag">
            YOUR JOURNEY STARTS HERE
          </span>

          <h2>
            Small steps.
            <br />
            <span>Meaningful progress.</span>
          </h2>

        </div>

        <div className="steps-grid">

          <div className="step">
            <span>01</span>
            <h3>Understand yourself</h3>
            <p>
              Discover your skills, interests and career goals.
            </p>
          </div>

          <div className="step">
            <span>02</span>
            <h3>Build your skills</h3>
            <p>
              Follow personalized learning and practice activities.
            </p>
          </div>

          <div className="step">
            <span>03</span>
            <h3>Practice and improve</h3>
            <p>
              Prepare through interviews, coding and communication.
            </p>
          </div>

          <div className="step">
            <span>04</span>
            <h3>Move forward</h3>
            <p>
              Track your growth and prepare for real opportunities.
            </p>
          </div>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="footer" id="about">

        <div className="logo">
          <BrandLogo />
        </div>

        <p>
          Your journey doesn't stop at getting hired.
          Keep learning. Keep growing.
        </p>

        <span className="copyright">
          © 2026 UPTRAIL. Built for everyone.
        </span>

      </footer>

    </div>
  );
}

/* =====================================
   APPLICATION ROUTES
===================================== */

function App() {
  return (
    <Routes>

      {/* PUBLIC PAGES */}

      <Route path="/" element={<HomePage />} />

      <Route path="/register" element={<Register />} />

      <Route path="/login" element={<Login />} />

      {/* MAIN DASHBOARD */}

      <Route path="/dashboard" element={<Dashboard />} />

      {/* UPTRAIL MODULES */}

      <Route
        path="/dashboard/mentor"
        element={<CareerProfile />}
      />

      <Route
        path="/dashboard/resume"
        element={<ResumeIntelligence />}
      />

      <Route
        path="/dashboard/interview"
        element={<Interview />}
      />

      <Route
        path="/dashboard/coding"
        element={<ModulePage />}
      />

      <Route
        path="/dashboard/communication"
        element={<ModulePage />}
      />

      <Route
        path="/dashboard/learning"
        element={<ModulePage />}
      />

      <Route
        path="/dashboard/jobs"
        element={<ModulePage />}
      />

      <Route
        path="/dashboard/analytics"
        element={<ModulePage />}
      />
      <Route
        path="/dashboard/career-discovery"
        element={<CareerDiscovery />}
      />

    </Routes>
  );
}

export default App;