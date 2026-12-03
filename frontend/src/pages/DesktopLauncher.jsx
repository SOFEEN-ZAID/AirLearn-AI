
import { useState } from "react";

import {
  Monitor,
  BrainCircuit,
  Hand,
  Shapes,
  Mic,
  Calculator,
  Terminal,
  Copy,
  CheckCircle2,
  ShieldCheck,
  Globe,
} from "lucide-react";

export default function DesktopLauncher() {
  const [copied, setCopied] = useState(false);

  const command =
    "venv\\Scripts\\activate.bat && python main.py";

  const features = [
    {
      icon: Hand,
      title: "AI Air Writing",
      description: "Real-time hand tracking and gesture-based drawing.",
    },
    {
      icon: BrainCircuit,
      title: "CNN Handwriting Recognition",
      description: "Recognize handwritten digits using a trained CNN model.",
    },
    {
      icon: Shapes,
      title: "Shape Recognition",
      description: "Detect and correct hand-drawn geometric shapes.",
    },
    {
      icon: Calculator,
      title: "AI Mathematics",
      description: "Recognize and solve supported mathematical expressions.",
    },
    {
      icon: Mic,
      title: "Advanced Voice Assistant",
      description: "Control drawing and learning features using voice commands.",
    },
    {
      icon: Monitor,
      title: "Smart Virtual Whiteboard",
      description: "Interactive whiteboard with drawing tools and gesture controls.",
    },
  ];

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(command);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2500);

    } catch {
      setCopied(false);
      alert("Please copy the command manually.");
    }
  };

  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>Desktop Application</h1>
          <p>Access the advanced Python edition of AirLearn AI.</p>
        </div>
      </div>

      <div className="hero">
        <div>
          <span className="hero-label">
            AIRLEARN AI DESKTOP
          </span>

          <h2>Advanced Computer Vision Lab</h2>

          <p>
            Experience handwriting recognition,
            intelligent shape detection, mathematical
            recognition and advanced gesture controls.
          </p>
        </div>

        <Monitor
          size={100}
          className="hero-icon"
        />
      </div>

      <div className="desktop-feature-grid">

        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              className="desktop-feature-card"
              key={feature.title}
            >
              <div className="desktop-feature-icon">
                <Icon size={25} />
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <span className="desktop-feature-status">
                Desktop Feature
              </span>
            </div>
          );
        })}

      </div>

      <section className="panel desktop-launch-panel">

        <div className="panel-heading">
          <Terminal size={23} />
          <h3>Launch Desktop Application</h3>
        </div>

        <p className="muted">
          Open a new Command Prompt terminal in VS Code
          and run the following command.
        </p>

        <div className="desktop-command-box">

          <code>{command}</code>

          <button
            className="primary-button"
            onClick={copyCommand}
          >
            {copied
              ? <CheckCircle2 size={18} />
              : <Copy size={18} />}

            {copied ? "Copied" : "Copy Command"}
          </button>

        </div>

        <div className="desktop-security-note">
          <ShieldCheck size={24} />

          <p>
            The desktop application runs locally on
            your computer. This website does not
            execute system commands automatically.
          </p>
        </div>

      </section>

      <section className="panel desktop-launch-panel">

        <div className="panel-heading">
          <Hand size={23} />
          <h3>Desktop Keyboard Controls</h3>
        </div>

        <div className="desktop-shortcut-grid">

          {[
            ["V", "Voice command"],
            ["J", "Dictate notes"],
            ["D", "Recognize digit"],
            ["M", "Recognize number"],
            ["E", "Recognize math expression"],
            ["T", "AI Tutor"],
            ["H", "Recognize shapes"],
            ["G", "Correct shapes"],
            ["N", "Hide recognition results"],
            ["U", "Undo"],
            ["R", "Redo"],
            ["B", "Change background"],
            ["+", "Increase brush size"],
            ["-", "Decrease brush size"],
            ["C", "Clear whiteboard"],
            ["S", "Save drawing"],
            ["K", "Quiz answer"],
            ["Q", "Exit application"],
          ].map(([key, label]) => (
            <div
              className="desktop-shortcut"
              key={key}
            >
              <kbd>{key}</kbd>
              <span>{label}</span>
            </div>
          ))}

        </div>

      </section>

      <section className="panel desktop-launch-panel">

        <div className="panel-heading">
          <Globe size={23} />
          <h3>System Architecture</h3>
        </div>

        <div className="desktop-architecture">

          <div className="architecture-node">
            <Monitor size={28} />
            <strong>React Frontend</strong>
            <small>Web Dashboard</small>
          </div>

          <span className="architecture-arrow">↔</span>

          <div className="architecture-node">
            <Terminal size={28} />
            <strong>FastAPI Backend</strong>
            <small>Learning Services</small>
          </div>

          <span className="architecture-arrow">↔</span>

          <div className="architecture-node">
            <BrainCircuit size={28} />
            <strong>AI Engines</strong>
            <small>Ollama & Mathematics</small>
          </div>

        </div>

        <div className="desktop-independent-node">
          <Monitor size={24} />

          <div>
            <strong>Python Desktop Edition</strong>
            <p>
              Independent local application with OpenCV,
              MediaPipe and TensorFlow.
            </p>
          </div>
        </div>

      </section>

    </div>
  );
}
