
import SystemHealth from "./pages/SystemHealth";
import { Activity as HealthIcon } from "lucide-react";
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

import DesktopLauncher from "./pages/DesktopLauncher";
import { Monitor as DesktopIcon } from "lucide-react";
import GlobalVoiceAssistant from "./components/GlobalVoiceAssistant";
import { motion } from "framer-motion";
import { getDashboard } from "./services/api";
import MathSolver from "./pages/MathSolver";
import AITutor from "./pages/AITutor";
import SmartNotes from "./pages/SmartNotes";
import LearningStudio from "./pages/LearningStudio";
import QuizCentre from "./pages/QuizCentre";
import SmartWhiteboard from "./pages/SmartWhiteboard";
import PDFReports from "./pages/PDFReports";
import LearningAnalytics from "./pages/LearningAnalytics";
import AirWriting from "./pages/AirWriting";

import "./App.css";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Smart Whiteboard", path: "/whiteboard", icon: PenTool },
  { name: "AI Air Writing", path: "/air-writing", icon: PenTool },
  { name: "Math Solver", path: "/math", icon: Calculator },
  { name: "AI Tutor", path: "/tutor", icon: Bot },
  { name: "Smart Notes", path: "/notes", icon: NotebookPen },
  { name: "AI Learning Studio", path: "/learning", icon: Brain },
  { name: "Quiz Centre", path: "/quiz", icon: GraduationCap },
  { name: "Learning Analytics", path: "/analytics", icon: BarChart3 },
  { name: "PDF Reports", path: "/reports", icon: FileText },
  {
  name: "Desktop Application",
  path: "/desktop",
  icon: DesktopIcon,
},
{
  name: "System Health",
  path: "/system-health",
  icon: HealthIcon,
},
];

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <div
        className="stat-icon"
        style={{ color, background: `${color}18` }}
      >
        <Icon size={24} />
      </div>

      <p>{title}</p>
      <h2>{value}</h2>
    </motion.div>
  );
}

function Dashboard({ data, loading, error, refresh }) {
  const stats = data?.statistics ?? {};

  const chartData = [
    { name: "Lessons", total: stats.total_lessons ?? 0 },
    { name: "Math", total: stats.total_math_questions ?? 0 },
    { name: "Materials", total: stats.total_materials ?? 0 },
    { name: "Quizzes", total: stats.total_quizzes ?? 0 },
    { name: "Reports", total: stats.total_reports ?? 0 },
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
          Refresh
        </button>
      </div>

      {error && (
        <div className="error-box">{error}</div>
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
            Turn your ideas into knowledge with intelligent
            mathematics, smart notes and personalized
            learning tools.
          </p>

          <NavLink className="primary-button" to="/math">
            Explore Math Solver
            <ArrowRight size={18} />
          </NavLink>
        </div>

        <BrainCircuit className="hero-icon" size={145} />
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
            <ResponsiveContainer width="100%" height={270}>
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
                  cursor={{ fill: "#ffffff08" }}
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
              {loading ? "Loading statistics..." : "Data unavailable"}
            </p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <GraduationCap size={22} />
            <h3>Quiz Performance</h3>
          </div>

          <div
            className="accuracy-ring"
            style={{
              background: `conic-gradient(
                #8b5cf6 ${stats.quiz_accuracy ?? 0}%,
                #252b3c 0
              )`,
            }}
          >
            <div className="accuracy-inner">
              <h2>
                {stats.total_quizzes
                  ? `${stats.quiz_accuracy}%`
                  : "—"}
              </h2>
              <span>Accuracy</span>
            </div>
          </div>

          <div className="quiz-details">
            <div>
              <h3>{stats.total_quizzes ?? "—"}</h3>
              <p>Attempts</p>
            </div>

            <div>
              <h3>{stats.correct_answers ?? "—"}</h3>
              <p>Correct</p>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <Activity size={21} />
            <h3>Recent Activities</h3>
          </div>

          {(data?.recent_activities ?? []).map((item) => (
            <div className="activity-item" key={item.id}>
              <div className="activity-icon">
                <Activity size={17} />
              </div>

              <div>
                <strong>{item.activity_type}</strong>
                <p>{item.description}</p>
                <small>
                  {item.created_at?.replace("T", " ")}
                </small>
              </div>
            </div>
          ))}

          {!data?.recent_activities?.length && (
            <p className="muted">No activities available.</p>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <BookOpen size={21} />
            <h3>Recent Lessons</h3>
          </div>

          {(data?.recent_lessons ?? []).map((lesson) => (
            <div className="activity-item" key={lesson.id}>
              <div className="activity-icon">
                <NotebookPen size={18} />
              </div>

              <div>
                <strong>{lesson.title}</strong>
                <p>{lesson.word_count} words</p>
                <small>
                  {lesson.created_at?.replace("T", " ")}
                </small>
              </div>
            </div>
          ))}

          {!data?.recent_lessons?.length && (
            <p className="muted">No saved lessons available.</p>
          )}
        </section>

      </div>
    </div>
  );
}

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
          This workspace will be connected during
          the next integration steps.
        </p>

        <NavLink className="primary-button" to="/">
          Back to Dashboard
        </NavLink>
      </div>
    </motion.div>
  );
}

function AppLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async () => {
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
    refresh();
  }, [location.pathname]);

  return (
    <div className="app-shell">

      {sidebarOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>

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

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="version-card">
            <Sparkles size={19} color="#a78bfa" />
            <strong>AirLearn AI Pro</strong>
            <p>Intelligent Education Platform</p>
            <small>Version 1.0.0</small>
          </div>
        </div>

      </aside>

      <main className="main-content">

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

          <div className={`connection ${error ? "offline" : ""}`}>
            {error ? (
              <WifiOff size={16} />
            ) : loading ? (
              <RefreshCw size={16} />
            ) : (
              <CheckCircle2 size={16} />
            )}

            <span>
              {error
                ? "Backend Offline"
                : loading
                ? "Connecting"
                : "System Online"}
            </span>
          </div>

        </header>

        <div className="page-content">
          


<Routes>

  <Route
    path="/"
    element={
      <Dashboard
        data={data}
        loading={loading}
        error={error}
        refresh={refresh}
      />
    }
  />

  <Route
    path="/whiteboard"
    element={<SmartWhiteboard />}
  />


<Route
  path="/air-writing"
  element={<AirWriting />}
/>

  <Route
    path="/math"
    element={<MathSolver />}
  />

  <Route
    path="/tutor"
    element={<AITutor />}
  />

  <Route
    path="/notes"
    element={<SmartNotes />}
  />

  <Route
    path="/learning"
    element={<LearningStudio />}
  />

  <Route
    path="/quiz"
    element={<QuizCentre />}
  />

  <Route
    path="/analytics"
    element={<LearningAnalytics />}
  />

  <Route
    path="/reports"
    element={<PDFReports />}
  />

  <Route
    path="*"
    element={
      <FeaturePage
        name="Page not found"
        icon={LayoutDashboard}
      />
    }
  />

  <Route
  path="/desktop"
  element={<DesktopLauncher />}
/>

<Route
  path="/system-health"
  element={<SystemHealth />}
/>

</Routes>

<GlobalVoiceAssistant />

        </div>

      </main>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppLayout />
    </HashRouter>
  );
}
