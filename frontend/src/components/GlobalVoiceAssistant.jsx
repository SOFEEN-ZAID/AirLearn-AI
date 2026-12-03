
import { useState } from "react";

import {
  Mic,
  X,
  Bot,
} from "lucide-react";

import {
  useNavigate,
  useLocation,
} from "react-router-dom";

import VoiceAssistant from "./VoiceAssistant";

export default function GlobalVoiceAssistant() {
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);

  const handleCommand = async (action, text) => {
    const routes = {
      DASHBOARD: "/",
      WHITEBOARD: "/whiteboard",
      MATH: "/math",
      TUTOR: "/tutor",
      NOTES: "/notes",
      LEARNING: "/learning",
      QUIZ: "/quiz",
      ANALYTICS: "/analytics",
      REPORTS: "/reports",
    };

    const names = {
      DASHBOARD: "Dashboard",
      WHITEBOARD: "Smart Whiteboard",
      MATH: "Math Solver",
      TUTOR: "AI Tutor",
      NOTES: "Smart Notes",
      LEARNING: "Learning Studio",
      QUIZ: "Quiz Centre",
      ANALYTICS: "Learning Analytics",
      REPORTS: "PDF Reports",
    };

    const normalized = String(text)
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .trim();

    if (
      normalized === "open air writing" ||
      normalized === "open ai air writing" ||
      normalized === "start air writing"
    ) {
      setOpen(false);
      navigate("/air-writing");
      return "Opening AI Air Writing.";
    }

    if (action in routes) {
      navigate(routes[action]);

      return "Opening " + names[action];
    }

    if (action === "STATUS") {
      return "AirLearn AI website is running.";
    }

    if (action === "HELP") {
      return "You can open dashboard, math solver, AI tutor, notes, quiz, analytics, reports or air writing.";
    }

    if (action === "UNKNOWN") {
      return "Sorry, command not recognized.";
    }

    return "Open AI Air Writing to use camera and drawing commands.";
  };

  if (location.pathname === "/air-writing") {
    return null;
  }

  return (
    <div className="global-voice-wrapper">

      {open && (
        <div className="global-voice-window">

          <div className="global-voice-header">

            <div className="global-voice-title">
              <Bot size={22} />

              <div>
                <strong>AirLearn Assistant</strong>
                <small>Global Voice Control</small>
              </div>
            </div>

            <button
              className="global-voice-close"
              onClick={() => setOpen(false)}
              aria-label="Close voice assistant"
            >
              <X size={21} />
            </button>

          </div>

          <VoiceAssistant
            onCommand={handleCommand}
          />

        </div>
      )}

      <button
        className="global-voice-button"
        onClick={() => setOpen(!open)}
        title="AI Voice Assistant"
        aria-label="Toggle voice assistant"
      >
        {open
          ? <X size={26} />
          : <Mic size={26} />}
      </button>

    </div>
  );
}
