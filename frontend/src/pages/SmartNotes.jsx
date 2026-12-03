
import { useEffect, useRef, useState } from "react";

import {
  NotebookPen,
  Save,
  Plus,
  Trash2,
  Mic,
  MicOff,
  Volume2,
  Square,
  Search,
  BookOpen,
  LoaderCircle,
} from "lucide-react";

import {
  getLessons,
  createLesson,
  updateLesson,
  deleteLesson,
} from "../services/api";

export default function SmartNotes() {
  const [lessons, setLessons] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const filteredLessons = lessons.filter((lesson) =>
    lesson.title.toLowerCase().includes(search.toLowerCase())
  );

  const loadLessons = async () => {
    try {
      const response = await getLessons();

      const records = Array.isArray(response.data)
        ? response.data
        : response.data.lessons ?? [];

      setLessons(records);
    } catch {
      setError("Unable to load saved lessons.");
    }
  };

  useEffect(() => {
    loadLessons();

    return () => {
      recognitionRef.current?.abort();

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const newLesson = () => {
    recognitionRef.current?.abort();

    setSelectedId(null);
    setTitle("");
    setContent("");
    setMessage("");
    setError("");
  };

  const selectLesson = (lesson) => {
    recognitionRef.current?.abort();

    setSelectedId(lesson.id);
    setTitle(lesson.title);
    setContent(lesson.content ?? "");
    setMessage("");
    setError("");
  };

  const saveLesson = async () => {
    if (!title.trim() || !content.trim()) {
      setError("Please enter a lesson title and notes.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      let response;

      if (selectedId !== null) {
        response = await updateLesson(
          selectedId,
          title,
          content
        );
      } else {
        response = await createLesson(title, content);

        const id =
          response.data.id ??
          response.data.lesson_id ??
          response.data.lesson?.id;

        if (id !== undefined) {
          setSelectedId(id);
        }
      }

      setMessage("Lesson saved successfully.");
      await loadLessons();

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to save lesson."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeLesson = async () => {
    if (selectedId === null) return;

    const confirmed = window.confirm(
      "Delete this lesson? Associated learning materials may also be removed."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      await deleteLesson(selectedId);

      newLesson();
      setMessage("Lesson deleted successfully.");

      await loadLessons();

    } catch {
      setError("Unable to delete this lesson.");
    } finally {
      setLoading(false);
    }
  };

  const startRecording = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech recognition is unavailable. Try Google Chrome or Microsoft Edge."
      );
      return;
    }

    const consent = window.confirm(
      "Browser speech recognition may send microphone audio to an online speech service. Continue?"
    );

    if (!consent) return;

    setError("");

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setRecording(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        if (event.results[i].isFinal) {
          transcript +=
            event.results[i][0].transcript + " ";
        }
      }

      if (transcript.trim()) {
        setContent((previous) =>
          `${previous} ${transcript}`.trim()
        );
      }
    };

    recognition.onerror = (event) => {
      setRecording(false);
      setError(`Microphone error: ${event.error}`);
    };

    recognition.onend = () => {
      setRecording(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setError("Unable to start microphone.");
    }
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
  };

  const readNotes = () => {
    if (!content.trim()) return;

    if (!("speechSynthesis" in window)) {
      setError("Text-to-speech is unavailable.");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(content);

    speech.lang = "en-IN";
    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>Smart Notes</h1>
          <p>Capture, organize and manage your lessons</p>
        </div>

        <NotebookPen size={35} color="#a78bfa" />
      </div>

      <div className="notes-layout">

        <section className="panel">

          <div className="panel-heading">
            <BookOpen size={22} />
            <h3>Saved Lessons</h3>
          </div>

          <button
            className="primary-button full-button"
            onClick={newLesson}
            disabled={loading || recording}
          >
            <Plus size={18} />
            New Lesson
          </button>

          <div className="notes-search">
            <Search size={18} />

            <input
              placeholder="Search lessons..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="lesson-list">

            {filteredLessons.map((lesson) => (
              <button
                key={lesson.id}
                disabled={loading || recording}
                className={`lesson-card ${
                  selectedId === lesson.id ? "selected" : ""
                }`}
                onClick={() => selectLesson(lesson)}
              >
                <NotebookPen size={20} />

                <div>
                  <strong>{lesson.title}</strong>
                  <p>{lesson.word_count ?? 0} words</p>
                  <small>
                    {lesson.created_at?.replace("T", " ")}
                  </small>
                </div>
              </button>
            ))}

            {filteredLessons.length === 0 && (
              <p className="muted">
                No lessons found.
              </p>
            )}

          </div>

        </section>

        <section className="panel">

          <div className="panel-heading">
            <NotebookPen size={22} />

            <h3>
              {selectedId !== null
                ? "Edit Lesson"
                : "Create New Lesson"}
            </h3>
          </div>

          <label className="field-label">
            Lesson Title
          </label>

          <input
            className="workspace-input"
            placeholder="Example: Introduction to AI"
            value={title}
            maxLength={150}
            disabled={loading}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label className="field-label">
            Lesson Notes
          </label>

          <textarea
            className="workspace-input notes-editor"
            placeholder="Type your notes or use voice dictation..."
            value={content}
            disabled={loading}
            onChange={(e) => setContent(e.target.value)}
          />

          <div className="notes-statistics">
            <span>{wordCount} words</span>
            <span>{content.length} characters</span>
            <span>
              {Math.max(1, Math.ceil(wordCount / 200))}
              {" min read"}
            </span>
          </div>

          {recording && (
            <div className="recording-indicator">
              <span className="recording-dot" />
              Listening to your voice...
            </div>
          )}

          <div className="button-group">

            <button
              className="primary-button"
              onClick={saveLesson}
              disabled={loading || recording}
            >
              {loading ? (
                <LoaderCircle
                  size={18}
                  className="spinner"
                />
              ) : (
                <Save size={18} />
              )}

              Save Lesson
            </button>

            <button
              className="secondary-button"
              disabled={loading}
              onClick={
                recording
                  ? stopRecording
                  : startRecording
              }
            >
              {recording ? (
                <MicOff size={18} />
              ) : (
                <Mic size={18} />
              )}

              {recording
                ? "Stop Recording"
                : "Voice Dictation"}
            </button>

            <button
              className="secondary-button"
              onClick={readNotes}
              disabled={!content.trim() || recording}
            >
              <Volume2 size={18} />
              Read Notes
            </button>

            <button
              className="secondary-button"
              onClick={stopSpeaking}
            >
              <Square size={16} />
              Stop Speaking
            </button>

            {selectedId !== null && (
              <button
                className="danger-button"
                disabled={loading || recording}
                onClick={removeLesson}
              >
                <Trash2 size={18} />
                Delete Lesson
              </button>
            )}

          </div>

          {message && (
            <div className="success-message">
              {message}
            </div>
          )}

          {error && (
            <div className="error-box workspace-error">
              {error}
            </div>
          )}

        </section>

      </div>

    </div>
  );
}
