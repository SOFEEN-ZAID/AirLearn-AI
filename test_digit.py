
import cv2
import numpy as np

from digit_recognizer import DigitRecognizer


recognizer = DigitRecognizer()

print("=" * 50)
print("AirLearn AI - Digit Recognition Test")
print("=" * 50)

for number in range(10):

    canvas = np.zeros(
        (720, 1280, 3),
        dtype=np.uint8
    )

    cv2.putText(
        canvas,
        str(number),
        (450, 450),
        cv2.FONT_HERSHEY_SIMPLEX,
        10,
        (255, 0, 255),
        20,
        cv2.LINE_AA
    )

    result = recognizer.predict(canvas)

    if result is None:
        print("No digit detected")
        continue

    print(
        f"Actual: {number} | "
        f"Predicted: {result['digit']} | "
        f"Confidence: {result['confidence']:.2f}%"
    )

print("=" * 50)
print("DIGIT RECOGNITION TEST COMPLETED")
print("=" * 50)
