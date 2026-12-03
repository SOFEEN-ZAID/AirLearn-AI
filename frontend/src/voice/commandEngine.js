const COMMANDS = {
    START_CAMERA: [
        "start camera",
        "open camera",
        "turn on camera",
        "start ai camera",
    ],

    STOP_CAMERA: [
        "stop camera",
        "close camera",
        "turn off camera",
    ],

    PINK: [
        "pink",
        "select pink",
        "pink colour",
        "pink color",
    ],

    BLUE: [
        "blue",
        "select blue",
        "blue colour",
        "blue color",
    ],

    GREEN: [
        "green",
        "select green",
        "green colour",
        "green color",
    ],

    YELLOW: [
        "yellow",
        "select yellow",
        "yellow colour",
        "yellow color",
    ],

    RED: [
        "red",
        "select red",
        "red colour",
        "red color",
    ],

    WHITE: [
        "white",
        "select white",
        "white colour",
        "white color",
    ],

    PEN: [
        "select pen",
        "pen mode",
        "drawing mode",
    ],

    ERASER: [
        "eraser",
        "select eraser",
        "eraser mode",
    ],

    INCREASE_BRUSH: [
        "increase brush size",
        "increase brush",
        "bigger brush",
    ],

    DECREASE_BRUSH: [
        "decrease brush size",
        "decrease brush",
        "smaller brush",
    ],

    UNDO: [
        "undo",
        "undo drawing",
        "undo last stroke",
    ],

    CLEAR: [
        "clear",
        "clear board",
        "clear drawing",
        "clear canvas",
    ],

    CONFIRM_CLEAR: [
        "confirm clear",
        "yes clear",
        "confirm deletion",
    ],

    CANCEL_CLEAR: [
        "cancel clear",
        "cancel deletion",
        "cancel",
    ],

    SAVE: [
        "save",
        "save drawing",
        "download drawing",
        "download image",
    ],

    PAUSE: [
        "pause drawing",
        "stop drawing",
        "pause",
    ],

    RESUME: [
        "resume drawing",
        "start drawing",
        "resume",
    ],

    DASHBOARD: [
        "open dashboard",
        "go to dashboard",
    ],

    WHITEBOARD: [
        "open whiteboard",
        "open smart whiteboard",
    ],

    MATH: [
        "open math solver",
        "open mathematics",
    ],

    TUTOR: [
        "open ai tutor",
        "open tutor",
    ],

    NOTES: [
        "open notes",
        "open smart notes",
        "start taking notes",
    ],

    LEARNING: [
        "open learning studio",
    ],

    QUIZ: [
        "open quiz",
        "open quiz centre",
        "open quiz center",
    ],

    ANALYTICS: [
        "open analytics",
        "open learning analytics",
    ],

    REPORTS: [
        "open reports",
        "open pdf reports",
    ],

    HELP: [
        "help",
        "show commands",
        "voice commands",
    ],

    STATUS: [
        "status",
        "system status",
        "camera status",
    ],
};

export class CommandEngine {
    normalize(text) {
        return String(text)
            .toLowerCase()
            .replace(/[^\w\s]/g, "")
            .replace(/\bplease\b/g, "")
            .replace(/\bairlearn\b/g, "")
            .replace(/\s+/g, " ")
            .trim();
    }

    recognize(text) {
        const input = this.normalize(text);

        for (const [action, phrases] of Object.entries(COMMANDS)) {
            if (phrases.includes(input)) {
                return action;
            }
        }

        const colourMatch = input.match(
            /^(?:select|choose|change to|set colour to|set color to) (pink|blue|green|yellow|red|white)(?: colour| color)?$/
        );

        if (colourMatch) {
            return colourMatch[1].toUpperCase();
        }

        return "UNKNOWN";
    }
}