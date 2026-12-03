
import cv2
import textwrap

from step_solver import StepSolver


class MathIntegration:

    def __init__(self):

        self.number_engine = None
        self.expression_engine = None
        self.tutor = None

        self.solver = StepSolver()

        self.number_result = None
        self.expression_result = None
        self.solution = None
        self.confirmed_expression = None

    def recognize_number(self, engine):

        engine.end_stroke()
        self.clear()

        if self.number_engine is None:

            from number_recognizer import NumberRecognizer

            self.number_engine = NumberRecognizer()

        self.number_result = self.number_engine.recognize(
            engine.canvas
        )

        if self.number_result is None:
            return "No number detected"

        return "Number: " + self.number_result["number"]

    def recognize_expression(self, engine):

        engine.end_stroke()
        self.clear()

        if self.expression_engine is None:

            from expression_recognizer import ExpressionRecognizer

            self.expression_engine = ExpressionRecognizer()

        self.expression_result = (
            self.expression_engine.recognize(
                engine.canvas
            )
        )

        if self.expression_result is None:
            return "No expression detected"

        expression = self.expression_result["expression"]

        print("\nRecognized expression:", expression)
        print("Review the expression in the terminal.")

        confirmed = input(
            "Enter to accept, type correction, "
            "or type cancel: "
        ).strip()

        if confirmed.lower() == "cancel":
            self.clear()
            return "Recognition cancelled"

        self.confirmed_expression = (
            confirmed or expression
        )

        self.solution = self.solver.solve(
            self.confirmed_expression
        )

        if not self.solution["success"]:

            return self.solution["error"]

        self.print_solution()

        return "Answer: " + self.solution["answer"]

    def explain(self):

        if not self.confirmed_expression:

            return "Recognize an expression using E first"

        if self.tutor is None:

            from ai_tutor import AITutor

            self.tutor = AITutor()

        print("\nGenerating AI explanation...")

        result = self.tutor.explain(
            self.confirmed_expression
        )

        if not result["success"]:
            return result["error"]

        self.solution = result

        print("\nAI TUTOR")
        print("=" * 50)
        print("Question:", result["question"])
        print("Answer:", result["answer"])
        print("Mode:", result["mode"])

        print("\nCalculated steps:")

        for i, step in enumerate(
            result["steps"], 1
        ):
            print(f"{i}. {step}")

        print("\nExplanation:")
        print(result["explanation"])

        print("\nAI explanations may contain errors.")

        return "Tutor explanation ready - see terminal"

    def print_solution(self):

        if not self.solution:
            return

        print("\nMATHEMATICS SOLUTION")
        print("=" * 50)

        for i, step in enumerate(
            self.solution["steps"], 1
        ):

            print(f"Step {i}: {step}")

        print("Answer:", self.solution["answer"])

    def draw(self, frame):

        if self.number_result is not None:

            frame = self.number_engine.draw_results(
                frame,
                self.number_result
            )

        if self.expression_result is not None:

            frame = self.expression_engine.draw_results(
                frame,
                self.expression_result
            )

        if self.solution and self.solution["success"]:

            cv2.rectangle(
                frame,
                (820, 145),
                (1265, 640),
                (25, 25, 25),
                cv2.FILLED
            )

            cv2.rectangle(
                frame,
                (820, 145),
                (1265, 640),
                (0, 200, 255),
                2
            )

            cv2.putText(
                frame,
                "AIRLEARN AI - MATH SOLVER",
                (835, 175),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.65,
                (0, 255, 255),
                2
            )

            lines = [
                "Question: " + self.confirmed_expression,
                "Answer: " + self.solution["answer"],
                "",
                "STEP-BY-STEP SOLUTION"
            ]

            for i, step in enumerate(
                self.solution["steps"], 1
            ):

                lines.append(f"{i}. {step}")

            y = 210

            for line in lines:

                wrapped = textwrap.wrap(
                    line,
                    width=42
                ) or [""]

                for part in wrapped:

                    if y > 585:
                        break

                    cv2.putText(
                        frame,
                        part,
                        (835, y),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.48,
                        (255, 255, 255),
                        1
                    )

                    y += 23

                if y > 585:
                    break

            cv2.putText(
                frame,
                "Full solution in terminal",
                (835, 610),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (0, 255, 0),
                1
            )

        return frame

    def clear(self):

        self.number_result = None
        self.expression_result = None
        self.solution = None
        self.confirmed_expression = None
