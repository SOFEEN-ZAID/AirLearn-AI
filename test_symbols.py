
import cv2

from symbol_recognizer import SymbolRecognizer


recognizer = SymbolRecognizer()

correct = 0

print("=" * 50)
print("AirLearn AI - Symbol Recognition")
print("=" * 50)

for symbol in recognizer.symbols:

    image = recognizer.create_template(
        symbol, thickness=6
    )

    result = recognizer.recognize(image)

    if result is None:

        print("Recognition failed")
        continue

    predicted = result["symbol"]

    if predicted == symbol and result["accepted"]:
        correct += 1

    print(
        f"Actual: {symbol} | "
        f"Predicted: {predicted} | "
        f"Similarity: {result['score']:.2f}%"
    )

    display = cv2.resize(image, (400, 400))

    cv2.imshow(
        "AirLearn AI - Symbol Test",
        display
    )

    print("Press any key for next symbol")

    cv2.waitKey(0)

cv2.destroyAllWindows()

print("=" * 50)

print(
    f"Correct: {correct}/"
    f"{len(recognizer.symbols)}"
)

print("SYMBOL RECOGNITION TEST COMPLETED")

print("=" * 50)
