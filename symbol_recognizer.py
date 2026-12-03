
import cv2
import numpy as np


class SymbolRecognizer:

    def __init__(self):

        self.symbols = ["+", "-", "*", "/", "=", "÷"]
        self.templates = {}

        for symbol in self.symbols:

            self.templates[symbol] = []

            for thickness in [3, 5, 7, 9]:

                image = self.create_template(
                    symbol, thickness
                )

                self.templates[symbol].append(
                    self.preprocess(image)
                )

    def create_template(self, symbol, thickness):

        image = np.zeros((100, 100), dtype=np.uint8)

        def line(a, b):
            cv2.line(image, a, b, 255, thickness)

        if symbol == "+":

            line((20, 50), (80, 50))
            line((50, 20), (50, 80))

        elif symbol == "-":

            line((20, 50), (80, 50))

        elif symbol == "*":

            line((25, 25), (75, 75))
            line((25, 75), (75, 25))

        elif symbol == "/":

            line((25, 80), (75, 20))

        elif symbol == "=":

            line((20, 35), (80, 35))
            line((20, 65), (80, 65))

        elif symbol == "÷":

            line((20, 50), (80, 50))

            cv2.circle(
                image, (50, 25),
                thickness // 2 + 2, 255, -1
            )

            cv2.circle(
                image, (50, 75),
                thickness // 2 + 2, 255, -1
            )

        return image

    def preprocess(self, image):

        if image.ndim == 3:

            image = (
                np.any(image != 0, axis=2)
                .astype(np.uint8) * 255
            )

        else:

            image = (
                (image > 0).astype(np.uint8) * 255
            )

        points = cv2.findNonZero(image)

        if points is None:
            return None

        x, y, w, h = cv2.boundingRect(points)

        cropped = image[y:y+h, x:x+w]

        scale = 48 / max(w, h)

        new_w = max(1, round(w * scale))
        new_h = max(1, round(h * scale))

        resized = cv2.resize(
            cropped,
            (new_w, new_h),
            interpolation=cv2.INTER_AREA
        )

        output = np.zeros(
            (64, 64), dtype=np.uint8
        )

        offset_x = (64 - new_w) // 2
        offset_y = (64 - new_h) // 2

        output[
            offset_y:offset_y+new_h,
            offset_x:offset_x+new_w
        ] = resized

        return output.astype(np.float32) / 255.0

    def similarity(self, image, template):

        image = cv2.GaussianBlur(image, (5, 5), 0)

        template = cv2.GaussianBlur(
            template, (5, 5), 0
        )

        numerator = np.sum(image * template)

        denominator = (
            np.linalg.norm(image) *
            np.linalg.norm(template)
        )

        if denominator == 0:
            return 0.0

        return float(numerator / denominator)

    def recognize(self, image):

        processed = self.preprocess(image)

        if processed is None:
            return None

        scores = {}

        for symbol, templates in self.templates.items():

            scores[symbol] = max(
                self.similarity(processed, template)
                for template in templates
            )

        best_symbol = max(scores, key=scores.get)

        score = scores[best_symbol] * 100

        return {
            "symbol": best_symbol,
            "score": score,
            "accepted": score >= 65,
            "all_scores": scores
        }
