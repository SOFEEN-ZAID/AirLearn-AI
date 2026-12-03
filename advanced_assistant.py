
import random
from voice_integration import VoiceIntegration


class AdvancedAssistant(VoiceIntegration):

    def __init__(self):

        super().__init__()

        self.drawing_enabled = True

        self.quiz_active = False
        self.quiz_question = None
        self.quiz_answer = None

        self.quiz_score = 0
        self.quiz_total = 0

        self.read_learning_aloud = True

    def generate_learning(self, action):

        message = super().generate_learning(action)

        result_keys = {
            "SUMMARIZE_NOTES": "summary",
            "KEY_POINTS": "key_points",
            "STUDY_QUESTIONS": "questions",
            "FLASHCARDS": "flashcards",
            "GENERATE_QUIZ": "quiz"
        }

        if message == "Your learning material is ready.":

            key = result_keys.get(action)

            result = self.learning_results.get(key)

            if result and self.read_learning_aloud:

                self.speech.speak(result)

        return message

    def start_math_quiz(self):

        self.quiz_active = True

        first = random.randint(2, 20)
        second = random.randint(2, 12)

        operator = random.choice(["+", "-", "*"])

        if operator == "+":

            answer = first + second
            spoken_operator = "plus"

        elif operator == "-":

            answer = first - second
            spoken_operator = "minus"

        else:

            answer = first * second
            spoken_operator = "multiplied by"

        self.quiz_question = (
            f"{first} {operator} {second}"
        )

        self.quiz_answer = answer

        print("\nMATHEMATICS QUIZ")
        print("Question:", self.quiz_question)

        print(
            f"Score: {self.quiz_score}/{self.quiz_total}"
        )

        return self.respond(
            f"What is {first} "
            f"{spoken_operator} {second}?"
        )

    def check_quiz_answer(self):

        if not self.quiz_active:

            return self.respond(
                "Start a mathematics quiz first."
            )

        print("\nQuestion:", self.quiz_question)

        answer = input(
            "Enter your answer: "
        ).strip()

        try:

            answer = int(answer)

        except ValueError:

            return self.respond(
                "Please enter a valid whole number."
            )

        self.quiz_total += 1

        if answer == self.quiz_answer:

            self.quiz_score += 1

            message = "Correct answer. Well done."

        else:

            message = (
                f"The correct answer is "
                f"{self.quiz_answer}."
            )

        self.quiz_active = False

        score = (
            f"Your score is {self.quiz_score} "
            f"out of {self.quiz_total}."
        )

        print(message)
        print(score)

        return self.respond(
            message + " " + score
        )

    def give_example(self):

        first = random.randint(2, 12)
        second = random.randint(2, 12)

        answer = first * second

        explanation = (
            f"For example, {first} multiplied "
            f"by {second} equals {answer}. "
            f"This means adding {first} "
            f"a total of {second} times."
        )

        print("\nPRACTICE EXAMPLE")
        print(explanation)

        return self.respond(explanation)

    def execute(self, action, board, shapes, math_ai):

        if action == "START_DRAWING":

            self.drawing_enabled = True

            return self.respond(
                "Drawing enabled."
            )

        elif action == "STOP_DRAWING":

            self.drawing_enabled = False

            board.engine.end_stroke()

            return self.respond(
                "Drawing paused."
            )

        elif action == "START_QUIZ":

            return self.start_math_quiz()

        elif action == "CHECK_ANSWER":

            return self.check_quiz_answer()

        elif action == "GIVE_EXAMPLE":

            return self.give_example()

        elif action == "REPEAT_EXPLANATION":

            result = math_ai.solution

            if result and result.get("explanation"):

                return self.respond(
                    result["explanation"]
                )

            return self.respond(
                math_ai.explain()
            )

        elif action == "STATUS":

            status = (
                "AirLearn AI is running. "
                f"Drawing is "
                f"{'enabled' if self.drawing_enabled else 'paused'}. "
                f"Current lesson contains "
                f"{len(self.notes.notes)} notes. "
                f"Your mathematics quiz score is "
                f"{self.quiz_score} out of "
                f"{self.quiz_total}."
            )

            return self.respond(status)

        return super().execute(
            action,
            board,
            shapes,
            math_ai
        )
