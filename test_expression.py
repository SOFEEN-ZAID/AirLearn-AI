
import cv2
import numpy as np

from expression_recognizer import ExpressionRecognizer


engine = ExpressionRecognizer()

examples = [
    "5+7",
    "25-9",
    "12*8",
    "144/12",
    "25+15",
    "100/4"
]

correct = 0

print("=" * 50)
print("AirLearn AI - Expression Recognition")
print("=" * 50)

for expression in examples:

    canvas = np.zeros(
        (720, 1280, 3),
        dtype=np.uint8
    )

    x = 70

    for character in expression:

        if character in engine.symbols.symbols:

            template = engine.symbols.create_template(
                character,
                thickness=7
            )

            template = cv2.resize(
                template,
                (140, 140)
            )

            region = canvas[
                260:400,
                x:x+140
            ]

            region[template > 0] = (255, 0, 255)

        else:

            cv2.putText(
                canvas,
                character,
                (x, 400),
                cv2.FONT_HERSHEY_SIMPLEX,
                5,
                (255, 0, 255),
                12,
                cv2.LINE_AA
            )

        x += 190

    result = engine.recognize(canvas)

    if result is None:

        print("Recognition failed")
        continue

    recognized = result["expression"]

    if recognized == expression:
        correct += 1

    print("\nActual:", expression)
    print("Recognized:", recognized)

    display = engine.draw_results(
        canvas.copy(),
        result
    )

    cv2.putText(
        display,
        "Recognized: " + recognized,
        (50, 550),
        cv2.FONT_HERSHEY_SIMPLEX,
        1.3,
        (0, 255, 255),
        2
    )

    cv2.imshow(
        "AirLearn AI - Mathematics",
        display
    )

    print("Press any key to review expression")
    cv2.waitKey(0)

    confirmed = input(
        "Press Enter to accept or type correction: "
    ).strip()

    if not confirmed:
        confirmed = recognized

    solution = engine.solve_confirmed(confirmed)

    if solution["success"]:

        print("Answer:", solution["answer"])

    else:

        print("Error:", solution["error"])

cv2.destroyAllWindows()

print("=" * 50)
print(f"Correct recognition: {correct}/{len(examples)}")
print("EXPRESSION RECOGNITION TEST COMPLETED")
print("=" * 50)
