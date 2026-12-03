
import cv2
import numpy as np
import math


class ShapeRecognizer:

    def recognize(self, canvas):

        gray = cv2.cvtColor(
            canvas, cv2.COLOR_BGR2GRAY
        )

        mask = np.uint8(gray > 0) * 255

        kernel = np.ones((5, 5), np.uint8)

        mask = cv2.morphologyEx(
            mask,
            cv2.MORPH_CLOSE,
            kernel
        )

        contours, _ = cv2.findContours(
            mask,
            cv2.RETR_EXTERNAL,
            cv2.CHAIN_APPROX_SIMPLE
        )

        shapes = []

        for contour in contours:

            area = cv2.contourArea(contour)

            if area < 500:
                continue

            perimeter = cv2.arcLength(
                contour, True
            )

            if perimeter == 0:
                continue

            approx = cv2.approxPolyDP(
                contour,
                0.025 * perimeter,
                True
            )

            vertices = len(approx)

            x, y, w, h = cv2.boundingRect(
                approx
            )

            aspect_ratio = w / max(h, 1)

            circularity = (
                4 * math.pi * area /
                (perimeter ** 2)
            )

            shape = "Unknown"

            if vertices == 3:

                shape = "Triangle"

            elif vertices == 4:

                if 0.85 <= aspect_ratio <= 1.15:
                    shape = "Square"
                else:
                    shape = "Rectangle"

            elif vertices == 5:

                shape = "Pentagon"

            elif vertices == 6:

                shape = "Hexagon"

            elif circularity > 0.78:

                shape = "Circle"

            elif vertices >= 7:

                shape = "Oval"

            if shape == "Unknown":
                continue

            shapes.append({
                "shape": shape,
                "vertices": vertices,
                "area": round(area, 2),
                "circularity": round(
                    circularity, 3
                ),
                "bounding_box": (x, y, w, h),
                "points": approx,
                "contour": contour
            })

        return shapes

    def correct_shapes(self, canvas):

        shapes = self.recognize(canvas)

        corrected = canvas.copy()

        for item in shapes:

            shape = item["shape"]

            x, y, w, h = item["bounding_box"]

            color = (0, 255, 0)
            thickness = 5

            # Remove original shape
            cv2.drawContours(
                corrected,
                [item["contour"]],
                -1,
                (0, 0, 0),
                cv2.FILLED
            )

            if shape == "Circle":

                center = (
                    x + w // 2,
                    y + h // 2
                )

                radius = (w + h) // 4

                cv2.circle(
                    corrected,
                    center,
                    radius,
                    color,
                    thickness
                )

            elif shape == "Rectangle":

                cv2.rectangle(
                    corrected,
                    (x, y),
                    (x + w, y + h),
                    color,
                    thickness
                )

            elif shape == "Square":

                side = min(w, h)

                cx = x + w // 2
                cy = y + h // 2

                cv2.rectangle(
                    corrected,
                    (cx - side // 2,
                     cy - side // 2),
                    (cx + side // 2,
                     cy + side // 2),
                    color,
                    thickness
                )

            elif shape == "Triangle":

                points = np.array([
                    [x + w // 2, y],
                    [x, y + h],
                    [x + w, y + h]
                ], dtype=np.int32)

                cv2.polylines(
                    corrected,
                    [points],
                    True,
                    color,
                    thickness
                )

            elif shape == "Oval":

                cv2.ellipse(
                    corrected,
                    (x + w // 2, y + h // 2),
                    (w // 2, h // 2),
                    0,
                    0,
                    360,
                    color,
                    thickness
                )

            else:

                cv2.polylines(
                    corrected,
                    [item["points"]],
                    True,
                    color,
                    thickness
                )

        return corrected, shapes
