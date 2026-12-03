
from voice_engine import VoiceEngine
from command_engine import CommandEngine
from speech_engine import SpeechEngine
from notes_engine import NotesEngine
from learning_engine import LearningEngine
from pdf_engine import PDFEngine


class VoiceIntegration:

    def __init__(self):

        self.voice = VoiceEngine()
        self.commands = CommandEngine()
        self.speech = SpeechEngine()
        self.notes = NotesEngine()
        self.learning = LearningEngine()
        self.pdf = PDFEngine()

        self.learning_results = {}
        self.last_message = ""
        self.exit_requested = False

    def respond(self, message):

        self.last_message = str(message)

        self.speech.speak(self.last_message)

        return self.last_message

    def listen_command(self):

        print("\nListening for your command...")

        result = self.voice.listen()

        if not result["success"]:
            return self.respond(result["error"])

        text = result["text"]

        print("You said:", text)

        command = self.commands.recognize(text)

        if not command["success"]:
            return self.respond("Command not recognized.")

        print("Command:", command["command"])

        if command.get("requires_confirmation"):

            confirm = input(
                "Confirm command? (yes/no): "
            ).strip().lower()

            if confirm != "yes":
                return self.respond("Command cancelled.")

        return command

    def dictate_note(self):

        if not self.notes.recording:

            return self.respond(
                "Start taking notes first."
            )

        print("Speak your lesson now.")

        result = self.voice.listen(
            timeout=10,
            phrase_limit=30
        )

        if not result["success"]:
            return self.respond(result["error"])

        print("Recognized:", result["text"])

        corrected = input(
            "Enter to accept, type correction, "
            "or type cancel: "
        ).strip()

        if corrected.lower() == "cancel":
            return self.respond("Note cancelled.")

        message = self.notes.add_note(
            corrected or result["text"]
        )

        self.learning_results.clear()

        return self.respond(message)

    def generate_learning(self, action):

        text = self.notes.get_notes()

        if not text:
            return self.respond("No notes available.")

        functions = {
            "SUMMARIZE_NOTES": (
                "summary", self.learning.summarize
            ),
            "KEY_POINTS": (
                "key_points", self.learning.key_points
            ),
            "STUDY_QUESTIONS": (
                "questions", self.learning.study_questions
            ),
            "FLASHCARDS": (
                "flashcards", self.learning.create_flashcards
            ),
            "GENERATE_QUIZ": (
                "quiz", self.learning.generate_quiz
            )
        }

        key, function = functions[action]

        print("Generating learning material...")

        result = function(text)

        if not result["success"]:
            return self.respond(result["error"])

        self.learning_results[key] = result["result"]

        print("\n" + "=" * 50)
        print(result["result"])
        print("=" * 50)
        print("Review AI content for accuracy.")

        return self.respond(
            "Your learning material is ready."
        )

    def export_report(self, math_ai):

        if self.notes.get_notes():

            path = self.pdf.export_learning(
                self.notes.title,
                self.notes.get_notes(),
                **self.learning_results
            )

        elif math_ai.solution and math_ai.solution.get(
            "success"
        ):

            result = math_ai.solution

            path = self.pdf.export_math(
                math_ai.confirmed_expression or "",
                result["answer"],
                result.get("steps", []),
                result.get("explanation", "")
            )

        else:

            return self.respond(
                "No notes or mathematical solution available."
            )

        print("PDF saved:", path)

        return self.respond("PDF exported successfully.")

    def execute(self, action, board, shapes, math_ai):

        engine = board.engine

        engine.end_stroke()

        if action == "CLEAR":

            engine.clear()
            shapes.detected_shapes = []
            math_ai.clear()

            return self.respond("Board cleared.")

        elif action == "UNDO":

            engine.undo()

            return self.respond("Undo completed.")

        elif action == "REDO":

            engine.redo()

            return self.respond("Redo completed.")

        elif action == "ERASER":

            board.selected_tool = "Eraser"

            return self.respond("Eraser enabled.")

        elif action.startswith("COLOR_"):

            color = action.split("_")[1].title()

            if color in board.colors:

                board.selected_tool = color
                board.draw_color = board.colors[color]

                return self.respond(
                    f"Colour changed to {color}."
                )

        elif action == "BRUSH_UP":

            engine.increase_brush()

            return self.respond(
                f"Brush size is {engine.brush_size}."
            )

        elif action == "BRUSH_DOWN":

            engine.decrease_brush()

            return self.respond(
                f"Brush size is {engine.brush_size}."
            )

        elif action == "SAVE_DRAWING":

            path = engine.save_image()

            print("Drawing saved:", path)

            return self.respond("Drawing saved.")

        elif action in [
            "WHITEBOARD", "BLACKBOARD", "CAMERA_MODE"
        ]:

            modes = {
                "WHITEBOARD": "Whiteboard",
                "BLACKBOARD": "Blackboard",
                "CAMERA_MODE": "Camera"
            }

            engine.background_mode = modes[action]

            return self.respond(
                f"{modes[action]} enabled."
            )

        elif action == "RECOGNIZE_NUMBER":

            return self.respond(
                math_ai.recognize_number(engine)
            )

        elif action == "RECOGNIZE_DIGIT":

            from digit_recognizer import DigitRecognizer

            recognizer = DigitRecognizer()

            result = recognizer.predict(engine.canvas)

            if result is None:
                return self.respond("No digit detected.")

            return self.respond(
                f"Detected digit is {result['digit']}. "
                f"Confidence is {result['confidence']:.1f} percent."
            )

        elif action in [
            "RECOGNIZE_EXPRESSION", "SOLVE_EQUATION"
        ]:

            return self.respond(
                math_ai.recognize_expression(engine)
            )

        elif action == "RECOGNIZE_SHAPE":

            results = shapes.recognize_shapes(engine)

            if not results:
                return self.respond("No shapes detected.")

            names = ", ".join(
                item["shape"] for item in results
            )

            return self.respond("Detected shapes: " + names)

        elif action == "CORRECT_SHAPE":

            return self.respond(
                shapes.correct_shapes(engine)
            )

        elif action == "HIDE_RESULTS":

            shapes.detected_shapes = []
            math_ai.clear()

            return self.respond("Results hidden.")

        elif action in [
            "EXPLAIN_ANSWER",
            "ASK_TUTOR",
            "REPEAT_EXPLANATION"
        ]:

            return self.respond(math_ai.explain())

        elif action in [
            "SHOW_STEPS", "READ_ANSWER", "READ_SOLUTION"
        ]:

            result = math_ai.solution

            if not result or not result.get("success"):

                return self.respond(
                    "Solve an equation first."
                )

            if action == "READ_ANSWER":

                return self.respond(
                    "The answer is " + str(result["answer"])
                )

            steps = result.get("steps", [])

            print("\n".join(steps))

            if action == "READ_SOLUTION":

                self.speech.speak_steps(steps)

            return self.respond(
                "The answer is " + str(result["answer"])
            )

        elif action == "READ_NUMBER":

            result = math_ai.number_result

            if not result:
                return self.respond("No number detected.")

            return self.respond(
                "Detected number is " + result["number"]
            )

        elif action == "SHOW_CONFIDENCE":

            result = math_ai.number_result

            if not result:

                return self.respond(
                    "Recognize a number first."
                )

            return self.respond(
                f"Confidence is "
                f"{result['confidence']:.1f} percent."
            )

        elif action == "START_NOTES":

            if self.notes.get_notes():

                confirm = input(
                    "Replace current notes? (yes/no): "
                ).strip().lower()

                if confirm != "yes":
                    return self.respond("Cancelled.")

            title = input("Enter lesson title: ").strip()

            self.learning_results.clear()

            return self.respond(
                self.notes.start_notes(
                    title or "Untitled Lesson"
                )
            )

        elif action == "STOP_NOTES":

            return self.respond(
                self.notes.stop_notes()
            )

        elif action == "SHOW_NOTES":

            print("\nLESSON:", self.notes.title)
            print(self.notes.get_notes())

            return self.respond(
                "Your notes are displayed in the terminal."
            )

        elif action == "READ_NOTES":

            return self.respond(
                self.notes.get_notes() or "No notes available."
            )

        elif action == "SAVE_NOTES":

            path = self.notes.save_notes()

            if path:

                print("Saved:", path)

                return self.respond("Notes saved.")

            return self.respond("No notes available.")

        elif action in [
            "SUMMARIZE_NOTES",
            "KEY_POINTS",
            "STUDY_QUESTIONS",
            "FLASHCARDS",
            "GENERATE_QUIZ"
        ]:

            return self.generate_learning(action)

        elif action == "EXPORT_PDF":

            return self.export_report(math_ai)

        elif action in ["SHOW_COMMANDS", "HELP"]:

            print("\nAVAILABLE VOICE COMMANDS")

            for command in self.commands.get_commands():
                print("-", command)

            return self.respond(
                "Voice commands displayed in the terminal."
            )

        elif action == "STATUS":

            return self.respond(
                "AirLearn AI is running. "
                "Whiteboard, recognition, mathematics, "
                "smart notes and PDF export are available."
            )

        elif action == "STOP_SPEAKING":

            self.speech.stop()

            return "Speech stopped."

        elif action == "EXIT":

            self.exit_requested = True

            return self.respond("Closing AirLearn AI.")

        return self.respond(
            "This command requires additional integration."
        )
