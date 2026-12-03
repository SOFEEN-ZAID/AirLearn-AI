import {
    FilesetResolver,
    HandLandmarker,
    DrawingUtils,
} from "@mediapipe/tasks-vision";

const MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export async function createHandTracker() {
    const vision = await FilesetResolver.forVisionTasks(
        import.meta.env.BASE_URL + "mediapipe/wasm"
    );

    return await HandLandmarker.createFromOptions(
        vision, {
            baseOptions: {
                modelAssetPath: MODEL_URL,
                delegate: "CPU",
            },

            runningMode: "VIDEO",
            numHands: 1,

            minHandDetectionConfidence: 0.6,
            minHandPresenceConfidence: 0.6,
            minTrackingConfidence: 0.6,
        }
    );
}

export function drawHandLandmarks(canvas, results) {
    const ctx = canvas.getContext("2d");

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    if (!results || !results.landmarks || !results.landmarks.length) {
        return;
    }

    const drawingUtils = new DrawingUtils(ctx);

    for (const landmarks of results.landmarks) {
        drawingUtils.drawConnectors(
            landmarks,
            HandLandmarker.HAND_CONNECTIONS, {
                color: "#34d399",
                lineWidth: 3,
            }
        );

        drawingUtils.drawLandmarks(
            landmarks, {
                color: "#a78bfa",
                lineWidth: 1,
                radius: 4,
            }
        );

        const indexTip = landmarks[8];

        ctx.beginPath();

        ctx.arc(
            indexTip.x * canvas.width,
            indexTip.y * canvas.height,
            10,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#f472b6";
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}