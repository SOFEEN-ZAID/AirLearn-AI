
import { useEffect, useState } from "react";

import {
  HashRouter,
  NavLink,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import {
  BrainCircuit,
  LayoutDashboard,
  PenTool,
  Calculator,
  Bot,
  NotebookPen,
  Brain,
  GraduationCap,
  BarChart3,
  FileText,
  BookOpen,
  Menu,
  X,
  RefreshCw,
  ArrowRight,
  Activity,
  CheckCircle2,
  WifiOff,
  Sparkles,
  Hand,
  Monitor,
  Globe,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { motion } from "framer-motion";

import { getDashboard } from "./services/api";
import { DEMO_MODE } from "./config";

// PAGES

import MathSolver from "./pages/MathSolver";
import AITutor from "./pages/AITutor";
import SmartNotes from "./pages/SmartNotes";
import LearningStudio from "./pages/LearningStudio";
import QuizCentre from "./pages/QuizCentre";
import SmartWhiteboard from "./pages/SmartWhiteboard";
import PDFReports from "./pages/PDFReports";
import LearningAnalytics from "./pages/LearningAnalytics";
import AirWriting from "./pages/AirWriting";
import DesktopLauncher from "./pages/DesktopLauncher";
import SystemHealth from "./pages/SystemHealth";

// ONLINE DEMO

import DemoDashboard from "./pages/DemoDashboard";
import LocalFeature from "./pages/LocalFeature";
import DemoBanner from "./components/DemoBanner";

// VOICE ASSISTANT

import GlobalVoiceAssistant from "./components/GlobalVoiceAssistant";

import "./App.css";

// NAVIGATION

const navigation = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Smart Whiteboard",
    path: "/whiteboard",
    icon: PenTool,
  },
  {
    name: "AI Air Writing",
    path: "/air-writing",
    icon: Hand,
  },
  {
    name: "Math Solver",
    path: "/math",
    icon: Calculator,
  },
  {
    name: "AI Tutor",
    path: "/tutor",
    icon: Bot,
  },
  {
    name: "Smart Notes",
    path: "/notes",
    icon: NotebookPen,
  },
  {
    name: "AI Learning Studio",
    path: "/learning",
    icon: Brain,
  },
  {
    name: "Quiz Centre",
    path: "/quiz",
    icon: GraduationCap,
  },
  {
    name: "Learning Analytics",
    path: "/analytics",
    icon: BarChart3,
  },
  {
    name: "PDF Reports",
    path: "/reports",
    icon: FileText,
  },
  {
    name: "Desktop Launcher",
    path: "/desktop",
    icon: Monitor,
  },
  {
    name: "System Health",
    path: "/system-health",
    icon: Activity,
  },
];

// STATISTICS CARD

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}) {
  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <div
        className="stat-icon"
        style={{
          color,
          background: `${color}18`,
        }}
      >
        <Icon size={24} />
      </div>

      <p>{title}</p>
      <h2>{value}</h2>
    </motion.div>
  );
}

// FULL LOCAL DASHBOARD

function Dashboard({
  data,
  loading,
  error,
  refresh,
}) {
  const stats = data?.statistics ?? {};

  const chartData = [
    {
      name: "Lessons",
      total: stats.total_lessons ?? 0,
    },
    {
      name: "Math",
      total: stats.total_math_questions ?? 0,
    },
    {
      name: "Materials",
      total: stats.total_materials ?? 0,
    },
    {
      name: "Quizzes",
      total: stats.total_quizzes ?? 0,
    },
    {
      name: "Reports",
      total: stats.total_reports ?? 0,
    },
  ];

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Learning Dashboard</h1>
          <p>Your intelligent learning workspace</p>
        </div>

        <button
          className="secondary-button"
          onClick={refresh}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="error-box">
          {error}
        </div>
      )}

      <motion.section
        className="hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div>
          <span className="hero-label">
            <Sparkles size={15} />
            AI-POWERED EDUCATION
          </span>

          <h2>Learn smarter with AirLearn AI</h2>

          <p>
            Turn your ideas into knowledge with
            intelligent mathematics, smart notes,
            computer vision and personalized
            learning tools.
          </p>

          <NavLink
            className="primary-button"
            to="/math"
          >
            Explore Math Solver
            <ArrowRight size={18} />
          </NavLink>
        </div>

        <BrainCircuit
          className="hero-icon"
          size={145}
        />
      </motion.section>

      <div className="stats-grid">
        <StatCard
          title="Saved Lessons"
          value={stats.total_lessons ?? "—"}
          icon={BookOpen}
          color="#a78bfa"
        />

        <StatCard
          title="Math Questions"
          value={stats.total_math_questions ?? "—"}
          icon={Calculator}
          color="#38bdf8"
        />

        <StatCard
          title="AI Materials"
          value={stats.total_materials ?? "—"}
          icon={Brain}
          color="#34d399"
        />

        <StatCard
          title="PDF Reports"
          value={stats.total_reports ?? "—"}
          icon={FileText}
          color="#fbbf24"
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <BarChart3 size={21} />
            <h3>Learning Overview</h3>
          </div>

          <p className="muted">
            Total recorded learning activities
          </p>

          {data ? (
            <ResponsiveContainer
              width="100%"
              height={270}
            >
              <BarChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#293044"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                />

                <YAxis
                  stroke="#94a3b8"
                  allowDecimals={false}
                  fontSize={12}
                />

                <Tooltip
                  cursor={{
                    fill: "#ffffff08",
                  }}
                  contentStyle={{
                    background: "#171c2c",
                    border: "1px solid #30374b",
                    borderRadius: "10px",
                    color: "#ffffff",
                  }}
                />

                <Bar
                  dataKey="total"
                  fill="#8b5cf6"
                  radius={[7, 7, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="muted">
              {loading
                ? "Loading learning statistics..."
                : "Learning statistics unavailable."}
            </p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <GraduationCap size={21} />
            <h3>Learning Performance</h3>
          </div>

          <div style={{ padding: "20px 0" }}>
            <p className="muted">
              Quiz Accuracy
            </p>

            <h2
              style={{
                color: "#34d399",
                fontSize: "38px",
                margin: "12px 0",
              }}
            >
              {stats.quiz_accuracy ?? 0}%
            </h2>

            <div
              style={{
                height: "10px",
                background: "#293044",
                borderRadius: "10px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${Math.min(
                    100,
                    Math.max(
                      0,
                      stats.quiz_accuracy ?? 0
                    )
                  )}%`,
                  background: "#34d399",
                  borderRadius: "10px",
                }}
              />
            </div>

            <p
              className="muted"
              style={{ marginTop: "20px" }}
            >
              Total Quizzes:{" "}
              {stats.total_quizzes ?? 0}
            </p>

            <p className="muted">
              Correct Answers:{" "}
              {stats.correct_answers ?? 0}
            </p>

            <p className="muted">
              Total Words:{" "}
              {stats.total_words ?? 0}
            </p>
          </div>

          <NavLink
            className="primary-button"
            to="/quiz"
          >
            Start Practice Quiz
            <ArrowRight size={17} />
          </NavLink>
        </section>
      </div>

      <section
        className="panel"
        style={{ marginBottom: "25px" }}
      >
        <div className="panel-heading">
          <Sparkles size={21} />
          <h3>Quick Access</h3>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "18px",
          }}
        >
          <NavLink
            className="secondary-button"
            to="/air-writing"
          >
            <Hand size={18} />
            AI Air Writing
          </NavLink>

          <NavLink
            className="secondary-button"
            to="/whiteboard"
          >
            <PenTool size={18} />
            Whiteboard
          </NavLink>

          <NavLink
            className="secondary-button"
            to="/tutor"
          >
            <Bot size={18} />
            AI Tutor
          </NavLink>

          <NavLink
            className="secondary-button"
            to="/notes"
          >
            <NotebookPen size={18} />
            Smart Notes
          </NavLink>

          <NavLink
            className="secondary-button"
            to="/learning"
          >
            <Brain size={18} />
            Learning Studio
          </NavLink>

          <NavLink
            className="secondary-button"
            to="/system-health"
          >
            <Activity size={18} />
            System Health
          </NavLink>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <Activity size={21} />
            <h3>Recent Activities</h3>
          </div>

          {(data?.recent_activities ?? []).map(
            (activity, index) => (
              <div
                className="activity-item"
                key={activity.id ?? index}
              >
                <div className="activity-icon">
                  <Activity size={18} />
                </div>

                <div>
                  <strong>
                    {activity.activity_type}
                  </strong>

                  <p>{activity.description}</p>

                  <small>
                    {activity.created_at?.replace(
                      "T",
                      " "
                    )}
                  </small>
                </div>
              </div>
            )
          )}

          {!data?.recent_activities?.length && (
            <p className="muted">
              No activities available.
            </p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <BookOpen size={21} />
            <h3>Recent Lessons</h3>
          </div>

          {(data?.recent_lessons ?? []).map(
            (lesson) => (
              <div
                className="activity-item"
                key={lesson.id}
              >
                <div className="activity-icon">
                  <NotebookPen size={18} />
                </div>

                <div>
                  <strong>{lesson.title}</strong>

                  <p>{lesson.word_count} words</p>

                  <small>
                    {lesson.created_at?.replace(
                      "T",
                      " "
                    )}
                  </small>
                </div>
              </div>
            )
          )}

          {!data?.recent_lessons?.length && (
            <p className="muted">
              No saved lessons available.
            </p>
          )}
        </section>
      </div>

      <section
        className="panel"
        style={{ marginTop: "25px" }}
      >
        <div className="panel-heading">
          <Calculator size={21} />
          <h3>Recent Mathematics</h3>
        </div>

        {(data?.recent_math ?? []).map(
          (item, index) => (
            <div
              className="activity-item"
              key={item.id ?? index}
            >
              <div className="activity-icon">
                <Calculator size={18} />
              </div>

              <div>
                <strong>{item.question}</strong>

                <p>Answer: {item.answer}</p>

                <small>
                  {item.created_at?.replace(
                    "T",
                    " "
                  )}
                </small>
              </div>
            </div>
          )
        )}

        {!data?.recent_math?.length && (
          <p className="muted">
            No mathematics history available.
          </p>
        )}
      </section>
    </div>
  );
}

// PAGE NOT FOUND

function FeaturePage({ name, icon: Icon }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="page-heading">
        <div>
          <h1>{name}</h1>
          <p>AirLearn AI workspace</p>
        </div>
      </div>

      <div className="panel feature-placeholder">
        <Icon size={65} color="#a78bfa" />

        <h2>{name}</h2>

        <p>
          The requested workspace could not be found.
        </p>

        <NavLink
          className="primary-button"
          to="/"
        >
          Back to Dashboard
        </NavLink>
      </div>
    </motion.div>
  );
}

// MAIN APPLICATION LAYOUT

function AppLayout() {
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [data, setData] = useState(null);

  const [loading, setLoading] =
    useState(!DEMO_MODE);

  const [error, setError] = useState("");

  // LOCAL BACKEND CONNECTION

  const refresh = async () => {
    if (DEMO_MODE) return;

    setLoading(true);
    setError("");

    try {
      const response = await getDashboard();

      setData(response.data);
    } catch {
      setError(
        "Unable to connect to FastAPI. Check your backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!DEMO_MODE) {
      refresh();
    }
  }, [location.pathname]);

  return (
    <div className="app-shell">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          sidebarOpen ? "open" : ""
        }`}
      >
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={29} />
          </div>

          <div>
            <h2>AirLearn AI</h2>
            <span>INTELLIGENT LEARNING</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <p className="nav-label">
          WORKSPACE
        </p>

        <nav>
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${
                  isActive ? "active" : ""
                }`
              }
              onClick={() =>
                setSidebarOpen(false)
              }
            >
              <item.icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="version-card">
            <Sparkles
              size={19}
              color="#a78bfa"
            />

            <strong>AirLearn AI Pro</strong>

            <p>
              {DEMO_MODE
                ? "Online Demo Edition"
                : "Intelligent Education Platform"}
            </p>

            <small>Version 1.0.0</small>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOP BAR */}

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>

            <span>AI Learning Workspace</span>
          </div>

          <div
            className={`connection ${
              !DEMO_MODE && error
                ? "offline"
                : ""
            }`}
          >
            {DEMO_MODE ? (
              <Globe size={16} />
            ) : error ? (
              <WifiOff size={16} />
            ) : loading ? (
              <RefreshCw size={16} />
            ) : (
              <CheckCircle2 size={16} />
            )}

            <span>
              {DEMO_MODE
                ? "Online Demo"
                : error
                ? "Backend Offline"
                : loading
                ? "Connecting"
                : "System Online"}
            </span>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <div className="page-content">

          <DemoBanner />

          <Routes>

            {/* DASHBOARD */}

            <Route
              path="/"
              element={
                DEMO_MODE ? (
                  <DemoDashboard />
                ) : (
                  <Dashboard
                    data={data}
                    loading={loading}
                    error={error}
                    refresh={refresh}
                  />
                )
              }
            />

            {/* SMART WHITEBOARD */}

            <Route
              path="/whiteboard"
              element={<SmartWhiteboard />}
            />

            {/* AI AIR WRITING */}

            <Route
              path="/air-writing"
              element={<AirWriting />}
            />

            {/* MATHEMATICS */}

            <Route
              path="/math"
              element={
                DEMO_MODE ? (
                  <LocalFeature
                    name="Mathematics Solver"
                  />
                ) : (
                  <MathSolver />
                )
              }
            />

            {/* AI TUTOR */}

            <Route
              path="/tutor"
              element={
                DEMO_MODE ? (
                  <LocalFeature name="AI Tutor" />
                ) : (
                  <AITutor />
                )
              }
            />

            {/* SMART NOTES */}

            <Route
              path="/notes"
              element={
                DEMO_MODE ? (
                  <LocalFeature name="Smart Notes" />
                ) : (
                  <SmartNotes />
                )
              }
            />

            {/* LEARNING STUDIO */}

            <Route
              path="/learning"
              element={
                DEMO_MODE ? (
                  <LocalFeature
                    name="Learning Studio"
                  />
                ) : (
                  <LearningStudio />
                )
              }
            />

            {/* QUIZ CENTRE */}

            <Route
              path="/quiz"
              element={
                DEMO_MODE ? (
                  <LocalFeature name="Quiz Centre" />
                ) : (
                  <QuizCentre />
                )
              }
            />

            {/* LEARNING ANALYTICS */}

            <Route
              path="/analytics"
              element={
                DEMO_MODE ? (
                  <LocalFeature
                    name="Learning Analytics"
                  />
                ) : (
                  <LearningAnalytics />
                )
              }
            />

            {/* PDF REPORTS */}

            <Route
              path="/reports"
              element={
                DEMO_MODE ? (
                  <LocalFeature name="PDF Reports" />
                ) : (
                  <PDFReports />
                )
              }
            />

            {/* DESKTOP LAUNCHER */}

            <Route
              path="/desktop"
              element={<DesktopLauncher />}
            />

            {/* SYSTEM HEALTH */}

            <Route
              path="/system-health"
              element={
                DEMO_MODE ? (
                  <LocalFeature name="System Health" />
                ) : (
                  <SystemHealth />
                )
              }
            />

            {/* PAGE NOT FOUND */}

            <Route
              path="*"
              element={
                <FeaturePage
                  name="Page not found"
                  icon={LayoutDashboard}
                />
              }
            />

          </Routes>

          {/* GLOBAL VOICE ASSISTANT */}

          <GlobalVoiceAssistant />

        </div>
      </main>
    </div>
  );
}

// APPLICATION ENTRY POINT

export default function App() {
  return (
    <HashRouter>
      <AppLayout />
    </HashRouter>
  );
}
