
import { useNavigate } from "react-router-dom";
import VoiceAssistant from "../components/VoiceAssistant";
import { useEffect, useRef, useState } from "react";

import {
  Camera,
  CameraOff,
  Hand,
  Sparkles,
  Monitor,
  ShieldCheck,
  LoaderCircle,
  Activity,
  Target,
  BrainCircuit,
  Undo2,
  Trash2,
  Download,
  PenTool,
} from "lucide-react";

import {
  createHandTracker,
  drawHandLandmarks,
} from "../vision/handTracking";

import {
  AirWritingEngine,
} from "../vision/airWritingEngine";

import { GestureEngine } from "../vision/gestureEngine";
import { VirtualToolbar } from "../vision/virtualToolbar";

const COLORS = [
  "#f472b6",
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#ef4444",
  "#ffffff",
];

export default function AirWriting() {
  const navigate = useNavigate();
  const pendingClearRef = useRef(0);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const drawingRef = useRef(null);
  const streamRef = useRef(null);
  const trackerRef = useRef(null);
  const animationRef = useRef(null);
  const activeRef = useRef(true);
  const requestRef = useRef(0);
  const lastVideoTime = useRef(-1);

  const engineRef = useRef(null);

  if (engineRef.current === null) {
    engineRef.current = new AirWritingEngine();
  }

  const pausedRef = useRef(false);
  const toolbarRef = useRef(null);
  const gestureEngineRef = useRef(new GestureEngine());
  const virtualToolbarRef = useRef(new VirtualToolbar());

  const [cameraActive, setCameraActive] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [modelStatus, setModelStatus] =
    useState("Not Loaded");

  const [handDetected, setHandDetected] =
    useState(false);

  const [fps, setFps] = useState(0);

  const [gesture, setGesture] =
    useState("No Hand");

  const [color, setColor] =
    useState("#f472b6");

  const [brushSize, setBrushSize] =
    useState(6);

  const [paused, setPaused] =
    useState(false);

  const [error, setError] = useState("");

  const [fingerPosition, setFingerPosition] =
    useState({ x: 0, y: 0 });

  const releaseResources = () => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(
        (track) => track.stop()
      );
    }

    streamRef.current = null;

    if (trackerRef.current) {
      trackerRef.current.close();
    }

    trackerRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (canvasRef.current) {
      const canvas = canvasRef.current;

      canvas.getContext("2d").clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );
    }

    engineRef.current.endStroke();

    gestureEngineRef.current.reset();

if (toolbarRef.current) {
  const toolbar = toolbarRef.current;

  toolbar.getContext("2d").clearRect(
    0,
    0,
    toolbar.width,
    toolbar.height
  );
}

    lastVideoTime.current = -1;
  };

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
      requestRef.current += 1;
      releaseResources();
    };
  }, []);

  const stopCamera = () => {
    requestRef.current += 1;

    releaseResources();

    setCameraActive(false);
    setLoading(false);
    setHandDetected(false);
    setFps(0);
    setGesture("No Hand");
    setModelStatus("Not Loaded");

    setFingerPosition({
      x: 0,
      y: 0,
    });
  };

  const startTracking = (requestId) => {
    let frameCount = 0;
    let lastFpsUpdate = performance.now();

    const detect = () => {
      if (
        !activeRef.current ||
        requestId !== requestRef.current
      ) {
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const drawing = drawingRef.current;
      const tracker = trackerRef.current;

      if (!video || !canvas || !drawing || !tracker) {
        return;
      }

      try {
        if (
          video.readyState >= 2 &&
          video.videoWidth > 0 &&
          video.currentTime !== lastVideoTime.current
        ) {
          lastVideoTime.current = video.currentTime;

          if (
            canvas.width !== video.videoWidth ||
            canvas.height !== video.videoHeight
          ) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
          }

          if (
            drawing.width !== video.videoWidth ||
            drawing.height !== video.videoHeight
          ) {
            const previous = document.createElement(
              "canvas"
            );

            previous.width = drawing.width;
            previous.height = drawing.height;

            previous.getContext("2d").drawImage(
              drawing,
              0,
              0
            );

            drawing.width = video.videoWidth;
            drawing.height = video.videoHeight;

            drawing.getContext("2d").drawImage(
              previous,
              0,
              0,
              drawing.width,
              drawing.height
            );

            engineRef.current.history = [];
            engineRef.current.endStroke();
          }

          const results = tracker.detectForVideo(
            video,
            performance.now()
          );

          drawHandLandmarks(canvas, results);

          const detected =
            results.landmarks.length > 0;

          setHandDetected(detected);

          if (detected) {
            const tip = results.landmarks[0][8];

            setFingerPosition({
              x: Math.round(
                (1 - tip.x) * drawing.width
              ),
              y: Math.round(
                tip.y * drawing.height
              ),
            });
          } else {
            setFingerPosition({
              x: 0,
              y: 0,
            });
          }

          
const engine = engineRef.current;
const gestureEngine = gestureEngineRef.current;
const toolbar = virtualToolbarRef.current;
const toolbarCanvas = toolbarRef.current;

const mode = gestureEngine.recognize(results);
const now = performance.now();

let target = null;
let progress = 0;

if (toolbarCanvas) {
  if (
    toolbarCanvas.width !== drawing.width ||
    toolbarCanvas.height !== drawing.height
  ) {
    toolbarCanvas.width = drawing.width;
    toolbarCanvas.height = drawing.height;
  }
}

if (detected && toolbarCanvas) {
  const tip = results.landmarks[0][8];

  const point = {
    x: (1 - tip.x) * drawing.width,
    y: tip.y * drawing.height,
  };

  const button = toolbar.hitTest(
    toolbarCanvas,
    point
  );

  if (mode === "Select") {
    engine.endStroke();
    setGesture("Select");

    target = button ? button.id : null;

    
if (gestureEngine.select(target, now)) {
  if (button.color) {
    engine.setColor(button.color);
    setColor(button.color);

  } else if (button.id === "pen") {
    engine.setTool("pen");

  } else if (button.id === "eraser") {
    engine.setTool("eraser");

  } else if (button.id === "larger") {
    const size = Math.min(
      25,
      engine.brushSize + 2
    );

    engine.setBrushSize(size);
    setBrushSize(size);

  } else if (button.id === "smaller") {
    const size = Math.max(
      2,
      engine.brushSize - 2
    );

    engine.setBrushSize(size);
    setBrushSize(size);

  } else if (button.id === "undo") {
    engine.undo(drawing);

  } else if (button.id === "clear") {
    if (window.confirm("Clear your entire drawing?")) {
      engine.clear(drawing);
    }

  } else if (button.id === "save") {
    engine.download(drawing);
  }
}


    progress = gestureEngine.progress(now);

  } else {
    gestureEngine.reset();

    if (pausedRef.current || mode === "Open Palm") {
      engine.endStroke();
      setGesture("Paused");

    } else if (toolbar.contains(toolbarCanvas, point)) {
      engine.endStroke();
      setGesture("Move");

    } else {
      const currentGesture =
        engine.process(drawing, results);

      setGesture(
        currentGesture === "Drawing" &&
        engine.tool === "eraser"
          ? "Erasing"
          : currentGesture
      );
    }
  }

} else {
  gestureEngine.reset();
  engine.endStroke();
  setGesture("No Hand");
}

if (toolbarCanvas) {
  toolbar.draw(
    toolbarCanvas,
    engine.color,
    engine.tool,
    target,
    progress
  );
}

          frameCount += 1;
        }

        const now = performance.now();

        if (now - lastFpsUpdate >= 1000) {
          setFps(
            Math.round(
              frameCount * 1000 /
              (now - lastFpsUpdate)
            )
          );

          frameCount = 0;
          lastFpsUpdate = now;
        }

        animationRef.current =
          requestAnimationFrame(detect);

      } catch (err) {
        stopCamera();

        setError(
          err.message || "Hand tracking failed."
        );
      }
    };

    animationRef.current =
      requestAnimationFrame(detect);
  };

  const startCamera = async () => {
    if (loading || cameraActive) return;

    setError("");
    setLoading(true);
    setModelStatus("Loading AI Model...");

    const requestId = ++requestRef.current;

    const isCurrent = () =>
      activeRef.current &&
      requestId === requestRef.current;

    try {
      if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        throw new Error(
          "Camera requires localhost or HTTPS."
        );
      }

      const tracker = await createHandTracker();

      if (!isCurrent()) {
        tracker.close();
        return;
      }

      trackerRef.current = tracker;

      setModelStatus("AI Model Ready");

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
          },
          audio: false,
        });

      if (!isCurrent()) {
        stream.getTracks().forEach(
          (track) => track.stop()
        );

        return;
      }

      streamRef.current = stream;

      videoRef.current.srcObject = stream;

      await videoRef.current.play();

      if (!isCurrent()) return;

      setCameraActive(true);

      startTracking(requestId);

    } catch (err) {
      if (!isCurrent()) return;

      stopCamera();

      setError(
        err.message || "Unable to start AI camera."
      );

    } finally {
      if (isCurrent()) {
        setLoading(false);
      }
    }
  };

  const changeColor = (value) => {
    setColor(value);
    engineRef.current.setColor(value);
  };

  const changeBrush = (value) => {
    setBrushSize(Number(value));
    engineRef.current.setBrushSize(value);
  };

  const togglePause = () => {
    const next = !pausedRef.current;

    pausedRef.current = next;
    setPaused(next);

    engineRef.current.endStroke();

    setGesture(next ? "Paused" : "Move");
  };

  const clearDrawing = () => {
    if (!drawingRef.current) return;

    if (window.confirm("Clear your drawing?")) {
      engineRef.current.clear(
        drawingRef.current
      );
    }
  };

  const undoDrawing = () => {
    if (drawingRef.current) {
      engineRef.current.undo(
        drawingRef.current
      );
    }
  };

  const downloadDrawing = () => {
    if (drawingRef.current) {
      engineRef.current.download(
        drawingRef.current
      );
    }
  };

  
const handleVoiceCommand = async (action) => {
  const engine = engineRef.current;
  const drawing = drawingRef.current;

  const voiceColours = {
    PINK: "#f472b6",
    BLUE: "#38bdf8",
    GREEN: "#34d399",
    YELLOW: "#fbbf24",
    RED: "#ef4444",
    WHITE: "#ffffff",
  };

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

  if (action in voiceColours) {
    changeColor(voiceColours[action]);

    return action.toLowerCase() +
      " colour selected.";
  }

  if (action in routes) {
    navigate(routes[action]);

    return "Opening requested page.";
  }

  switch (action) {

    case "START_CAMERA":

      if (cameraActive) {
        return "Camera is already active.";
      }

      if (loading) {
        return "Camera is loading.";
      }

      await startCamera();

      return "Camera start requested. Check camera status.";

    case "STOP_CAMERA":

      stopCamera();

      return "Camera stopped.";

    case "PEN":

      engine.setTool("pen");

      return "Pen mode activated.";

    case "ERASER":

      engine.setTool("eraser");

      return "Eraser mode activated.";

    case "INCREASE_BRUSH": {
      const size = Math.min(
        25,
        engine.brushSize + 2
      );

      changeBrush(size);

      return "Brush size increased to " + size;
    }

    case "DECREASE_BRUSH": {
      const size = Math.max(
        2,
        engine.brushSize - 2
      );

      changeBrush(size);

      return "Brush size is now " + size;
    }

    case "UNDO":

      if (!engine.history.length) {
        return "There is nothing to undo.";
      }

      undoDrawing();

      return "Last drawing action undone.";

    case "CLEAR":

      pendingClearRef.current =
        Date.now() + 30000;

      return "Please say confirm clear within thirty seconds.";

    case "CONFIRM_CLEAR":

      if (
        pendingClearRef.current === 0 ||
        Date.now() > pendingClearRef.current
      ) {
        pendingClearRef.current = 0;

        return "Please request clear board first.";
      }

      pendingClearRef.current = 0;

      if (drawing) {
        engine.clear(drawing);
      }

      return "Drawing cleared successfully.";

    case "CANCEL_CLEAR":

      pendingClearRef.current = 0;

      return "Clear operation cancelled.";

    case "SAVE":

      downloadDrawing();

      return "Drawing download requested.";

    case "PAUSE":

      pausedRef.current = true;
      setPaused(true);

      engine.endStroke();

      setGesture("Paused");

      return "Drawing paused.";

    case "RESUME":

      pausedRef.current = false;
      setPaused(false);

      engine.endStroke();

      setGesture("Move");

      return "Drawing resumed.";

    case "STATUS":

      return (
        "Camera is " +
        (cameraActive ? "active" : "offline") +
        ". Current tool is " +
        engine.tool +
        ". Brush size is " +
        engine.brushSize +
        "."
      );

    case "HELP":

      return "Open show voice commands to view available commands.";

    default:

      return "Sorry, I did not recognize that command. Please try again.";
  }
};


  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>AI Air Writing</h1>
          <p>Intelligent touchless drawing system</p>
        </div>
      </div>

      <section className="hero">
        <div>
          <span className="hero-label">
            <Sparkles size={16} />
            AI COMPUTER VISION
          </span>

          <h2>Write in the air.</h2>

          <p>
            Turn your finger into a virtual pen
            using real-time artificial intelligence.
          </p>
        </div>

        <Hand size={130} className="hero-icon" />
      </section>

      <div className="tracking-stats-grid">
        <VoiceAssistant onCommand={handleVoiceCommand} />

        <div className="panel tracking-stat">
          <Activity color="#34d399" size={25} />
          <p>Processing FPS</p>
          <h2>{fps}</h2>
        </div>

        <div className="panel tracking-stat">
          <Hand color="#a78bfa" size={25} />
          <p>Hands Detected</p>
          <h2>{handDetected ? 1 : 0}</h2>
        </div>

        <div className="panel tracking-stat">
          <Target color="#38bdf8" size={25} />
          <p>Hand Landmarks</p>
          <h2>{handDetected ? 21 : 0}</h2>
        </div>

        <div className="panel tracking-stat">
          <PenTool color="#f472b6" size={25} />
          <p>Current Mode</p>
          <h2 className="tracking-engine-name">
            {gesture}
          </h2>
        </div>

      </div>

      <div className="air-writing-layout">

        <section className="panel">

          <div className="panel-heading">
            <Camera size={23} />
            <h3>Live Air Writing Workspace</h3>
          </div>

          <div className="camera-toolbar">

            <span
              className={
                cameraActive
                  ? "camera-status online"
                  : "camera-status"
              }
            >
              <span className="camera-dot" />

              {cameraActive
                ? "Camera Active"
                : "Camera Offline"}
            </span>

            <div className="button-group">

              <button
                className="primary-button"
                onClick={startCamera}
                disabled={cameraActive || loading}
              >
                {loading ? (
                  <LoaderCircle
                    size={18}
                    className="spinner"
                  />
                ) : (
                  <Camera size={18} />
                )}

                {loading
                  ? "Loading AI..."
                  : "Start AI Camera"}
              </button>

              <button
                className="danger-button"
                onClick={stopCamera}
                disabled={!cameraActive && !loading}
              >
                <CameraOff size={18} />
                Stop Camera
              </button>

            </div>

          </div>

          <div className="air-drawing-toolbar">

            <div className="toolbar-section">

              <span className="toolbar-label">
                Drawing Colour
              </span>

              <div className="colour-palette">

                {COLORS.map((item) => (
                  <button
                    key={item}
                    aria-label={"Colour " + item}
                    className={
                      color === item
                        ? "colour-button active"
                        : "colour-button"
                    }
                    style={{ background: item }}
                    onClick={() => changeColor(item)}
                  />
                ))}

              </div>

            </div>

            <div className="toolbar-section">

              <span className="toolbar-label">
                Brush Size: {brushSize}px
              </span>

              <input
                type="range"
                min="2"
                max="25"
                value={brushSize}
                className="brush-slider"
                onChange={(e) =>
                  changeBrush(e.target.value)
                }
              />

            </div>

            <div className="air-drawing-actions">

              <button
                className="secondary-button"
                onClick={togglePause}
              >
                {paused ? "Resume" : "Pause"}
              </button>

              <button
                className="secondary-button"
                onClick={undoDrawing}
              >
                <Undo2 size={17} />
                Undo
              </button>

              <button
                className="danger-button"
                onClick={clearDrawing}
              >
                <Trash2 size={17} />
                Clear
              </button>

              <button
                className="primary-button"
                onClick={downloadDrawing}
              >
                <Download size={17} />
                PNG
              </button>

            </div>

          </div>

          <div className="air-camera-container">

            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="air-camera-video"
            />

            <canvas
              ref={drawingRef}
              width={1280}
              height={720}
              className="air-drawing-canvas"
            />

            <canvas
              ref={canvasRef}
              className="hand-tracking-canvas"
            />

            <canvas
  ref={toolbarRef}
  width={1280}
  height={720}
  className="virtual-toolbar-canvas"
/>

            {!cameraActive && (
              <div className="camera-placeholder">

                {loading ? (
                  <LoaderCircle
                    size={60}
                    className="spinner"
                  />
                ) : (
                  <CameraOff size={65} />
                )}

                <h3>
                  {loading
                    ? "Initializing AI Engine"
                    : "Camera is turned off"}
                </h3>

                <p>
                  {loading
                    ? modelStatus
                    : "Start your AI camera to begin."}
                </p>

              </div>
            )}

            {cameraActive && (
              <>
                <div className="camera-live-label air-live-bottom">
                  LIVE
                </div>

                <div className="camera-fps-label air-fps-bottom">
                  {fps} FPS
                </div>

                <div
                  className={
                    gesture === "Drawing"
                      ? "air-gesture-label drawing"
                      : "air-gesture-label"
                  }
                >
                  {gesture}
                </div>
              </>
            )}

          </div>

          {error && (
            <div className="error-box workspace-error">
              {error}
            </div>
          )}

          <div className="camera-privacy">

            <ShieldCheck size={20} />

            <p>
              Camera processing runs locally.
              Downloaded PNG files contain only your
              drawing, not your camera image.
              Download before leaving this page.
            </p>

          </div>

        </section>

        <section className="panel">

          <div className="panel-heading">
            <Monitor size={23} />
            <h3>Drawing Intelligence</h3>
          </div>

          <div className="vision-status-card">
            <BrainCircuit size={24} />
            <div>
              <h4>AI Model</h4>
              <p>{modelStatus}</p>
            </div>
          </div>

          <div className="vision-status-card">
            <Hand size={24} />
            <div>
              <h4>Hand Detection</h4>
              <p>
                {handDetected
                  ? "Tracking Active"
                  : "No Hand Detected"}
              </p>
            </div>
          </div>

          <div className="vision-status-card">
            <PenTool size={24} />
            <div>
              <h4>Drawing Mode</h4>
              <p>{gesture}</p>
            </div>
          </div>

          <div className="vision-status-card">
            <Target size={24} />
            <div>
              <h4>Finger Position</h4>
              <p>
                X: {fingerPosition.x}
                {" | "}
                Y: {fingerPosition.y}
              </p>
            </div>
          </div>

          <div className="vision-instructions">

            <h3>Gesture Instructions</h3>

            <p>1. Start your AI camera.</p>

            <p>2. Show one hand to the camera.</p>

            <p>
              3. Pinch your thumb and index finger
              together to draw.
            </p>

            <p>
              4. Release the pinch to move without
              drawing.
            </p>

            <p>
              5. Download your completed drawing.
            </p>

          </div>

        </section>

      </div>

    </div>
  );
}
