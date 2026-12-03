
import cv2
import numpy as np

from number_recognizer import NumberRecognizer


recognizer = NumberRecognizer()

examples = [
    "25",
    "123",
    "456",
    "2026",
    "9876"
]

correct = 0

print("=" * 50)
print("AirLearn AI - Multiple Digit Recognition")
print("=" * 50)

for number in examples:

    canvas = np.zeros(
        (720, 1280, 3),
        dtype=np.uint8
    )

    x = 100

    for digit in number:

        cv2.putText(
            canvas,
            digit,
            (x, 420),
            cv2.FONT_HERSHEY_SIMPLEX,
            7,
            (255, 0, 255),
            16,
            cv2.LINE_AA
        )

        x += 230

    result = recognizer.recognize(canvas)

    if result is not None:

        if result["number"] == number:
            correct += 1

        print(
            f"Actual: {number} | "
            f"Predicted: {result['number']} | "
            f"Confidence: {result['confidence']:.2f}%"
        )

        display = recognizer.draw_results(
            canvas.copy(),
            result
        )

        cv2.putText(
            display,
            f"Recognized: {result['number']}",
            (50, 600),
            cv2.FONT_HERSHEY_SIMPLEX,
            1.5,
            (0, 255, 255),
            3
        )

        cv2.imshow(
            "AirLearn AI - Number Recognition",
            display
        )

        print("Press any key for next test")
        cv2.waitKey(0)

    else:
        print("Recognition failed:", number)

cv2.destroyAllWindows()

print("=" * 50)
print(f"Correct predictions: {correct}/{len(examples)}")
print("NUMBER RECOGNITION TEST COMPLETED")
print("=" * 50)
