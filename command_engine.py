
import re
from difflib import get_close_matches


class CommandEngine:

    def __init__(self):

        self.commands = {

            # WHITEBOARD COMMANDS

            "clear board": "CLEAR",
            "undo": "UNDO",
            "redo": "REDO",
            "start drawing": "START_DRAWING",
            "stop drawing": "STOP_DRAWING",
            "enable eraser": "ERASER",
            "increase brush size": "BRUSH_UP",
            "decrease brush size": "BRUSH_DOWN",
            "save drawing": "SAVE_DRAWING",
            "hide results": "HIDE_RESULTS",

            # COLOUR AND BACKGROUND

            "change colour to red": "COLOR_RED",
            "change colour to blue": "COLOR_BLUE",
            "change colour to green": "COLOR_GREEN",
            "change colour to pink": "COLOR_PINK",
            "change colour to yellow": "COLOR_YELLOW",
            "enable whiteboard": "WHITEBOARD",
            "enable blackboard": "BLACKBOARD",
            "enable camera mode": "CAMERA_MODE",

            # AI RECOGNITION

            "recognize digit": "RECOGNIZE_DIGIT",
            "recognize number": "RECOGNIZE_NUMBER",
            "recognize expression": "RECOGNIZE_EXPRESSION",
            "recognize shape": "RECOGNIZE_SHAPE",
            "correct shape": "CORRECT_SHAPE",
            "read detected number": "READ_NUMBER",
            "show confidence": "SHOW_CONFIDENCE",

            # MATHEMATICS AND AI TUTOR

            "solve equation": "SOLVE_EQUATION",
            "show steps": "SHOW_STEPS",
            "explain answer": "EXPLAIN_ANSWER",
            "read answer": "READ_ANSWER",
            "read solution": "READ_SOLUTION",
            "explain again": "REPEAT_EXPLANATION",
            "ask tutor": "ASK_TUTOR",
            "give me an example": "GIVE_EXAMPLE",
            "start math quiz": "START_QUIZ",
            "check my answer": "CHECK_ANSWER",

            # SMART NOTES

            "start taking notes": "START_NOTES",
            "stop taking notes": "STOP_NOTES",
            "show notes": "SHOW_NOTES",
            "save notes": "SAVE_NOTES",
            "summarize notes": "SUMMARIZE_NOTES",
            "generate key points": "KEY_POINTS",
            "read my notes": "READ_NOTES",
            "export pdf": "EXPORT_PDF",
            "generate study questions": "STUDY_QUESTIONS",
            "create flashcards": "FLASHCARDS",

            # SYSTEM COMMANDS

            "stop speaking": "STOP_SPEAKING",
            "show commands": "SHOW_COMMANDS",
            "what can you do": "HELP",
            "show project status": "STATUS",
            "exit application": "EXIT"
        }

        self.aliases = {
            "clear whiteboard": "clear board",
            "erase everything": "clear board",
            "solve question": "solve equation",
            "solve this": "solve equation",
            "save image": "save drawing",
            "increase brush": "increase brush size",
            "decrease brush": "decrease brush size",
            "generate flashcards": "create flashcards",
            "make pdf": "export pdf",
            "save pdf": "export pdf",
            "read notes": "read my notes",
            "show help": "show commands",
            "close application": "exit application"
        }

        self.confirmation_actions = {
            "CLEAR",
            "EXIT"
        }

    def normalize(self, text):

        text = text.lower().strip()

        text = text.replace("color", "colour")
        text = text.replace("recognise", "recognize")
        text = text.replace("summarise", "summarize")
        text = text.replace("maths", "math")

        text = re.sub(r"[^a-z0-9\s]", "", text)
        text = re.sub(r"\s+", " ", text)

        return text.strip()

    def recognize(self, text):

        text = self.normalize(text)

        text = self.aliases.get(text, text)

        if text in self.commands:

            action = self.commands[text]

            return {
                "success": True,
                "command": text,
                "action": action,
                "match_type": "Exact",
                "requires_confirmation":
                    action in self.confirmation_actions
            }

        matches = get_close_matches(
            text,
            list(self.commands.keys()),
            n=1,
            cutoff=0.80
        )

        if matches:

            command = matches[0]

            return {
                "success": True,
                "command": command,
                "action": self.commands[command],
                "match_type": "Suggested",
                "requires_confirmation": True
            }

        return {
            "success": False,
            "error": "Command not recognized",
            "text": text
        }

    def get_commands(self):

        return list(self.commands.keys())

    def total_commands(self):

        return len(self.commands)
