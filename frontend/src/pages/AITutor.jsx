
import { useState } from "react";
import {
  Bot,
  Sparkles,
  Send,
  LoaderCircle,
  Volume2,
  Square,
} from "lucide-react";

import { explainMath } from "../services/api";

export default function AITutor() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const speechSupported =
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;

  const examples = [
    "3x-9=12",
    "2x+4=10",
    "25*12",
    "2(x+3)=14",
    "1/2+1/3",
  ];

  const askTutor = async (event) => {
    event.preventDefault();

    if (!question.trim() || loading) return;

    if (speechSupported) {
      window.speechSynthesis.cancel();
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await explainMath(question);
      setResult(response.data);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "AI Tutor is unavailable. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const speakExplanation = () => {
    if (!result || !speechSupported) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(
      `The answer is ${result.answer}. ${result.explanation}`
    );

    speech.lang = "en-IN";
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);
  };

  const stopSpeaking = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>AI Tutor</h1>
          <p>Your intelligent mathematics learning assistant</p>
        </div>

        <Bot size={35} color="#a78bfa" />
      </div>

      <section className="hero">

        <div>
          <span className="hero-label">
            <Sparkles size={16} />
            LOCAL AI TUTOR
          </span>

          <h2>Understand, don't just memorize.</h2>

          <p>
            Ask a mathematics question and receive
            calculation steps and an AI explanation.
          </p>
        </div>

        <Bot size={115} className="hero-icon" />

      </section>

      <section className="panel">

        <div className="panel-heading">
          <Bot size={23} />
          <h3>Ask Your AI Tutor</h3>
        </div>

        <form onSubmit={askTutor}>

          <label className="field-label">
            Enter a mathematics question
          </label>

          <input
            className="workspace-input math-input"
            placeholder="Example: 3x-9=12"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={100}
            disabled={loading}
          />

          <div className="button-group">

            <button
              type="submit"
              className="primary-button"
              disabled={loading || !question.trim()}
            >
              {loading ? (
                <LoaderCircle className="spinner" size={18} />
              ) : (
                <Send size={18} />
              )}

              {loading
                ? "AI is generating..."
                : "Ask AI Tutor"}
            </button>

          </div>

        </form>

        <p className="muted">Suggested questions</p>

        <div className="example-grid">

          {examples.map((example) => (
            <button
              key={example}
              className="example-button"
              disabled={loading}
              onClick={() => setQuestion(example)}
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

        {loading && (
          <div className="loading-panel">
            <LoaderCircle
              className="spinner"
              size={35}
              color="#a78bfa"
            />

            <h3>Preparing your explanation</h3>

            <p className="muted">
              The local AI model may take a moment.
            </p>
          </div>
        )}

        {result && (
          <div className="solution-area">

            <div className="answer-box">

              <Sparkles size={25} />

              <div>
                <p>Calculated Answer</p>
                <h2>{result.answer}</h2>
              </div>

            </div>

            <p className="muted">
              Mode: {result.mode ?? "Mathematics Solver"}
            </p>

            <h3>Calculation Steps</h3>

            {(result.steps ?? []).map((step, index) => (
              <div className="solution-step" key={index}>
                <span>{index + 1}</span>
                <p>{step}</p>
              </div>
            ))}

            <div className="explanation-box">

              <div className="panel-heading">
                <Bot size={22} />
                <h3>AI Explanation</h3>
              </div>

              <p>{result.explanation}</p>

            </div>

            <div className="button-group">

              <button
                className="primary-button"
                onClick={speakExplanation}
                disabled={!speechSupported}
              >
                <Volume2 size={18} />
                Read Explanation
              </button>

              <button
                className="secondary-button"
                onClick={stopSpeaking}
                disabled={!speechSupported}
              >
                <Square size={16} />
                Stop Speaking
              </button>

            </div>

            <p className="muted">
              Review AI explanations for accuracy.
              Use the calculated steps to verify the answer.
            </p>

          </div>
        )}

      </section>

    </div>
  );
}
