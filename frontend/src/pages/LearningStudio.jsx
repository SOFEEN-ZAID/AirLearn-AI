
import { useEffect, useState } from "react";

import {
  Brain,
  Sparkles,
  FileText,
  ListChecks,
  Layers,
  BookOpen,
  GraduationCap,
  LoaderCircle,
  Volume2,
  Square,
  Copy,
  CheckCircle2,
} from "lucide-react";

import {
  getLessons,
  generateMaterial,
  getMaterials,
} from "../services/api";

const materialTypes = [
  {
    id: "summary",
    name: "AI Summary",
    description: "Generate a short lesson summary",
    icon: FileText,
  },
  {
    id: "key_points",
    name: "Key Points",
    description: "Extract important concepts",
    icon: ListChecks,
  },
  {
    id: "flashcards",
    name: "Flashcards",
    description: "Create revision flashcards",
    icon: Layers,
  },
  {
    id: "questions",
    name: "Study Questions",
    description: "Generate questions and answers",
    icon: BookOpen,
  },
  {
    id: "quiz",
    name: "AI Quiz",
    description: "Generate multiple-choice questions",
    icon: GraduationCap,
  },
];

export default function LearningStudio() {
  const [lessons, setLessons] = useState([]);
  const [lessonId, setLessonId] = useState("");
  const [materialType, setMaterialType] = useState("summary");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedLesson = lessons.find(
    (lesson) => String(lesson.id) === String(lessonId)
  );

  useEffect(() => {
    async function loadLessons() {
      try {
        const response = await getLessons();

        const records = Array.isArray(response.data)
          ? response.data
          : response.data.lessons ?? [];

        setLessons(records);

        if (records.length > 0) {
          setLessonId(String(records[0].id));
        }
      } catch {
        setError("Unable to load lessons.");
      }
    }

    loadLessons();

    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const loadHistory = async (id) => {
    if (!id) return;

    try {
      const response = await getMaterials(id);

      const records = Array.isArray(response.data)
        ? response.data
        : response.data.materials ?? [];

      setHistory(records);
    } catch {
      setHistory([]);
      setMessage("Unable to load material history.");
    }
  };

  useEffect(() => {
    setResult("");
    setHistory([]);
    loadHistory(lessonId);
  }, [lessonId]);

  const generate = async () => {
    if (!lessonId) {
      setError("Please select a saved lesson.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setResult("");

    try {
      const response = await generateMaterial(
        Number(lessonId),
        materialType
      );

      const data = response.data;

      if (data.success === false) {
        throw new Error(data.error || "Generation failed.");
      }

      const content =
        data.content ??
        data.result ??
        data.material?.content;

      if (typeof content !== "string" || !content.trim()) {
        throw new Error(
          "No learning material was returned by the API."
        );
      }

      setResult(content);
      setMessage("Learning material generated successfully.");

      await loadHistory(lessonId);

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : err.message || "Check your FastAPI and Ollama servers."
      );
    } finally {
      setLoading(false);
    }
  };

  const readMaterial = () => {
    if (!result) return;

    if (!("speechSynthesis" in window)) {
      setError("Text-to-speech is unavailable.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(result);

    speech.lang = "en-IN";
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  const copyMaterial = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setMessage("Copied to clipboard.");
    } catch {
      setError("Unable to copy the material.");
    }
  };

  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>AI Learning Studio</h1>
          <p>Transform your notes into intelligent study materials</p>
        </div>

        <Brain size={35} color="#a78bfa" />
      </div>

      <section className="hero">
        <div>
          <span className="hero-label">
            <Sparkles size={16} />
            AI-POWERED LEARNING
          </span>

          <h2>Turn your notes into knowledge.</h2>

          <p>
            Generate summaries, flashcards, quizzes and
            revision materials using your local AI model.
          </p>
        </div>

        <Brain size={125} className="hero-icon" />
      </section>

      <section className="panel">

        <div className="panel-heading">
          <BookOpen size={22} />
          <h3>Select Your Lesson</h3>
        </div>

        <label className="field-label">
          Saved lesson
        </label>

        <select
          className="workspace-input"
          value={lessonId}
          disabled={loading}
          onChange={(e) => {
            stopSpeaking();
            setLessonId(e.target.value);
            setError("");
            setMessage("");
          }}
        >
          <option value="">Select a lesson</option>

          {lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.title}
            </option>
          ))}
        </select>

        {lessons.length === 0 && (
          <p className="muted">
            Create a lesson in Smart Notes first.
          </p>
        )}

        {selectedLesson && (
          <div className="lesson-preview">
            <strong>{selectedLesson.title}</strong>

            <p>
              {selectedLesson.content ??
                "Lesson content is stored in the database."}
            </p>
          </div>
        )}

        <label className="field-label">
          Choose learning material
        </label>

        <div className="material-grid">

          {materialTypes.map((item) => (
            <button
              key={item.id}
              disabled={loading}
              className={`material-card ${
                materialType === item.id ? "selected" : ""
              }`}
              onClick={() => setMaterialType(item.id)}
            >
              <item.icon size={28} />

              <h3>{item.name}</h3>
              <p>{item.description}</p>

              {materialType === item.id && (
                <CheckCircle2
                  className="material-check"
                  size={19}
                />
              )}
            </button>
          ))}

        </div>

        <div className="button-group">
          <button
            className="primary-button"
            onClick={generate}
            disabled={loading || !lessonId}
          >
            {loading ? (
              <LoaderCircle
                size={18}
                className="spinner"
              />
            ) : (
              <Sparkles size={18} />
            )}

            {loading
              ? "Generating..."
              : "Generate Learning Material"}
          </button>
        </div>

        {loading && (
          <div className="loading-panel">
            <LoaderCircle
              size={40}
              className="spinner"
              color="#a78bfa"
            />

            <h3>AI is preparing your study material</h3>

            <p className="muted">
              Please wait. Your local Ollama model is
              processing the lesson.
            </p>
          </div>
        )}

        {error && (
          <div className="error-box workspace-error">
            {error}
          </div>
        )}

        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

      </section>

      {result && (
        <section className="panel learning-result">

          <div className="panel-heading">
            <Sparkles size={23} />
            <h3>Generated Learning Material</h3>
          </div>

          <div className="generated-content">
            {result}
          </div>

          <div className="button-group">

            <button
              className="primary-button"
              onClick={readMaterial}
            >
              <Volume2 size={18} />
              Read Aloud
            </button>

            <button
              className="secondary-button"
              onClick={stopSpeaking}
            >
              <Square size={16} />
              Stop Speaking
            </button>

            <button
              className="secondary-button"
              onClick={copyMaterial}
            >
              <Copy size={18} />
              Copy Material
            </button>

          </div>

          <p className="muted">
            AI-generated content may contain mistakes.
            Review it against your original lesson notes.
          </p>

        </section>
      )}

      <section className="panel learning-result">

        <div className="panel-heading">
          <Layers size={22} />
          <h3>Saved Learning Materials</h3>
        </div>

        {history.length === 0 && (
          <p className="muted">
            No saved materials for this lesson.
          </p>
        )}

        <div className="material-history">

          {history.map((item, index) => (
            <div
              className="history-card"
              key={item.id ?? index}
            >
              <strong>
                {String(item.material_type ?? "Material")
                  .replaceAll("_", " ")
                  .toUpperCase()}
              </strong>

              <p className="muted">
                {String(item.content ?? item.result ?? "")
                  .slice(0, 180)}
              </p>

              <small>
                {item.created_at?.replace("T", " ")}
              </small>

              <button
                className="example-button"
                disabled={loading}
                onClick={() => {
                  stopSpeaking();
                  setResult(item.content ?? item.result ?? "");
                }}
              >
                View Material
              </button>
            </div>
          ))}

        </div>

      </section>

    </div>
  );
}
