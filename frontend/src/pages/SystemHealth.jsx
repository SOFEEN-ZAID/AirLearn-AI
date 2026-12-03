
import { useEffect, useRef, useState } from "react";

import {
  Activity,
  Server,
  Database,
  BrainCircuit,
  Cpu,
  Globe,
  Mic,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";

import { getSystemHealth } from "../services/api";

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastChecked, setLastChecked] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const activeRef = useRef(true);
  const busyRef = useRef(false);

  const refreshHealth = async () => {
    if (busyRef.current) return;

    busyRef.current = true;
    setLoading(true);

    try {
      const response = await getSystemHealth();

      if (!activeRef.current) return;

      setHealth(response.data);
      setError("");

    } catch {
      if (!activeRef.current) return;

      setHealth(null);

      setError(
        "Unable to connect to the backend. " +
        "Make sure FastAPI is running on port 8000."
      );

    } finally {
      busyRef.current = false;

      if (activeRef.current) {
        setLoading(false);

        setLastChecked(
          new Date().toLocaleTimeString()
        );
      }
    }
  };

  useEffect(() => {
    activeRef.current = true;

    refreshHealth();

    return () => {
      activeRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;

    const timer = setInterval(
      refreshHealth,
      10000
    );

    return () => clearInterval(timer);
  }, [autoRefresh]);

  const speechSupported = Boolean(
    window.SpeechRecognition ||
    window.webkitSpeechRecognition
  );

  const services =
    health && health.services
      ? health.services
      : {};

  const serviceCards = [
    {
      icon: Server,
      name: "FastAPI Backend",
      data: services.backend,
    },
    {
      icon: Database,
      name: "SQLite Database",
      data: services.database,
    },
    {
      icon: BrainCircuit,
      name: "Ollama AI",
      data: services.ollama,
    },
    {
      icon: Cpu,
      name: "Qwen 2.5 Model",
      data: services.model,
    },
    {
      icon: Globe,
      name: "React Frontend",
      data: {
        status: "online",
        message: "Website is running",
      },
    },
    {
      icon: Mic,
      name: "Speech Recognition",
      data: {
        status: speechSupported
          ? "online"
          : "offline",

        message: speechSupported
          ? "Browser speech API supported"
          : "Browser speech API unsupported",
      },
    },
  ];

  const percentage =
    health ? health.health_percentage : null;

  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>System Health</h1>
          <p>
            Monitor AirLearn AI services and diagnostics.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={refreshHealth}
          disabled={loading}
        >
          <RefreshCw
            size={18}
            className={
              loading ? "health-spinning" : ""
            }
          />

          {loading ? "Checking..." : "Refresh"}
        </button>
      </div>

      <div className="hero">
        <div>
          <span className="hero-label">
            SYSTEM DIAGNOSTICS
          </span>

          <h2>AirLearn AI Health Monitor</h2>

          <p>
            Monitor backend connectivity, database
            availability and local AI services.
          </p>
        </div>

        <Activity
          size={100}
          className="hero-icon"
        />
      </div>

      {error && (
        <div className="error-box">
          {error}
        </div>
      )}

      <section className="panel health-overview">

        <div className="panel-heading">
          <ShieldCheck size={24} />
          <h3>Backend Service Health</h3>
        </div>

        <div className="health-overview-content">

          <div>
            <h2>
              {percentage === null
                ? "Unknown"
                : percentage + "%"}
            </h2>

            <p>
              {percentage === null
                ? "Waiting for backend diagnostics"
                : percentage === 100
                  ? "All backend checks passed"
                  : "Some services need attention"}
            </p>
          </div>

          <Activity size={50} />

        </div>

        <div className="health-progress-track">

          <div
            className="health-progress-fill"
            style={{
              width: (percentage || 0) + "%",
              background:
                percentage === 100
                  ? "#34d399"
                  : "#fbbf24",
            }}
          />

        </div>

        <div className="health-summary">

          <span>
            {health
              ? health.online_services +
                " / " +
                health.total_services +
                " backend checks passed"
              : "No diagnostic data"}
          </span>

          <span>
            {health
              ? health.response_time_ms +
                " ms check duration"
              : "--"}
          </span>

        </div>

      </section>

      <div className="health-service-grid">

        {serviceCards.map((service) => {
          const Icon = service.icon;

          const status = service.data
            ? service.data.status
            : service.name === "FastAPI Backend" &&
              error
              ? "offline"
              : "unknown";

          return (
            <div
              className="panel health-service-card"
              key={service.name}
            >

              <div className="health-service-top">

                <div className="health-service-icon">
                  <Icon size={25} />
                </div>

                <span
                  className={
                    "health-status " + status
                  }
                >
                  {status === "online"
                    ? <CheckCircle2 size={14} />
                    : status === "offline"
                      ? <XCircle size={14} />
                      : <Clock size={14} />}

                  {status}
                </span>

              </div>

              <h3>{service.name}</h3>

              <p>
                {service.data
                  ? service.data.message
                  : "Service status unavailable"}
              </p>

            </div>
          );
        })}

      </div>

      <section className="panel health-settings">

        <div className="panel-heading">
          <RefreshCw size={22} />
          <h3>Monitoring Settings</h3>
        </div>

        <label className="voice-toggle">

          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) =>
              setAutoRefresh(e.target.checked)
            }
          />

          Automatically refresh every 10 seconds

        </label>

        <p className="muted">
          Last checked: {lastChecked || "Not checked"}
        </p>

      </section>

      <section className="panel health-settings">

        <div className="panel-heading">
          <ShieldCheck size={22} />
          <h3>Diagnostic Information</h3>
        </div>

        <p className="muted">
          These checks verify service connectivity,
          database access and model installation.
          They do not guarantee AI answer accuracy,
          microphone permission or successful model
          inference.
        </p>

      </section>

    </div>
  );
}
