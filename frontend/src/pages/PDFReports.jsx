
import { useEffect, useState } from "react";

import {
  FileText,
  FilePlus,
  Download,
  Search,
  Sparkles,
  BookOpen,
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  Clock,
  FolderOpen,
} from "lucide-react";

import {
  getLessons,
  getMaterials,
  generateReport,
  getReports,
  getDownloadUrl,
} from "../services/api";

const sections = [
  { id: "summary", name: "AI Summary" },
  { id: "key_points", name: "Key Points" },
  { id: "flashcards", name: "Flashcards" },
  { id: "questions", name: "Study Questions" },
  { id: "quiz", name: "AI Quiz" },
];

export default function PDFReports() {
  const [lessons, setLessons] = useState([]);
  const [lessonId, setLessonId] = useState("");
  const [materials, setMaterials] = useState([]);
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [materialsError, setMaterialsError] = useState("");
  const [generatedId, setGeneratedId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedLesson = lessons.find(
    (lesson) => String(lesson.id) === String(lessonId)
  );

  const filteredReports = reports.filter((report) =>
    String(report.title ?? "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const loadReports = async () => {
    const response = await getReports();

    setReports(
      Array.isArray(response.data)
        ? response.data
        : response.data.reports ?? []
    );
  };

  const loadData = async () => {
    setRefreshing(true);
    setError("");

    try {
      const response = await getLessons();

      const records = Array.isArray(response.data)
        ? response.data
        : response.data.lessons ?? [];

      setLessons(records);

      setLessonId((previous) => {
        const exists = records.some(
          (lesson) => String(lesson.id) === previous
        );

        return exists
          ? previous
          : String(records[0]?.id ?? "");
      });

      await loadReports();

    } catch {
      setError(
        "Unable to load reports. Check your FastAPI server."
      );
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    let active = true;

    setMaterials([]);
    setMaterialsError("");
    setGeneratedId(null);
    setChecking(Boolean(lessonId));

    if (!lessonId) return;

    async function loadMaterials() {
      try {
        const response = await getMaterials(lessonId);

        if (!active) return;

        setMaterials(
          Array.isArray(response.data)
            ? response.data
            : response.data.materials ?? []
        );

      } catch {
        if (active) {
          setMaterialsError(
            "Unable to check available AI materials."
          );
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    loadMaterials();

    return () => {
      active = false;
    };

  }, [lessonId]);

  const availableTypes = new Set(
    materials
      .filter((item) => String(item.content ?? "").trim())
      .map((item) => item.material_type)
  );

  const handleGenerate = async () => {
    if (!lessonId || loading || checking) return;

    setLoading(true);
    setError("");
    setMessage("");
    setGeneratedId(null);

    try {
      const response = await generateReport(
        Number(lessonId)
      );

      const data = response.data;

      if (data.success === false) {
        throw new Error(
          data.error || "Report generation failed."
        );
      }

      const reportId = data.report_id ?? data.id;

      if (!reportId) {
        throw new Error(
          "The API did not return a report ID."
        );
      }

      setGeneratedId(reportId);

      setMessage(
        "Your PDF report has been generated successfully."
      );

      try {
        await loadReports();
      } catch {
        setError(
          "PDF created, but report history could not refresh."
        );
      }

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : err.message || "Unable to generate PDF."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>PDF Reports</h1>
          <p>Generate and manage your learning documents</p>
        </div>

        <button
          className="secondary-button"
          onClick={loadData}
          disabled={refreshing || loading}
        >
          <RefreshCw
            size={18}
            className={refreshing ? "spinner" : ""}
          />
          Refresh
        </button>
      </div>

      <section className="hero">

        <div>
          <span className="hero-label">
            <Sparkles size={16} />
            INTELLIGENT DOCUMENT GENERATION
          </span>

          <h2>Your knowledge, beautifully documented.</h2>

          <p>
            Convert your lessons, AI summaries,
            flashcards and revision materials into
            professional PDF reports.
          </p>
        </div>

        <FileText size={125} className="hero-icon" />

      </section>

      <div className="report-stats-grid">

        <div className="panel report-stat">
          <FileText size={28} color="#a78bfa" />
          <div>
            <p>Total PDF Reports</p>
            <h2>{reports.length}</h2>
          </div>
        </div>

        <div className="panel report-stat">
          <BookOpen size={28} color="#38bdf8" />
          <div>
            <p>Available Lessons</p>
            <h2>{lessons.length}</h2>
          </div>
        </div>

        <div className="panel report-stat">
          <FolderOpen size={28} color="#34d399" />
          <div>
            <p>Available AI Sections</p>
            <h2>
              {checking || materialsError
                ? "—"
                : availableTypes.size}
            </h2>
          </div>
        </div>

      </div>

      <div className="workspace-grid">

        <section className="panel">

          <div className="panel-heading">
            <FilePlus size={23} />
            <h3>Generate New Report</h3>
          </div>

          <label className="field-label">
            Select saved lesson
          </label>

          <select
            className="workspace-input"
            value={lessonId}
            disabled={loading || refreshing}
            onChange={(e) => {
              setLessonId(e.target.value);
              setMessage("");
              setError("");
            }}
          >
            <option value="">
              Select a lesson
            </option>

            {lessons.map((lesson) => (
              <option
                key={lesson.id}
                value={lesson.id}
              >
                {lesson.title}
              </option>
            ))}

          </select>

          {!lessons.length && (
            <p className="muted">
              Create and save a lesson in Smart Notes first.
            </p>
          )}

          {selectedLesson && (
            <div className="lesson-preview">

              <strong>{selectedLesson.title}</strong>

              <p>
                {selectedLesson.content ??
                  "Saved lesson content"}
              </p>

            </div>
          )}

          <label className="field-label">
            Report Contents
          </label>

          <div className="report-sections">

            <div className="report-section-row">

              <CheckCircle2
                size={19}
                color={lessonId ? "#34d399" : "#64748b"}
              />

              <span>Original Lesson Notes</span>

              <small>
                {lessonId ? "Included" : "Select lesson"}
              </small>

            </div>

            {sections.map((section) => {
              const available = availableTypes.has(
                section.id
              );

              return (
                <div
                  className="report-section-row"
                  key={section.id}
                >

                  <CheckCircle2
                    size={19}
                    color={
                      available ? "#34d399" : "#64748b"
                    }
                  />

                  <span>{section.name}</span>

                  <small
                    className={
                      available
                        ? "correct-text"
                        : "muted"
                    }
                  >
                    {checking
                      ? "Checking..."
                      : materialsError
                      ? "Unknown"
                      : available
                      ? "Included"
                      : "Not generated"}
                  </small>

                </div>
              );
            })}

          </div>

          {materialsError && (
            <p className="muted">
              {materialsError}
            </p>
          )}

          <p className="muted">
            Only previously generated AI materials
            will be included. Use AI Learning Studio
            to create any missing sections.
          </p>

          <div className="button-group">

            <button
              className="primary-button"
              onClick={handleGenerate}
              disabled={
                loading ||
                refreshing ||
                checking ||
                !lessonId
              }
            >
              {loading ? (
                <LoaderCircle
                  size={18}
                  className="spinner"
                />
              ) : (
                <FilePlus size={18} />
              )}

              {loading
                ? "Generating PDF..."
                : "Generate PDF Report"}

            </button>

          </div>

          {loading && (
            <div className="loading-panel">

              <LoaderCircle
                size={35}
                color="#a78bfa"
                className="spinner"
              />

              <p>Preparing your PDF document...</p>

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

          {generatedId && (
            <div className="button-group">

              <a
                className="primary-button"
                href={getDownloadUrl(generatedId)}
              >
                <Download size={18} />
                Download Generated PDF
              </a>

            </div>
          )}

        </section>

        <section className="panel">

          <div className="panel-heading">
            <FileText size={23} />
            <h3>Document Preview</h3>
          </div>

          <div className="pdf-preview">

            <div className="pdf-preview-header">
              AirLearn AI
            </div>

            <div className="pdf-preview-body">

              <span className="pdf-preview-label">
                INTELLIGENT LEARNING REPORT
              </span>

              <h2>
                {selectedLesson?.title ??
                  "Your Lesson Title"}
              </h2>

              <div className="pdf-preview-line" />

              <h4>Original Lesson Notes</h4>

              <p>
                {selectedLesson?.content?.slice(0, 180) ??
                  "Your saved lesson notes will appear here."}
              </p>

              {sections
                .filter((section) =>
                  availableTypes.has(section.id)
                )
                .map((section) => (
                  <div key={section.id}>

                    <h4>{section.name}</h4>

                    <div className="preview-text-line" />
                    <div className="preview-text-line short" />

                  </div>
                ))}

            </div>

            <div className="pdf-preview-footer">
              Generated by AirLearn AI
            </div>

          </div>

          <p className="muted">
            Illustrative document preview.
            The actual PDF is generated by the Python backend.
          </p>

        </section>

      </div>

      <section className="panel learning-result">

        <div className="panel-heading">
          <FolderOpen size={23} />
          <h3>Saved PDF Reports</h3>
        </div>

        <div className="notes-search">

          <Search size={19} />

          <input
            placeholder="Search PDF reports..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {filteredReports.length === 0 && (
          <p className="muted">
            {search
              ? "No matching reports found."
              : "No PDF reports generated yet."}
          </p>
        )}

        <div className="saved-report-list">

          {filteredReports.map((report) => (
            <div
              className="saved-report-card"
              key={report.id}
            >

              <div className="report-file-icon">
                <FileText size={30} />
              </div>

              <div className="report-information">

                <h3>{report.title}</h3>

                <p>
                  {String(
                    report.report_type ?? "Learning Report"
                  ).replaceAll("_", " ")}
                  {" • PDF Document"}
                </p>

                <small>
                  <Clock size={13} />

                  {report.created_at?.replace("T", " ")}
                </small>

              </div>

              <a
                className="secondary-button"
                href={getDownloadUrl(report.id)}
              >
                <Download size={18} />
                Download
              </a>

            </div>
          ))}

        </div>

      </section>

    </div>
  );
}
