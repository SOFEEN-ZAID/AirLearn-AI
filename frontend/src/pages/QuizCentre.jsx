
import { useEffect, useState } from "react";

import {
  GraduationCap,
  Trophy,
  Target,
  CheckCircle2,
  XCircle,
  ArrowRight,
  History,
  LoaderCircle,
  Calculator,
} from "lucide-react";

import {
  getQuizQuestion,
  submitQuizAnswer,
  getQuizHistory,
  getDashboard,
} from "../services/api";

export default function QuizCentre() {
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try {
      const response = await getQuizHistory();

      setHistory(
        Array.isArray(response.data)
          ? response.data
          : response.data.history ?? []
      );
    } catch {
      setError("Unable to load quiz history.");
    }
  };

  const loadStatistics = async () => {
    try {
      const response = await getDashboard();
      setStatistics(response.data.statistics ?? {});
    } catch {
      setError("Unable to load quiz statistics.");
    }
  };

  const nextQuestion = async () => {
    setLoading(true);
    setError("");
    setAnswer("");
    setResult(null);
    setQuestion(null);

    try {
      const response = await getQuizQuestion();
      setQuestion(response.data);
    } catch {
      setError("Unable to generate a question.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    nextQuestion();
    loadHistory();
    loadStatistics();
  }, []);

  const checkAnswer = async (event) => {
    event.preventDefault();

    if (
      !question ||
      !answer.trim() ||
      result ||
      loading
    ) {
      return;
    }

    const numericAnswer = Number(answer);

    if (
      !Number.isInteger(numericAnswer) ||
      numericAnswer < -10000 ||
      numericAnswer > 10000
    ) {
      setError("Please enter a valid whole number.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await submitQuizAnswer(
        question,
        numericAnswer
      );

      setResult(response.data);

      if (response.data.statistics) {
        setStatistics(response.data.statistics);
      } else {
        await loadStatistics();
      }

      await loadHistory();

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to check your answer."
      );
    } finally {
      setLoading(false);
    }
  };

  const attempts = statistics.total_quizzes ?? 0;
  const correct = statistics.correct_answers ?? 0;
  const accuracy = statistics.quiz_accuracy ?? 0;

  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>Interactive Quiz Centre</h1>
          <p>Practice mathematics and track your progress</p>
        </div>

        <GraduationCap size={36} color="#a78bfa" />
      </div>

      <div className="quiz-stats-grid">

        <div className="panel quiz-stat-card">
          <Calculator size={28} color="#a78bfa" />
          <p>Total Attempts</p>
          <h2>{attempts}</h2>
        </div>

        <div className="panel quiz-stat-card">
          <Trophy size={28} color="#fbbf24" />
          <p>Correct Answers</p>
          <h2>{correct}</h2>
        </div>

        <div className="panel quiz-stat-card">
          <XCircle size={28} color="#f87171" />
          <p>Incorrect Answers</p>
          <h2>{attempts - correct}</h2>
        </div>

        <div className="panel quiz-stat-card">
          <Target size={28} color="#34d399" />
          <p>Accuracy</p>
          <h2>{attempts ? `${accuracy}%` : "—"}</h2>
        </div>

      </div>

      <div className="workspace-grid">

        <section className="panel">

          <div className="panel-heading">
            <GraduationCap size={23} />
            <h3>Mathematics Challenge</h3>
          </div>

          <p className="muted">
            Solve the question and submit your answer.
          </p>

          {question && (
            <div className="quiz-question-box">

              <span>YOUR QUESTION</span>

              <h1>
                {question.first}
                {" "}
                {question.operator === "*"
                  ? "×"
                  : question.operator}
                {" "}
                {question.second}
                {" = ?"}
              </h1>

            </div>
          )}

          {!question && loading && (
            <div className="loading-panel">
              <LoaderCircle
                className="spinner"
                size={35}
                color="#a78bfa"
              />
              <p>Preparing your question...</p>
            </div>
          )}

          {question && (
            <form onSubmit={checkAnswer}>

              <label className="field-label">
                Your Answer
              </label>

              <input
                className="workspace-input quiz-answer-input"
                type="number"
                step="1"
                min="-10000"
                max="10000"
                placeholder="Enter your answer"
                value={answer}
                disabled={loading || Boolean(result)}
                onChange={(e) => setAnswer(e.target.value)}
              />

              <div className="button-group">

                <button
                  type="submit"
                  className="primary-button"
                  disabled={
                    loading ||
                    Boolean(result) ||
                    !answer.trim()
                  }
                >
                  {loading ? (
                    <LoaderCircle
                      size={18}
                      className="spinner"
                    />
                  ) : (
                    <CheckCircle2 size={18} />
                  )}

                  Check Answer
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  disabled={loading}
                  onClick={nextQuestion}
                >
                  <ArrowRight size={18} />
                  Next Question
                </button>

              </div>

            </form>
          )}

          {!question && !loading && (
            <button
              className="primary-button"
              onClick={nextQuestion}
            >
              Try Again
            </button>
          )}

          {result && (
            <div
              className={`quiz-feedback ${
                result.is_correct
                  ? "correct-feedback"
                  : "incorrect-feedback"
              }`}
            >

              {result.is_correct ? (
                <CheckCircle2 size={42} />
              ) : (
                <XCircle size={42} />
              )}

              <h2>
                {result.is_correct
                  ? "Excellent! Correct Answer"
                  : "Not quite. Keep practicing!"}
              </h2>

              <p>Your answer: {result.user_answer}</p>

              <h3>
                Correct answer: {result.correct_answer}
              </h3>

            </div>
          )}

          {error && (
            <div className="error-box workspace-error">
              {error}
            </div>
          )}

        </section>

        <section className="panel">

          <div className="panel-heading">
            <Target size={23} />
            <h3>Your Performance</h3>
          </div>

          <div
            className="accuracy-ring quiz-ring"
            style={{
              background: `conic-gradient(
                #8b5cf6 ${accuracy}%,
                #252b3c 0
              )`,
            }}
          >
            <div className="accuracy-inner quiz-ring-inner">
              <h2>{attempts ? `${accuracy}%` : "—"}</h2>
              <span>Quiz Accuracy</span>
            </div>
          </div>

          <div className="quiz-performance-row">
            <span>Correct Answers</span>
            <strong className="correct-text">
              {correct}
            </strong>
          </div>

          <div className="quiz-performance-row">
            <span>Incorrect Answers</span>
            <strong className="incorrect-text">
              {attempts - correct}
            </strong>
          </div>

          <div className="quiz-performance-row">
            <span>Total Attempts</span>
            <strong>{attempts}</strong>
          </div>

          <p className="muted">
            Your results are automatically saved
            to the AirLearn AI database.
          </p>

        </section>

      </div>

      <section className="panel learning-result">

        <div className="panel-heading">
          <History size={23} />
          <h3>Quiz History</h3>
        </div>

        {history.length === 0 ? (
          <p className="muted">
            Complete your first quiz to see your history.
          </p>
        ) : (
          <div className="quiz-table-wrapper">

            <table className="quiz-table">

              <thead>
                <tr>
                  <th>Question</th>
                  <th>Your Answer</th>
                  <th>Correct Answer</th>
                  <th>Result</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>

                {history.slice(0, 30).map((item) => (
                  <tr key={item.id}>

                    <td>{item.question}</td>

                    <td>{item.user_answer}</td>

                    <td>{item.correct_answer}</td>

                    <td>
                      <span
                        className={
                          item.is_correct
                            ? "quiz-status correct-text"
                            : "quiz-status incorrect-text"
                        }
                      >
                        {item.is_correct ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <XCircle size={16} />
                        )}

                        {item.is_correct
                          ? "Correct"
                          : "Incorrect"}
                      </span>
                    </td>

                    <td>
                      {item.created_at?.replace("T", " ")}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
}
