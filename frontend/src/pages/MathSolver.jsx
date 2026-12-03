
import { useEffect, useState } from "react";
import {
  Calculator,
  History,
  CheckCircle2,
  LoaderCircle,
  Trash2,
} from "lucide-react";

import {
  solveMath,
  getMathHistory,
} from "../services/api";

export default function MathSolver() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const examples = [
    "25+15",
    "12*8",
    "144/12",
    "3x-9=12",
    "2(x+3)=14",
    "1/2+1/4",
  ];

  const loadHistory = async () => {
    try {
      const response = await getMathHistory();
      setHistory(response.data);
    } catch {
      setError("Unable to load mathematics history.");
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSolve = async (event) => {
    event.preventDefault();

    if (!expression.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await solveMath(expression);

      setResult(response.data);
      await loadHistory();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to solve this expression."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearInput = () => {
    setExpression("");
    setResult(null);
    setError("");
  };

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>AI Mathematics Solver</h1>
          <p>Solve equations with step-by-step explanations</p>
        </div>

        <Calculator size={32} color="#a78bfa" />
      </div>

      <div className="workspace-grid">

        <section className="panel">

          <div className="panel-heading">
            <Calculator size={22} />
            <h3>Enter Your Question</h3>
          </div>

          <form onSubmit={handleSolve}>

            <label className="field-label">
              Mathematical expression
            </label>

            <input
              className="workspace-input math-input"
              value={expression}
              onChange={(e) =>
                setExpression(e.target.value)
              }
              placeholder="Example: 3x-9=12"
              maxLength={100}
              disabled={loading}
            />

            <div className="button-group">

              <button
                className="primary-button"
                type="submit"
                disabled={loading || !expression.trim()}
              >
                {loading ? (
                  <LoaderCircle className="spinner" size={18} />
                ) : (
                  <Calculator size={18} />
                )}

                {loading ? "Solving..." : "Solve Question"}
              </button>

              <button
                className="secondary-button"
                type="button"
                onClick={clearInput}
                disabled={loading}
              >
                <Trash2 size={17} />
                Clear
              </button>

            </div>

          </form>

          <p className="muted">Try an example</p>

          <div className="example-grid">
            {examples.map((example) => (
              <button
                className="example-button"
                key={example}
                disabled={loading}
                onClick={() => setExpression(example)}
              >
                {example}
              </button>
            ))}
          </div>

          {error && (
            <div className="error-box workspace-error">
              {error}
            </div>
          )}

          {result && (
            <div className="solution-area">

              <div className="answer-box">
                <CheckCircle2 size={24} />

                <div>
                  <p>Final Answer</p>
                  <h2>{result.answer}</h2>
                </div>
              </div>

              <h3>Step-by-step solution</h3>

              {(result.steps ?? []).map((step, index) => (
                <div className="solution-step" key={index}>
                  <span>{index + 1}</span>
                  <p>{step}</p>
                </div>
              ))}

            </div>
          )}

        </section>

        <section className="panel">

          <div className="panel-heading">
            <History size={22} />
            <h3>Mathematics History</h3>
          </div>

          {history.length === 0 && (
            <p className="muted">No saved questions yet.</p>
          )}

          <div className="history-list">

            {history.slice(0, 20).map((item) => (
              <div className="history-card" key={item.id}>

                <strong>{item.question}</strong>

                <h3>{item.answer}</h3>

                <small>
                  {item.created_at?.replace("T", " ")}
                </small>

                <button
                  className="example-button"
                  disabled={loading}
                  onClick={() => setExpression(item.question)}
                >
                  Use Again
                </button>

              </div>
            ))}

          </div>

        </section>

      </div>
    </div>
  );
}
