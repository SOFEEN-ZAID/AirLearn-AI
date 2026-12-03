export class AirWritingEngine {
    constructor() {
        this.previousPoint = null;
        this.drawing = false;
        this.color = "#f472b6";
        this.brushSize = 6;
        this.tool = "pen";
        this.smoothing = 0.45;
        this.history = [];
        this.maxHistory = 20;
    }

    setColor(color) {
        this.color = color;
        this.tool = "pen";
    }

    setTool(tool) {
        this.endStroke();
        this.tool = tool;
    }

    setBrushSize(size) {
        this.brushSize = Number(size);
    }

    distance(a, b, canvas) {
        return Math.hypot(
            (a.x - b.x) * canvas.width,
            (a.y - b.y) * canvas.height
        );
    }

    saveState(canvas) {
        const ctx = canvas.getContext("2d");

        this.history.push(
            ctx.getImageData(
                0,
                0,
                canvas.width,
                canvas.height
            )
        );

        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
    }

    endStroke() {
        this.previousPoint = null;
        this.drawing = false;
    }

    process(canvas, results) {
        if (!results ||
            !results.landmarks ||
            !results.landmarks.length
        ) {
            this.endStroke();
            return "No Hand";
        }

        const landmarks = results.landmarks[0];

        const thumb = landmarks[4];
        const index = landmarks[8];

        const palmSize = this.distance(
            landmarks[0],
            landmarks[9],
            canvas
        );

        if (palmSize < 1) {
            this.endStroke();
            return "Move";
        }

        const pinchRatio =
            this.distance(thumb, index, canvas) /
            palmSize;

        const threshold = this.drawing ?
            0.40 :
            0.28;

        if (pinchRatio > threshold) {
            this.endStroke();
            return "Move";
        }

        const point = {
            x: (1 - index.x) * canvas.width,
            y: index.y * canvas.height,
        };

        const ctx = canvas.getContext("2d");

        ctx.globalCompositeOperation =
            this.tool === "eraser" ?
            "destination-out" :
            "source-over";

        ctx.strokeStyle = this.color;
        ctx.fillStyle = this.color;

        ctx.lineWidth =
            this.tool === "eraser" ?
            this.brushSize * 4 :
            this.brushSize;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (!this.drawing) {
            this.saveState(canvas);
            this.drawing = true;
            this.previousPoint = point;

            ctx.beginPath();

            ctx.arc(
                point.x,
                point.y,
                ctx.lineWidth / 2,
                0,
                Math.PI * 2
            );

            ctx.fill();

            return "Drawing";
        }

        const smoothPoint = {
            x: this.previousPoint.x +
                (point.x - this.previousPoint.x) *
                this.smoothing,

            y: this.previousPoint.y +
                (point.y - this.previousPoint.y) *
                this.smoothing,
        };

        ctx.beginPath();

        ctx.moveTo(
            this.previousPoint.x,
            this.previousPoint.y
        );

        ctx.lineTo(
            smoothPoint.x,
            smoothPoint.y
        );

        ctx.stroke();

        this.previousPoint = smoothPoint;

        return "Drawing";
    }

    clear(canvas) {
        this.endStroke();
        this.saveState(canvas);

        canvas.getContext("2d").clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );
    }

    undo(canvas) {
        this.endStroke();

        if (!this.history.length) {
            return;
        }

        const previous = this.history.pop();

        canvas.getContext("2d").putImageData(
            previous,
            0,
            0
        );
    }

    download(canvas) {
        const output = document.createElement("canvas");

        output.width = canvas.width;
        output.height = canvas.height;

        const ctx = output.getContext("2d");

        ctx.fillStyle = "#080b12";

        ctx.fillRect(
            0,
            0,
            output.width,
            output.height
        );

        ctx.drawImage(canvas, 0, 0);

        output.toBlob((blob) => {
            if (!blob) return;

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;
            link.download =
                "AirLearn-Drawing-" + Date.now() + ".png";

            link.click();

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);

        }, "image/png");
    }
}