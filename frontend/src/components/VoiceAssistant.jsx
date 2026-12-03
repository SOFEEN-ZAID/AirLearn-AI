
import { useEffect, useRef, useState } from "react";

import {
  Mic,
  MicOff,
  Volume2,
  BrainCircuit,
  HelpCircle,
} from "lucide-react";

import { VoiceEngine } from "../voice/voiceEngine";
import { CommandEngine } from "../voice/commandEngine";

export default function VoiceAssistant({ onCommand }) {
  const voiceRef = useRef(null);
  const commandRef = useRef(null);

  if (voiceRef.current === null) {
    voiceRef.current = new VoiceEngine();
  }

  if (commandRef.current === null) {
    commandRef.current = new CommandEngine();
  }

  const activeRef = useRef(true);

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [speakEnabled, setSpeakEnabled] = useState(true);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
      voiceRef.current.stop();
      voiceRef.current.stopSpeaking();
    };
  }, []);

  const startListening = () => {
    setError("");
    setTranscript("");
    setResponse("");

    voiceRef.current.stopSpeaking();

    voiceRef.current.start(

      async (text) => {
        if (!activeRef.current) return;

        setTranscript(text);

        const action =
          commandRef.current.recognize(text);

        let message;

        try {
          message = await onCommand(action, text);

        } catch (err) {
          message = err.message || "Command failed.";
        }

        if (!activeRef.current) return;

        message = message || "Command completed.";

        setResponse(message);

        if (speakEnabled) {
          voiceRef.current.speak(message);
        }
      },

      (status) => {
        if (activeRef.current) {
          setListening(status);
        }
      },

      (message) => {
        if (activeRef.current) {
          setError(message);
        }
      }
    );
  };

  const stopListening = () => {
    voiceRef.current.stop();
    setListening(false);
  };

  return (
    <section className="panel voice-assistant-panel">

      <div className="panel-heading">
        <BrainCircuit size={24} />
        <h3>AI Voice Assistant</h3>
      </div>

      <div className="voice-mic-area">

        <button
          className={
            listening
              ? "voice-mic-button listening"
              : "voice-mic-button"
          }
          onClick={
            listening
              ? stopListening
              : startListening
          }
          aria-label={
            listening
              ? "Stop listening"
              : "Start listening"
          }
        >
          {listening
            ? <MicOff size={32} />
            : <Mic size={32} />}
        </button>

        <h4>
          {listening
            ? "Listening..."
            : "Tap to speak"}
        </h4>

        <p>
          Control AirLearn using your voice.
        </p>

      </div>

      {transcript && (
        <div className="voice-transcript">
          <span>You said</span>
          <p>{transcript}</p>
        </div>
      )}

      {response && (
        <div className="voice-response">
          <Volume2 size={19} />
          <p>{response}</p>
        </div>
      )}

      {error && (
        <div className="error-box">
          {error}
        </div>
      )}

      <label className="voice-toggle">
        <input
          type="checkbox"
          checked={speakEnabled}
          onChange={(e) => {
            setSpeakEnabled(e.target.checked);

            if (!e.target.checked) {
              voiceRef.current.stopSpeaking();
            }
          }}
        />

        Automatic spoken responses
      </label>

      <button
        className="secondary-button"
        onClick={() => setShowHelp(!showHelp)}
      >
        <HelpCircle size={17} />

        {showHelp
          ? "Hide Commands"
          : "Show Voice Commands"}
      </button>

      {showHelp && (
        <div className="voice-command-list">

          {[
            "Start camera",
            "Stop camera",
            "Select blue colour",
            "Select red colour",
            "Select green colour",
            "Select eraser",
            "Select pen",
            "Increase brush size",
            "Decrease brush size",
            "Undo drawing",
            "Clear board",
            "Confirm clear",
            "Cancel clear",
            "Save drawing",
            "Pause drawing",
            "Resume drawing",
            "Open dashboard",
            "Open math solver",
            "Open AI tutor",
            "Open smart notes",
            "Open learning studio",
            "Open quiz",
            "Open analytics",
            "Open reports",
            "System status",
          ].map((command) => (
            <div key={command}>
              <Mic size={14} />
              {command}
            </div>
          ))}

        </div>
      )}

      <p className="voice-privacy-note">
        Microphone access is required. Your browser
        may use an online speech recognition service.
        Listening starts only when you press the
        microphone button.
      </p>

    </section>
  );
}
