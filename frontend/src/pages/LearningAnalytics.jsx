
import { useEffect, useState } from "react";

import {
  BarChart3,
  BookOpen,
  NotebookPen,
  Calculator,
  Brain,
  Trophy,
  FileText,
  Activity,
  Target,
  RefreshCw,
  Clock,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getAnalytics } from "../services/api";

const chartColors = [
  "#a78bfa",
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#f472b6",
];

const tooltipStyle = {
  backgroundColor: "#151a29",
  border: "1px solid #373c52",
  borderRadius: "10px",
  color: "#f1f5f9",
};

function AnalyticsCard({
  title,
  value,
  icon: Icon,
  color,
}) {
  return (
    <div className="panel analytics-stat">

      <div
        className="stat-icon"
        style={{
          color: color,
          background: `${color}18`,
        }}
      >
        <Icon size={25} />
      </div>

      <p>{title}</p>

      <h2>{value}</h2>

    </div>
  );
}

function localDateKey(date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function LearningAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAnalytics();

      setData(response.data);

    } catch {
      setError(
        "Unable to load analytics. Check your FastAPI server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const stats = data?.statistics ?? {};

  const activities = data?.activities ?? [];
  const mathHistory = data?.math_history ?? [];
  const quizHistory = data?.quiz_history ?? [];

  const attempts = stats.total_quizzes ?? 0;
  const correct = stats.correct_answers ?? 0;
  const incorrect = Math.max(0, attempts - correct);
  const accuracy = stats.quiz_accuracy ?? 0;

  const formatNumber = (value) =>
    data
      ? Number(value ?? 0).toLocaleString("en-IN")
      : "—";

  const overviewData = [
    {
      name: "Lessons",
      total: stats.total_lessons ?? 0,
    },
    {
      name: "Math",
      total: stats.total_math_questions ?? 0,
    },
    {
      name: "AI Materials",
      total: stats.total_materials ?? 0,
    },
    {
      name: "Quizzes",
      total: attempts,
    },
    {
      name: "Reports",
      total: stats.total_reports ?? 0,
    },
  ];

  const quizData = [
    {
      name: "Correct",
      value: correct,
      color: "#34d399",
    },
    {
      name: "Incorrect",
      value: incorrect,
      color: "#f87171",
    },
  ];

  const dailyActivity = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date();

      date.setDate(
        date.getDate() - (6 - index)
      );

      const dateKey = localDateKey(date);

      const count = activities.filter(
        (item) =>
          String(item.created_at ?? "")
            .slice(0, 10) === dateKey
      ).length;

      return {
        day: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        date: dateKey,
        activity: count,
      };
    }
  );

  const dailyQuiz = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date();

      date.setDate(
        date.getDate() - (6 - index)
      );

      const dateKey = localDateKey(date);

      const records = quizHistory.filter(
        (item) =>
          String(item.created_at ?? "")
            .slice(0, 10) === dateKey
      );

      const right = records.filter(
        (item) => Number(item.is_correct) === 1
      ).length;

      return {
        day: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        correct: right,
        incorrect: records.length - right,
      };
    }
  );

  return (
    <div>

      <div className="page-heading">

        <div>
          <h1>Learning Analytics</h1>
          <p>
            Track your learning journey and performance
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={loadAnalytics}
          disabled={loading}
        >
          <RefreshCw
            size={18}
            className={loading ? "spinner" : ""}
          />
          Refresh
        </button>

      </div>

      <section className="hero">

        <div>

          <span className="hero-label">
            <BarChart3 size={17} />
            INTELLIGENT LEARNING INSIGHTS
          </span>

          <h2>Understand your learning progress.</h2>

          <p>
            Explore your study activities,
            mathematics practice, AI-generated
            learning materials and quiz performance
            in one intelligent workspace.
          </p>

        </div>

        <BarChart3
          size={135}
          className="hero-icon"
        />

      </section>

      {error && (
        <div className="error-box">
          {error}
        </div>
      )}

      {loading && !data && (
        <div className="loading-panel">

          <LoaderCircle
            size={35}
            color="#a78bfa"
            className="spinner"
          />

          <p>Loading learning analytics...</p>

        </div>
      )}

      <div className="analytics-stats-grid">

        <AnalyticsCard
          title="Total Lessons"
          value={formatNumber(stats.total_lessons)}
          icon={BookOpen}
          color="#a78bfa"
        />

        <AnalyticsCard
          title="Words Studied"
          value={formatNumber(stats.total_words)}
          icon={NotebookPen}
          color="#38bdf8"
        />

        <AnalyticsCard
          title="Math Questions"
          value={formatNumber(
            stats.total_math_questions
          )}
          icon={Calculator}
          color="#34d399"
        />

        <AnalyticsCard
          title="AI Materials"
          value={formatNumber(stats.total_materials)}
          icon={Brain}
          color="#fbbf24"
        />

        <AnalyticsCard
          title="Quiz Attempts"
          value={formatNumber(attempts)}
          icon={Trophy}
          color="#f472b6"
        />

        <AnalyticsCard
          title="PDF Reports"
          value={formatNumber(stats.total_reports)}
          icon={FileText}
          color="#fb923c"
        />

      </div>

      {data && (
        <>

          <div className="analytics-chart-grid">

            <section className="panel">

              <div className="panel-heading">
                <Activity size={23} />
                <h3>Learning Activity</h3>
              </div>

              <p className="muted">
                Last 7 days — based on the latest
                50 recorded activities
              </p>

              <div className="analytics-chart">

                <ResponsiveContainer
                  width="100%"
                  height={280}
                >

                  <AreaChart data={dailyActivity}>

                    <defs>

                      <linearGradient
                        id="activityGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >

                        <stop
                          offset="5%"
                          stopColor="#8b5cf6"
                          stopOpacity={0.6}
                        />

                        <stop
                          offset="95%"
                          stopColor="#8b5cf6"
                          stopOpacity={0}
                        />

                      </linearGradient>

                    </defs>

                    <CartesianGrid
                      stroke="#272e40"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="day"
                      stroke="#94a3b8"
                      fontSize={12}
                    />

                    <YAxis
                      stroke="#94a3b8"
                      allowDecimals={false}
                      fontSize={12}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      labelStyle={{ color: "#f1f5f9" }}
                    />

                    <Area
                      type="monotone"
                      dataKey="activity"
                      name="Recorded Activities"
                      stroke="#a78bfa"
                      strokeWidth={3}
                      fill="url(#activityGradient)"
                      dot={{ r: 4 }}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              </div>

            </section>

            <section className="panel">

              <div className="panel-heading">
                <Target size={23} />
                <h3>Quiz Performance</h3>
              </div>

              {attempts > 0 ? (

                <div className="analytics-pie-wrapper">

                  <ResponsiveContainer
                    width="100%"
                    height={240}
                  >

                    <PieChart>

                      <Pie
                        data={quizData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={90}
                        paddingAngle={2}
                        stroke="none"
                      >

                        {quizData.map((item) => (
                          <Cell
                            key={item.name}
                            fill={item.color}
                          />
                        ))}

                      </Pie>

                      <Tooltip
                        contentStyle={tooltipStyle}
                        itemStyle={{
                          color: "#f1f5f9",
                        }}
                      />

                    </PieChart>

                  </ResponsiveContainer>

                  <div className="analytics-pie-center">

                    <h2>{accuracy}%</h2>

                    <span>Accuracy</span>

                  </div>

                </div>

              ) : (

                <div className="analytics-empty">
                  <Target size={45} />
                  <p>No quiz attempts yet.</p>
                </div>

              )}

              <div className="quiz-performance-row">

                <span>Correct Answers</span>

                <strong className="correct-text">
                  {correct}
                </strong>

              </div>

              <div className="quiz-performance-row">

                <span>Incorrect Answers</span>

                <strong className="incorrect-text">
                  {incorrect}
                </strong>

              </div>

              <div className="quiz-performance-row">

                <span>Total Attempts</span>

                <strong>{attempts}</strong>

              </div>

            </section>

            <section className="panel">

              <div className="panel-heading">
                <BarChart3 size={23} />
                <h3>Learning Overview</h3>
              </div>

              <p className="muted">
                Total usage across learning features
              </p>

              <ResponsiveContainer
                width="100%"
                height={290}
              >

                <BarChart data={overviewData}>

                  <CartesianGrid
                    stroke="#272e40"
                    strokeDasharray="4 4"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    fontSize={11}
                    interval={0}
                  />

                  <YAxis
                    stroke="#94a3b8"
                    allowDecimals={false}
                    fontSize={12}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{
                      fill: "#ffffff08",
                    }}
                  />

                  <Bar
                    dataKey="total"
                    name="Total"
                    radius={[7, 7, 0, 0]}
                  >

                    {overviewData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={
                          chartColors[
                            index % chartColors.length
                          ]
                        }
                      />
                    ))}

                  </Bar>

                </BarChart>

              </ResponsiveContainer>

            </section>

            <section className="panel">

              <div className="panel-heading">
                <Trophy size={23} />
                <h3>Daily Quiz Results</h3>
              </div>

              <p className="muted">
                Correct and incorrect answers
                over the last 7 days
              </p>

              <ResponsiveContainer
                width="100%"
                height={290}
              >

                <BarChart data={dailyQuiz}>

                  <CartesianGrid
                    stroke="#272e40"
                    strokeDasharray="4 4"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    stroke="#94a3b8"
                    fontSize={12}
                  />

                  <YAxis
                    stroke="#94a3b8"
                    allowDecimals={false}
                    fontSize={12}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{
                      fill: "#ffffff08",
                    }}
                  />

                  <Bar
                    dataKey="correct"
                    name="Correct"
                    fill="#34d399"
                    radius={[5, 5, 0, 0]}
                  />

                  <Bar
                    dataKey="incorrect"
                    name="Incorrect"
                    fill="#f87171"
                    radius={[5, 5, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

              <div className="analytics-legend">

                <span>
                  <i style={{ background: "#34d399" }} />
                  Correct
                </span>

                <span>
                  <i style={{ background: "#f87171" }} />
                  Incorrect
                </span>

              </div>

            </section>

          </div>

          <div className="analytics-chart-grid">

            <section className="panel">

              <div className="panel-heading">
                <Clock size={23} />
                <h3>Recent Learning Activities</h3>
              </div>

              <div className="analytics-history">

                {activities.length === 0 && (
                  <p className="muted">
                    No learning activities recorded yet.
                  </p>
                )}

                {activities.slice(0, 15).map((item) => (
                  <div
                    className="activity-item"
                    key={item.id}
                  >

                    <div className="activity-icon">
                      <Activity size={18} />
                    </div>

                    <div>

                      <strong>
                        {item.activity_type}
                      </strong>

                      <p>{item.description}</p>

                      <small>
                        {item.created_at?.replace("T", " ")}
                      </small>

                    </div>

                  </div>
                ))}

              </div>

            </section>

            <section className="panel">

              <div className="panel-heading">
                <Calculator size={23} />
                <h3>Recent Mathematics History</h3>
              </div>

              <div className="analytics-history">

                {mathHistory.length === 0 && (
                  <p className="muted">
                    No mathematics questions solved yet.
                  </p>
                )}

                {mathHistory.slice(0, 15).map((item) => (
                  <div
                    className="activity-item"
                    key={item.id}
                  >

                    <div className="activity-icon">
                      <CheckCircle2 size={18} />
                    </div>

                    <div>

                      <strong>{item.question}</strong>

                      <p className="math-history-answer">
                        Answer: {item.answer}
                      </p>

                      <small>
                        {item.created_at?.replace("T", " ")}
                      </small>

                    </div>

                  </div>
                ))}

              </div>

            </section>

          </div>

        </>
      )}

    </div>
  );
}
