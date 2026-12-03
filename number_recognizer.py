
import cv2
import numpy as np

from digit_recognizer import DigitRecognizer


class NumberRecognizer:

    def __init__(self):

        self.recognizer = DigitRecognizer()

    def segment_digits(self, canvas):

        mask = np.any(canvas != 0, axis=2)
        mask = mask.astype(np.uint8) * 255

        # Find occupied columns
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

        digits = []

        for left, right in regions:

            region = mask[:, left:right]

            points = cv2.findNonZero(region)

            if points is None:
                continue

            x, y, w, h = cv2.boundingRect(points)

            if h < 20 or w * h < 100:
                continue

            crop = canvas[
                y:y+h,
                left+x:left+x+w
            ].copy()

            digits.append({
                "image": crop,
                "box": (left+x, y, w, h)
            })

        return digits

    def recognize(self, canvas):

        segments = self.segment_digits(canvas)

        if not segments:
            return None

        results = []

        for segment in segments:

            prediction = self.recognizer.predict(
                segment["image"]
            )

            if prediction is None:
                continue

            results.append({
                "digit": prediction["digit"],
                "confidence": prediction["confidence"],
                "box": segment["box"]
            })

        if not results:
            return None

        number = "".join(
            str(item["digit"])
            for item in results
        )

        confidence = float(np.mean([
            item["confidence"]
            for item in results
        ]))

        return {
            "number": number,
            "confidence": confidence,
            "total_digits": len(results),
            "digits": results
        }

    def draw_results(self, frame, result):

        if result is None:
            return frame

        for item in result["digits"]:

            x, y, w, h = item["box"]

            cv2.rectangle(
                frame,
                (x, y),
                (x+w, y+h),
                (0, 255, 0),
                2
            )

            label = (
                f"{item['digit']} "
                f"({item['confidence']:.0f}%)"
            )

            cv2.putText(
                frame,
                label,
                (x, max(100, y-10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.65,
                (0, 200, 0),
                2
            )

        return frame
