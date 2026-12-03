
import cv2
import numpy as np

from shape_recognizer import ShapeRecognizer


canvas = np.zeros(
    (720, 1280, 3),
    dtype=np.uint8
)

color = (255, 255, 255)

# Circle
cv2.circle(
    canvas, (200, 250), 90, color, 5
)

# Rectangle
cv2.rectangle(
    canvas, (400, 150),
    (650, 300), color, 5
)

# Triangle
triangle = np.array([
    [850, 130],
    [750, 320],
    [950, 320]
], dtype=np.int32)

cv2.polylines(
    canvas, [triangle], True, color, 5
)

# Square
cv2.rectangle(
    canvas, (450, 420),
    (620, 590), color, 5
)

recognizer = ShapeRecognizer()

corrected, shapes = recognizer.correct_shapes(
    canvas
)

print("=" * 40)
print("AIRLEARN AI - SHAPE RECOGNITION")
print("=" * 40)

for item in shapes:

    print("Detected:", item["shape"])

    x, y, w, h = item["bounding_box"]

    cv2.putText(
        corrected,
        item["shape"],
        (x, max(y - 15, 20)),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (0, 255, 255),
        2
    )

expected = [
    "Circle", "Rectangle",
    "Triangle", "Square"
]

detected = [item["shape"] for item in shapes]

assert sorted(detected) == sorted(expected), detected

print("Total shapes:", len(shapes))
print("SHAPE RECOGNITION: SUCCESS")

cv2.imshow("Original Shapes", canvas)
cv2.imshow("Recognized Shapes", corrected)

cv2.waitKey(0)
cv2.destroyAllWindows()
