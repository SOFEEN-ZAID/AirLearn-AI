
import cv2
import numpy as np

from digit_recognizer import DigitRecognizer
from symbol_recognizer import SymbolRecognizer
from math_engine import MathEngine


class ExpressionRecognizer:

    def __init__(self):

        self.digits = DigitRecognizer()
        self.symbols = SymbolRecognizer()
        self.math = MathEngine()

    def segment(self, canvas):

        mask = (
            np.any(canvas != 0, axis=2)
            .astype(np.uint8) * 255
        )

        occupied = np.any(mask > 0, axis=0)

        regions = []
        start = None

        for x, active in enumerate(occupied):

            if active and start is None:
                start = x

            elif not active and start is not None:
                regions.append((start, x))
                start = None

        if start is not None:
            regions.append((start, mask.shape[1]))

        segments = []

        for left, right in regions:

            region = mask[:, left:right]

            points = cv2.findNonZero(region)

            if points is None:
                continue

            x, y, w, h = cv2.boundingRect(points)

            if cv2.countNonZero(region) < 30:
                continue

            crop = canvas[
                y:y+h,
                left+x:left+x+w
            ].copy()

            segments.append({
                "image": crop,
                "box": (left+x, y, w, h)
            })

        return segments

    def classify(self, segment):

        image = segment["image"]

        symbol = self.symbols.recognize(image)
        digit = self.digits.predict(image)

        x, y, w, h = segment["box"]

        ratio = w / max(h, 1)

        use_symbol = False

        if symbol is not None:

            if symbol["symbol"] in ["-", "="]:

                use_symbol = (
                    ratio > 1.5
                    and symbol["score"] >= 65
                )

            elif symbol["score"] >= 85:

                use_symbol = True

        if use_symbol:

            character = symbol["symbol"]

            if character == "÷":
                character = "/"

            return {
                "character": character,
                "score": symbol["score"],
                "type": "Operator",
                "box": segment["box"]
            }

        if digit is not None:

            return {
                "character": str(digit["digit"]),
                "score": digit["confidence"],
                "type": "Digit",
                "box": segment["box"]
            }

        return {
            "character": "?",
            "score": 0,
            "type": "Unknown",
            "box": segment["box"]
        }

    def recognize(self, canvas):

        segments = self.segment(canvas)

        if not segments:
            return None

        characters = []

        for segment in segments:

            result = self.classify(segment)
            characters.append(result)

        expression = "".join(
            item["character"]
            for item in characters
        )

        return {
            "expression": expression,
            "characters": characters,
            "requires_review": True
        }

    def solve_confirmed(self, expression):

        return self.math.solve(expression)

    def draw_results(self, frame, result):

        if result is None:
            return frame

        for item in result["characters"]:

            x, y, w, h = item["box"]

            color = (
                (0, 255, 0)
                if item["type"] == "Digit"
                else (0, 255, 255)
            )

            cv2.rectangle(
                frame,
                (x, y),
                (x+w, y+h),
                color,
                2
            )

            cv2.putText(
                frame,
                item["character"],
                (x, max(30, y-10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.9,
                color,
                2
            )

        return frame
