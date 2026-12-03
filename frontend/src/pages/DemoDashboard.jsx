
import { Link } from "react-router-dom";

import {
  Hand,
  PenTool,
  Mic,
  BrainCircuit,
  Calculator,
  Monitor,
  Globe,
  ShieldCheck,
  ArrowRight,
  Code,
} from "lucide-react";

import { GITHUB_URL } from "../config";

export default function DemoDashboard() {
  const features = [
    {
      name: "AI Air Writing",
      description:
        "Draw in the air using real-time hand tracking and gesture recognition.",
      icon: Hand,
      path: "/air-writing",
      color: "#8b5cf6",
    },
    {
      name: "Smart Whiteboard",
      description:
        "Create drawings using an interactive digital whiteboard.",
      icon: PenTool,
      path: "/whiteboard",
      color: "#38bdf8",
    },
    {
      name: "Voice Assistant",
      description:
        "Control supported features using intelligent voice commands.",
      icon: Mic,
      path: "/air-writing",
      color: "#34d399",
    },
    {
      name: "Desktop Edition",
      description:
        "Explore the complete Python AI application and installation guide.",
      icon: Monitor,
      path: "/desktop",
      color: "#fbbf24",
    },
  ];

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>AirLearn AI Dashboard</h1>
          <p>Intelligent learning beyond traditional interfaces.</p>
        </div>
      </div>

      <div className="hero">
        <div>
          <span className="hero-label">
            AI-POWERED LEARNING PLATFORM
          </span>

          <h2>Welcome to AirLearn AI Pro</h2>

          <p>
            Experience computer vision, touchless
            interaction and voice-controlled learning
            directly in your browser.
          </p>

          <Link
            to="/air-writing"
            className="primary-button"
            style={{
              display: "inline-flex",
              marginTop: "20px",
              textDecoration: "none",
            }}
          >
            <Hand size={19} />
            Start AI Air Writing
            <ArrowRight size={18} />
          </Link>
        </div>

        <BrainCircuit
          size={120}
          className="hero-icon"
        />
      </div>

      <div className="demo-stats-grid">
        {[
          {
            label: "Hand Landmarks",
            value: "21",
            icon: Hand,
          },
          {
            label: "Drawing Colours",
            value: "6",
            icon: PenTool,
          },
          {
            label: "Browser Edition",
            value: "Live",
            icon: Globe,
          },
          {
            label: "Camera Processing",
            value: "Local",
            icon: ShieldCheck,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              className="panel demo-stat-card"
              key={item.label}
            >
              <Icon size={25} color="#a78bfa" />
              <h2>{item.value}</h2>
              <p>{item.label}</p>
            </div>
          );
        })}
      </div>

      <h2 className="demo-section-title">
        Explore Live Features
      </h2>

      <div className="demo-feature-grid">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <Link
              to={feature.path}
              className="panel demo-feature-card"
              key={feature.name}
            >
              <div
                className="demo-feature-icon"
                style={{ color: feature.color }}
              >
                <Icon size={30} />
              </div>

              <h3>{feature.name}</h3>
              <p>{feature.description}</p>

              <span>
                Explore Feature
                <ArrowRight size={16} />
              </span>
            </Link>
          );
        })}
      </div>

      <section className="panel demo-local-panel">
        <BrainCircuit size={35} color="#a78bfa" />

        <h2>Unlock the Full AI Experience</h2>

        <p>
          The complete local edition includes additional
          artificial intelligence and machine learning
          capabilities.
        </p>

        <div className="demo-local-features">
          <span>CNN Handwriting Recognition</span>
          <span>AI Mathematics Solver</span>
          <span>Ollama AI Tutor</span>
          <span>Smart Notes</span>
          <span>Learning Studio</span>
          <span>PDF Reports</span>
          <span>SQLite Database</span>
          <span>Learning Analytics</span>
        </div>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="primary-button"
          style={{
            display: "inline-flex",
            textDecoration: "none",
          }}
        >
          <Code size={18} />
          Get Full Project
        </a>
      </section>
    </div>
  );
}
