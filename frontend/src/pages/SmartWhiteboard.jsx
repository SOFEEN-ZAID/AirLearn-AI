
import { useEffect, useRef, useState } from "react";

import {
  PenTool,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Pencil,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";

const WIDTH = 1280;
const HEIGHT = 720;
const HISTORY_LIMIT = 20;

const colors = [
  "#ec4899",
  "#3b82f6",
  "#22c55e",
  "#eab308",
  "#ef4444",
  "#ffffff",
  "#000000",
];

export default function SmartWhiteboard() {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const pointerRef = useRef(null);
  const lastPointRef = useRef(null);

  const undoRef = useRef([]);
  const redoRef = useRef([]);

  const [color, setColor] = useState("#ec4899");
  const [brushSize, setBrushSize] = useState(6);
  const [tool, setTool] = useState("pen");
  const [background, setBackground] = useState("black");
  const [history, setHistory] = useState({
    undo: 0,
    redo: 0,
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;

    if (canvas) {
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
    }
  }, []);

  const getContext = () => {
    return canvasRef.current.getContext("2d", {
      willReadFrequently: true,
    });
  };

  const updateHistory = () => {
    setHistory({
      undo: undoRef.current.length,
      redo: redoRef.current.length,
    });
  };

  const getSnapshot = () => {
    return getContext().getImageData(
      0,
      0,
      WIDTH,
      HEIGHT
    );
  };

  const saveState = () => {
    undoRef.current.push(getSnapshot());

    if (undoRef.current.length > HISTORY_LIMIT) {
      undoRef.current.shift();
    }

    redoRef.current = [];
    updateHistory();
  };

  const getPosition = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) *
        (canvas.width / rect.width),

      y: (event.clientY - rect.top) *
        (canvas.height / rect.height),
    };
  };

  const configureBrush = (ctx) => {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.lineWidth =
      tool === "eraser"
        ? brushSize * 3
        : brushSize;

    ctx.globalCompositeOperation =
      tool === "eraser"
        ? "destination-out"
        : "source-over";

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
  };

  const startDrawing = (event) => {
    if (
      drawingRef.current ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    saveState();
    setMessage("");

    const canvas = canvasRef.current;
    const ctx = getContext();
    const point = getPosition(event);

    canvas.setPointerCapture(event.pointerId);

    pointerRef.current = event.pointerId;
    drawingRef.current = true;
    lastPointRef.current = point;

    configureBrush(ctx);

    ctx.beginPath();

    ctx.arc(
      point.x,
      point.y,
      ctx.lineWidth / 2,
      0,
      Math.PI * 2
    );

    ctx.fill();
  };

  const draw = (event) => {
    if (
      !drawingRef.current ||
      pointerRef.current !== event.pointerId
    ) {
      return;
    }

    const ctx = getContext();
    const point = getPosition(event);
    const previous = lastPointRef.current;

    if (!previous) return;

    configureBrush(ctx);

    ctx.beginPath();
    ctx.moveTo(previous.x, previous.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();

    lastPointRef.current = point;
  };

  const stopDrawing = (event) => {
    if (
      pointerRef.current !== event.pointerId
    ) {
      return;
    }

    drawingRef.current = false;
    pointerRef.current = null;
    lastPointRef.current = null;

    const canvas = canvasRef.current;

    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }

    getContext().globalCompositeOperation =
      "source-over";
  };

  const undo = () => {
    if (
      drawingRef.current ||
      undoRef.current.length === 0
    ) {
      return;
    }

    redoRef.current.push(getSnapshot());

    const previous = undoRef.current.pop();

    getContext().putImageData(previous, 0, 0);

    updateHistory();
  };

  const redo = () => {
    if (
      drawingRef.current ||
      redoRef.current.length === 0
    ) {
      return;
    }

    undoRef.current.push(getSnapshot());

    const next = redoRef.current.pop();

    getContext().putImageData(next, 0, 0);

    updateHistory();
  };

  const clearCanvas = () => {
    if (drawingRef.current) return;

    const confirmed = window.confirm(
      "Clear the entire whiteboard?"
    );

    if (!confirmed) return;

    saveState();

    getContext().clearRect(
      0,
      0,
      WIDTH,
      HEIGHT
    );

    setMessage("Whiteboard cleared.");
  };

  const changeBackground = () => {
    if (drawingRef.current) return;

    setBackground((previous) =>
      previous === "black" ? "white" : "black"
    );
  };

  const downloadDrawing = () => {
    if (drawingRef.current) return;

    const exportCanvas =
      document.createElement("canvas");

    exportCanvas.width = WIDTH;
    exportCanvas.height = HEIGHT;

    const ctx = exportCanvas.getContext("2d");

    ctx.fillStyle =
      background === "black"
        ? "#080b12"
        : "#ffffff";

    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.drawImage(canvasRef.current, 0, 0);

    exportCanvas.toBlob((blob) => {
      if (!blob) {
        setMessage("Unable to export drawing.");
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.download =
        `AirLearn-Drawing-${Date.now()}.png`;

      link.href = url;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      setMessage("PNG download requested.");
    }, "image/png");
  };

  return (
    <div>

      <div className="page-heading">
        <div>
          <h1>Smart Whiteboard</h1>
          <p>Your interactive digital learning canvas</p>
        </div>

        <PenTool size={35} color="#a78bfa" />
      </div>

      <section className="panel">

        <div className="panel-heading">
          <Monitor size={23} />
          <h3>Drawing Workspace</h3>
        </div>

        <div className="whiteboard-toolbar">

          <div className="toolbar-section">

            <span className="toolbar-label">
              Colours
            </span>

            <div className="colour-palette">

              {colors.map((item) => (
                <button
                  key={item}
                  aria-label={`Select colour ${item}`}
                  title={`Colour ${item}`}
                  className={`colour-button ${
                    color === item && tool === "pen"
                      ? "active-colour"
                      : ""
                  }`}
                  style={{ background: item }}
                  onClick={() => {
                    setColor(item);
                    setTool("pen");
                  }}
                />
              ))}

            </div>

          </div>

          <div className="toolbar-section">

            <span className="toolbar-label">
              Drawing Tools
            </span>

            <div className="whiteboard-tools">

              <button
                className={`tool-button ${
                  tool === "pen" ? "active-tool" : ""
                }`}
                onClick={() => setTool("pen")}
                title="Pen"
              >
                <Pencil size={19} />
                Pen
              </button>

              <button
                className={`tool-button ${
                  tool === "eraser" ? "active-tool" : ""
                }`}
                onClick={() => setTool("eraser")}
                title="Eraser"
              >
                <Eraser size={19} />
                Eraser
              </button>

              <button
                className="tool-button"
                onClick={undo}
                disabled={!history.undo}
                title="Undo"
              >
                <Undo2 size={19} />
                Undo
              </button>

              <button
                className="tool-button"
                onClick={redo}
                disabled={!history.redo}
                title="Redo"
              >
                <Redo2 size={19} />
                Redo
              </button>

            </div>

          </div>

          <div className="toolbar-section">

            <span className="toolbar-label">
              Brush Size: {brushSize}px
            </span>

            <input
              className="brush-slider"
              type="range"
              min="2"
              max="40"
              value={brushSize}
              onChange={(e) =>
                setBrushSize(Number(e.target.value))
              }
            />

          </div>

        </div>

        <div className="whiteboard-actions">

          <button
            className="secondary-button"
            onClick={changeBackground}
          >
            {background === "black" ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}

            {background === "black"
              ? "Whiteboard Mode"
              : "Blackboard Mode"}
          </button>

          <button
            className="danger-button"
            onClick={clearCanvas}
          >
            <Trash2 size={18} />
            Clear Board
          </button>

          <button
            className="primary-button"
            onClick={downloadDrawing}
          >
            <Download size={18} />
            Download PNG
          </button>

        </div>

        <div
          className={`canvas-wrapper ${
            background === "white"
              ? "white-canvas"
              : "black-canvas"
          }`}
        >

          <canvas
            ref={canvasRef}
            className="drawing-canvas"
            aria-label="Interactive drawing canvas"
            onPointerDown={startDrawing}
            onPointerMove={draw}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            onLostPointerCapture={stopDrawing}
            onContextMenu={(e) => e.preventDefault()}
          />

        </div>

        <div className="canvas-status">

          <span>
            Tool: {tool === "pen" ? "Pen" : "Eraser"}
          </span>

          <span>
            Brush: {brushSize}px
          </span>

          <span>
            Mode: {background === "black"
              ? "Blackboard"
              : "Whiteboard"}
          </span>

          <span>Resolution: 1280 × 720</span>

        </div>

        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

      </section>

      <section className="panel learning-result">

        <div className="panel-heading">
          <PenTool size={22} />
          <h3>How to Use</h3>
        </div>

        <div className="whiteboard-instructions">

          <div>
            <Pencil size={25} />
            <h4>Draw Anything</h4>
            <p>
              Use your mouse or touchscreen
              to write and draw.
            </p>
          </div>

          <div>
            <Eraser size={25} />
            <h4>Correct Mistakes</h4>
            <p>
              Use the eraser or undo button
              to correct your drawings.
            </p>
          </div>

          <div>
            <Download size={25} />
            <h4>Save Your Work</h4>
            <p>
              Download your completed
              whiteboard as a PNG image.
            </p>
          </div>

        </div>

        <p className="muted">
          Download your drawing before leaving this page.
          Webcam-based hand tracking is currently
          available through the desktop Python application.
        </p>

      </section>

    </div>
  );
}
