const COLORS = [
    { id: "pink", color: "#f472b6" },
    { id: "blue", color: "#38bdf8" },
    { id: "green", color: "#34d399" },
    { id: "yellow", color: "#fbbf24" },
    { id: "red", color: "#ef4444" },
    { id: "white", color: "#ffffff" },
];

const TOOLS = [
    { id: "pen", label: "PEN" },
    { id: "eraser", label: "ERASE" },
    { id: "smaller", label: "SIZE -" },
    { id: "larger", label: "SIZE +" },
    { id: "undo", label: "UNDO" },
    { id: "clear", label: "CLEAR" },
    { id: "save", label: "SAVE" },
];

export class VirtualToolbar {
    getButtons(canvas) {
        const buttons = [];

        const gap = canvas.width * 0.008;
        const margin = canvas.width * 0.015;

        const width =
            (canvas.width - margin * 2 - gap * 5) / 6;

        const toolWidth =
            (canvas.width - margin * 2 - gap * 6) / 7;

        const height = canvas.height * 0.075;

        COLORS.forEach((item, i) => {
            buttons.push({
                ...item,
                x: margin + i * (width + gap),
                y: margin,
                width,
                height,
            });
        });

        TOOLS.forEach((item, i) => {
            buttons.push({
                ...item,
                x: margin + i * (toolWidth + gap),
                y: margin + height + gap,
                width: toolWidth,
                height,
            });
        });

        return buttons;
    }

    hitTest(canvas, point) {
        return this.getButtons(canvas).find(
            (button) =>
            point.x >= button.x &&
            point.x <= button.x + button.width &&
            point.y >= button.y &&
            point.y <= button.y + button.height
        );
    }

    contains(canvas, point) {
        const buttons = this.getButtons(canvas);
        const last = buttons[buttons.length - 1];

        return point.y <= last.y + last.height + 8;
    }

    draw(canvas, selectedColor, tool, target, progress) {
        const ctx = canvas.getContext("2d");

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        const buttons = this.getButtons(canvas);

        for (const button of buttons) {
            const selected =
                button.color === selectedColor &&
                tool === "pen";

            const activeTool = button.id === tool;

            ctx.fillStyle =
                button.id === "clear" ?
                "#b91c1c" :
                button.color || "#252b3c";

            ctx.fillRect(
                button.x,
                button.y,
                button.width,
                button.height
            );

            ctx.strokeStyle =
                selected || activeTool ?
                "#ffffff" :
                "#64748b";

            ctx.lineWidth =
                selected || activeTool ? 4 : 1;

            ctx.strokeRect(
                button.x,
                button.y,
                button.width,
                button.height
            );

            if (button.label) {
                ctx.fillStyle = "#ffffff";

                ctx.font =
                    "bold " +
                    Math.max(12, canvas.width * 0.016) +
                    "px Arial";

                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                ctx.fillText(
                    button.label,
                    button.x + button.width / 2,
                    button.y + button.height / 2
                );
            }

            if (target === button.id) {
                ctx.strokeStyle = "#34d399";
                ctx.lineWidth = 5;

                ctx.strokeRect(
                    button.x,
                    button.y,
                    button.width,
                    button.height
                );

                ctx.fillStyle = "#34d399";

                ctx.fillRect(
                    button.x,
                    button.y + button.height - 5,
                    button.width * progress,
                    5
                );
            }
        }
    }
}