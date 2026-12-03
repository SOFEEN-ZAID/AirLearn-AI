
import cv2
import numpy as np
from shape_recognizer import ShapeRecognizer


class ShapeIntegration:

    def __init__(self):
        self.recognizer = ShapeRecognizer()
        self.detected_shapes = []

    def recognize_shapes(self, engine):

        engine.end_stroke()

        self.detected_shapes = self.recognizer.recognize(
            engine.canvas
        )

        return self.detected_shapes

    def correct_shapes(self, engine):

        engine.end_stroke()

        corrected, shapes = self.recognizer.correct_shapes(
            engine.canvas
        )

        if not shapes:
            return "No shapes detected"

        if not np.array_equal(corrected, engine.canvas):
            engine.save_state()
            engine.canvas = corrected

        self.detected_shapes = shapes

        names = [item["shape"] for item in shapes]

        return "Corrected: " + ", ".join(names)

    def draw_labels(self, frame):

        for item in self.detected_shapes:

            x, y, w, h = item["bounding_box"]

            cv2.rectangle(
                frame,
                (x, y),
                (x + w, y + h),
                (0, 255, 255),
                2
            )

            cv2.putText(
                frame,
                item["shape"],
                (x, max(100, y - 10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 255),
                2
            )

        return frame
