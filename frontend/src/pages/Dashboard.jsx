import "./Dashboard.css";
import { useState } from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Brain,
  FileText,
  Video,
  Code2,
  MessageCircle,
  BookOpen,
  Briefcase,
  ChartNoAxesCombined,
  Bell,
  Search,
  ArrowUpRight,
  Sparkles,
  Target,
  Flame,
  Clock,
  Menu,
  X,
  TrendingUp,
  LogOut,
  Play,
  CheckCircle2,
  CalendarDays,
  ArrowRight,
  Award,
} from "lucide-react";

import BrandLogo from "../components/BrandLogo";

// Learning paths displayed on the dashboard
const learningPaths = [
  {
    id: 1,
    title: "Python Programming",
    category: "Technical Skills",
    description: "Build strong programming fundamentals.",
    duration: "4 weeks",
    icon: Code2,
    color: "blue",
  },
  {
    id: 2,
    title: "Communication Skills",
    category: "Soft Skills",
    description: "Improve speaking and professional communication.",
    duration: "2 weeks",
    icon: MessageCircle,
    color: "purple",
  },
  {
    id: 3,
    title: "Interview Preparation",
    category: "Career Development",
    description: "Prepare for technical and HR interviews.",
    duration: "3 weeks",
    icon: Video,
    color: "orange",
  },
];

// Sidebar navigation
const navigation = [
  { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { name: "AI Career Mentor", path: "/dashboard/mentor", icon: Brain },
  { name: "Career Discovery", path: "/dashboard/career-discovery", icon: Brain },
  { name: "Resume Intelligence", path: "/dashboard/resume", icon: FileText },
  { name: "Interview Studio", path: "/dashboard/interview", icon: Video },
  { name: "Coding Arena", path: "/dashboard/coding", icon: Code2 },
  { name: "Communication Lab", path: "/dashboard/communication", icon: MessageCircle },
  { name: "Learning Hub", path: "/dashboard/learning", icon: BookOpen },
  { name: "Job Intelligence", path: "/dashboard/jobs", icon: Briefcase },
  { name: "Career Analytics", path: "/dashboard/analytics", icon: ChartNoAxesCombined },
];
// Career toolkit cards
const toolkitItems = [
  {
    title: "AI Career Mentor",
    desc: "Get guidance for your career decisions.",
    icon: Brain,
    tag: "AI powered",
    path: "/dashboard/mentor",
  },
  {
    title: "Resume Intelligence",
    desc: "Improve your resume and identify skill gaps.",
    icon: FileText,
    tag: "Resume analysis",
    path: "/dashboard/resume",
  },
  {
    title: "Interview Studio",
    desc: "Practise interviews and build confidence.",
    icon: Video,
    tag: "Practice",
    path: "/dashboard/interview",
  },
  {
    title: "Coding Arena",
    desc: "Strengthen your programming skills.",
    icon: Code2,
    tag: "Technical skills",
    path: "/dashboard/coding",
  },
  {
    title: "Communication Lab",
    desc: "Improve communication and speaking skills.",
    icon: MessageCircle,
    tag: "Soft skills",
    path: "/dashboard/communication",
  },
  {
    title: "Learning Hub",
    desc: "Discover learning paths and resources.",
    icon: BookOpen,
    tag: "Learning",
    path: "/dashboard/learning",
  },
];

function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Logged-in user
  const storedUser = JSON.parse(
    localStorage.getItem("uptrail_user") || "{}"
  );

  const userName = storedUser.full_name || "Explorer";

  // Previously started learning paths
  const [startedPaths, setStartedPaths] = useState(() => {
    return JSON.parse(
      localStorage.getItem("uptrail_learning_paths") || "[]"
    );
  });

  // Previously recorded activities
  const [activities, setActivities] = useState(() => {
    return JSON.parse(
      localStorage.getItem("uptrail_activities") || "[]"
    );
  });

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("uptrail_token");
    localStorage.removeItem("uptrail_user");

    window.location.href = "/login";
  };

  // Start a learning path
  const startLearningPath = (path) => {
    if (startedPaths.includes(path.id)) {
      return;
    }

    const updatedPaths = [
      ...startedPaths,
      path.id,
    ];

    const newActivity = {
      id: Date.now(),
      title: `Started ${path.title}`,
      date: new Date().toLocaleString(),
    };

    const updatedActivities = [
      newActivity,
      ...activities,
    ].slice(0, 5);

    setStartedPaths(updatedPaths);
    setActivities(updatedActivities);

    localStorage.setItem(
      "uptrail_learning_paths",
      JSON.stringify(updatedPaths)
    );

    localStorage.setItem(
      "uptrail_activities",
      JSON.stringify(updatedActivities)
    );
  };

  // Current date
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="dashboard-layout">

      {/* MOBILE HEADER */}
      <header className="lg:hidden flex items-center justify-between bg-white border-b p-4">
        <BrandLogo />

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* SIDEBAR */}
      <aside
        className={`dashboard-sidebar fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >

        {/* LOGO */}
        <div className="sidebar-brand h-20 flex items-center border-b border-gray-100">
          <BrandLogo />
        </div>

        {/* NAVIGATION */}
        <div className="sidebar-navigation">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
            Workspace
          </p>

          <nav className="sidebar-nav">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `sidebar-link ${
                      isActive ? "sidebar-link-active" : ""
                    }`
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* PROFILE AND LOGOUT */}
        <div className="sidebar-bottom">

          <div className="sidebar-profile">
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-sm truncate">
                {userName}
              </p>

              <p className="text-xs text-gray-400">
                {storedUser.user_type || "Member"}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="sidebar-logout"
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-sm text-gray-400">
              {today}
            </p>

            <h1 className="text-2xl font-bold mt-1">
              Overview
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-500"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="hidden sm:flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-4 py-2">
              <Search size={17} className="text-gray-400" />

              <span className="text-sm text-gray-400">
                Search UPTRAIL
              </span>
            </div>
          </div>
        </div>

        {/* WELCOME BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 to-violet-600 p-7 sm:p-10 text-white mb-8">

          <div className="relative z-10 max-w-2xl">

            <div className="flex items-center gap-2 text-indigo-100 text-sm mb-4">
              <Sparkles size={17} />
              Your career journey starts here
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              Welcome back, {userName.split(" ")[0]}!
            </h2>

            <p className="text-indigo-100 mt-4 leading-relaxed max-w-xl">
              Every step forward matters. Build your skills, discover your
              strengths and move closer to your career goals with UPTRAIL.
            </p>

            <NavLink
              to="/dashboard/mentor"
              className="mt-7 bg-white text-indigo-700 px-5 py-3 rounded-xl font-semibold text-sm inline-flex items-center gap-2 hover:bg-indigo-50 transition"
            >
              Explore your journey
              <ArrowUpRight size={18} />
            </NavLink>

          </div>

          <div className="absolute -right-16 -bottom-32 w-96 h-96 rounded-full border-[45px] border-white/10" />

          <div className="absolute right-20 -top-28 w-64 h-64 rounded-full border-[35px] border-white/10" />

        </section>

        {/* PROGRESS CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-9">

          {[
            {
              title: "Career readiness",
              value: "Not assessed",
              icon: Target,
              note: "Assessment pending",
            },
            {
              title: "Skills developed",
              value: "0",
              icon: TrendingUp,
              note: "Start your first activity",
            },
            {
              title: "Learning streak",
              value: "0 days",
              icon: Flame,
              note: "Your journey starts today",
            },
            {
              title: "Practice time",
              value: "0 hrs",
              icon: Clock,
              note: "Time spent learning",
            },
          ].map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl border border-gray-100 p-6"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
                  <Icon size={21} />
                </div>

                <p className="text-sm text-gray-500">
                  {card.title}
                </p>

                <h3 className="text-2xl font-bold mt-2">
                  {card.value}
                </h3>

                <p className="text-xs text-gray-400 mt-2">
                  {card.note}
                </p>
              </div>
            );
          })}

        </section>

        {/* CAREER READINESS AND LEARNING SUMMARY */}
        <div className="dashboard-extra-grid">

          {/* CAREER READINESS */}
          <section className="readiness-card">

            <div className="readiness-heading">
              <div>
                <span className="extra-label">
                  YOUR CAREER SNAPSHOT
                </span>

                <h2>Career readiness</h2>

                <p>
                  Understand where you stand in your career journey.
                </p>
              </div>

              <div className="readiness-icon">
                <Award size={23} />
              </div>
            </div>

            <div className="readiness-content">

              <div className="readiness-circle">
                <div className="readiness-circle-inner">
                  <strong>0%</strong>
                  <span>Assessed</span>
                </div>
              </div>

              <div className="readiness-details">
                <h3>Your journey is just beginning!</h3>

                <p>
                  Complete your first career assessment to discover your
                  strengths and identify areas for improvement.
                </p>

                <span className="assessment-status">
                  <Target size={15} />
                  Assessment pending
                </span>
              </div>

            </div>
          </section>

          {/* LEARNING SUMMARY */}
          <section className="learning-summary-card">

            <span className="extra-label">
              LEARNING OVERVIEW
            </span>

            <h2>Your learning activity</h2>

            <p>
              Keep building your skills, one step at a time.
            </p>

            <div className="summary-stat">
              <div className="summary-stat-icon">
                <BookOpen size={19} />
              </div>

              <div>
                <strong>{startedPaths.length}</strong>
                <span>Learning paths started</span>
              </div>
            </div>

            <div className="summary-stat">
              <div className="summary-stat-icon">
                <CalendarDays size={19} />
              </div>

              <div>
                <strong>{activities.length}</strong>
                <span>Recent activities</span>
              </div>
            </div>

          </section>

        </div>

        {/* CAREER TOOLKIT */}
        <section className="toolkit-section">

          <div className="toolkit-header">
            <div>
              <h2 className="text-xl font-bold">
                Your career toolkit
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                Tools to help you move forward
              </p>
            </div>

            <span className="text-xs text-indigo-600 font-semibold">
              Explore UPTRAIL
            </span>
          </div>

          <div className="toolkit-grid">

            {toolkitItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="bg-white border border-gray-100 rounded-2xl p-6 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50 transition"
                >

                  <div className="flex items-start justify-between">

                    <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Icon size={23} />
                    </div>

                    <span className="text-xs bg-gray-50 text-gray-500 rounded-full px-3 py-1">
                      {item.tag}
                    </span>

                  </div>

                  <h3 className="font-bold mt-5">
                    {item.title}
                  </h3>

                  <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                    {item.desc}
                  </p>

                  <NavLink
                    to={item.path}
                    className="mt-5 text-sm text-indigo-600 font-semibold flex items-center gap-2"
                  >
                    Explore
                    <ArrowUpRight size={16} />
                  </NavLink>

                </div>
              );
            })}

          </div>
        </section>

        {/* CONTINUE LEARNING */}
        <section className="extra-section">

          <div className="extra-section-header">
            <div>
              <span className="extra-label">
                KEEP MOVING FORWARD
              </span>

              <h2>Continue learning</h2>

              <p>
                Build practical skills for your future career.
              </p>
            </div>

            <BookOpen size={25} />
          </div>

          <div className="learning-path-grid">

            {learningPaths.map((path) => {
              const Icon = path.icon;
              const isStarted = startedPaths.includes(path.id);

              return (
                <article
                  className="learning-path-card"
                  key={path.id}
                >

                  <div className={`path-icon ${path.color}`}>
                    <Icon size={23} />
                  </div>

                  <span className="path-category">
                    {path.category}
                  </span>

                  <h3>{path.title}</h3>

                  <p>{path.description}</p>

                  <div className="path-duration">
                    <Clock size={14} />
                    {path.duration}
                  </div>

                  <button
                    onClick={() => startLearningPath(path)}
                    className={`path-button ${
                      isStarted ? "started" : ""
                    }`}
                    disabled={isStarted}
                  >
                    {isStarted ? (
                      <>
                        <CheckCircle2 size={16} />
                        Added to your plan
                      </>
                    ) : (
                      <>
                        <Play size={16} />
                        Start learning
                      </>
                    )}
                  </button>

                </article>
              );
            })}

          </div>
        </section>

        {/* RECENT ACTIVITY */}
        <section className="extra-section activity-section">

          <div className="extra-section-header">
            <div>
              <span className="extra-label">
                YOUR PROGRESS
              </span>

              <h2>Recent activity</h2>

              <p>
                Keep track of your latest actions on UPTRAIL.
              </p>
            </div>

            <TrendingUp size={25} />
          </div>

          {activities.length === 0 ? (

            <div className="empty-activity">

              <div className="empty-activity-icon">
                <CalendarDays size={25} />
              </div>

              <h3>Your activity will appear here</h3>

              <p>
                Start a learning path to record your first activity.
              </p>

            </div>

          ) : (

            <div className="activity-list">

              {activities.map((activity) => (
                <div
                  className="activity-item"
                  key={activity.id}
                >

                  <div className="activity-check">
                    <CheckCircle2 size={19} />
                  </div>

                  <div>
                    <h3>{activity.title}</h3>
                    <p>{activity.date}</p>
                  </div>

                  <ArrowRight
                    size={18}
                    className="activity-arrow"
                  />

                </div>
              ))}

            </div>

          )}

        </section>

        {/* AI COMPANION */}
        <section className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">

          <div className="flex items-start gap-4">

            <div className="w-12 h-12 rounded-xl bg-white text-indigo-600 flex items-center justify-center shadow-sm">
              <Brain size={24} />
            </div>

            <div>
              <h2 className="font-bold text-lg">
                Meet your UPTRAIL AI companion
              </h2>

              <p className="text-sm text-gray-600 mt-1 max-w-xl">
                A smarter way to understand your skills, plan your next steps
                and navigate your career journey.
              </p>
            </div>

          </div>

          <NavLink
            to="/dashboard/mentor"
            className="whitespace-nowrap bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
          >
            Explore mentor
          </NavLink>

        </section>

        {/* FOOTER */}
        <footer className="text-center text-xs text-gray-400 mt-10">
          © 2026 UPTRAIL. Build Skills. Find Direction. Move Forward.
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;