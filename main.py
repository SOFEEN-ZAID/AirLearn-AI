
import cv2
import time
import numpy as np

from hand_tracker import HandTracker
from whiteboard import Whiteboard
from gesture_engine import GestureEngine
from shape_integration import ShapeIntegration
from math_integration import MathIntegration
from advanced_assistant import AdvancedAssistant


def main():

    camera = cv2.VideoCapture(0)

    if not camera.isOpened():
        print("Error: Camera not available.")
        return

    camera.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    camera.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    tracker = HandTracker()
    board = Whiteboard()
    gestures = GestureEngine()
    shapes = ShapeIntegration()
    math_ai = MathIntegration()
    assistant = AdvancedAssistant()

    digit_recognizer = None
    digit_result = None

    labeled_canvas = None
    digit_canvas = None
    math_canvas = None

    notification = ""
    notification_until = 0

    previous_time = time.perf_counter()

    window_name = "AirLearn AI - Intelligent Whiteboard"

    print("=" * 60)
    print("AIRLEARN AI - INTELLIGENT LEARNING PLATFORM")
    print("=" * 60)

    print("""
KEYBOARD CONTROLS

D : Recognize digit
M : Recognize number
E : Recognize mathematical expression
T : AI tutor
H : Recognize shapes
G : Correct shapes
N : Hide recognition results

V : Activate voice command
J : Dictate lesson notes
K : Generate AI quiz

U : Undo
R : Redo
B : Change background
+ : Increase brush size
- : Decrease brush size
S : Save drawing
C : Clear board
Q : Exit

Voice recognition uses Google's online service.
Avoid dictating private information.
""")

    assistant.speech.welcome()

    def clear_results():

        nonlocal digit_result
        nonlocal digit_canvas
        nonlocal labeled_canvas
        nonlocal math_canvas

        digit_result = None
        digit_canvas = None
        labeled_canvas = None
        math_canvas = None

        shapes.detected_shapes = []
        math_ai.clear()

    try:

        while True:

            success, frame = camera.read()

            if not success:
                print("Camera frame unavailable.")
                break

            frame = cv2.flip(frame, 1)
            frame = cv2.resize(frame, (1280, 720))

            frame = tracker.find_hands(
                frame,
                draw=True
            )

            landmarks = tracker.get_landmarks(frame)

            gesture = gestures.recognize(landmarks)

            if gesture == "Draw":
                
                if assistant.drawing_enabled:
                    fingers = [1, 0, 0, 0]
                
                else:
                    fingers = [0, 0, 0, 0]

            elif gesture == "Select":

                fingers = [1, 1, 0, 0]

            else:

                fingers = [0, 0, 0, 0]

            frame = board.process(
                frame,
                landmarks,
                fingers
            )

            canvas = board.engine.canvas

            if labeled_canvas is not None:

                if not np.array_equal(
                    labeled_canvas, canvas
                ):

                    shapes.detected_shapes = []
                    labeled_canvas = None

            if digit_canvas is not None:

                if not np.array_equal(
                    digit_canvas, canvas
                ):

                    digit_result = None
                    digit_canvas = None

            if math_canvas is not None:

                if not np.array_equal(
                    math_canvas, canvas
                ):

                    math_ai.clear()
                    math_canvas = None

            if board.mode == "Drawing":

                clear_results()

            frame = shapes.draw_labels(frame)
            frame = math_ai.draw(frame)

            # CNN digit recognition panel

            if digit_result is not None:

                cv2.rectangle(
                    frame,
                    (970, 150),
                    (1260, 475),
                    (25, 25, 25),
                    -1
                )

                cv2.rectangle(
                    frame,
                    (970, 150),
                    (1260, 475),
                    (0, 220, 255),
                    2
                )

                cv2.putText(
                    frame,
                    "CNN RECOGNITION",
                    (985, 180),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.65,
                    (0, 220, 255),
                    2
                )

                preview = cv2.resize(
                    digit_result["image"],
                    (112, 112)
                )

                preview = cv2.cvtColor(
                    preview,
                    cv2.COLOR_GRAY2BGR
                )

                frame[200:312, 1059:1171] = preview

                cv2.putText(
                    frame,
                    f"Digit: {digit_result['digit']}",
                    (990, 350),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    1,
                    (255, 255, 255),
                    2
                )

                confidence = digit_result["confidence"]

                cv2.putText(
                    frame,
                    f"Confidence: {confidence:.1f}%",
                    (990, 390),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.65,
                    (255, 255, 255),
                    2
                )

                cv2.rectangle(
                    frame,
                    (990, 410),
                    (1240, 430),
                    (65, 65, 65),
                    -1
                )

                bar_width = int(
                    250 * confidence / 100
                )

                cv2.rectangle(
                    frame,
                    (990, 410),
                    (990 + bar_width, 430),
                    (0, 220, 0),
                    -1
                )

                if confidence < 80:

                    cv2.putText(
                        frame,
                        "Low confidence - review",
                        (985, 455),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.55,
                        (0, 165, 255),
                        1
                    )

            # Gesture actions

            action = gestures.get_action(gesture)

            if action == "Increase Brush":

                board.engine.increase_brush()

                notification = "Brush size increased"

                notification_until = (
                    time.perf_counter() + 2
                )

            elif action == "Decrease Brush":

                board.engine.decrease_brush()

                notification = "Brush size decreased"

                notification_until = (
                    time.perf_counter() + 2
                )

            elif action == "Save":

                try:

                    path = board.engine.save_image()

                    print("Drawing saved:", path)

                    notification = "Drawing saved"

                except Exception as error:

                    notification = str(error)

                notification_until = (
                    time.perf_counter() + 2
                )

            # FPS calculation

            current_time = time.perf_counter()

            fps = 1 / max(
                current_time - previous_time,
                0.0001
            )

            previous_time = current_time

            # Bottom dashboard

            cv2.rectangle(
                frame,
                (0, 660),
                (1280, 720),
                (20, 20, 20),
                -1
            )

            dashboard = [
                ("AirLearn AI", 15),
                (f"Gesture: {gesture}", 190),
                (f"Tool: {board.selected_tool}", 480),
                (f"Brush: {board.engine.brush_size}", 690),
                (board.engine.background_mode, 850),
                (f"FPS: {fps:.0f}", 1130)
            ]

            for text, x in dashboard:

                cv2.putText(
                    frame,
                    text,
                    (x, 682),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.55,
                    (255, 255, 255),
                    1
                )

            controls = (
                "V: Voice | J: Notes | K: Quiz | "
                "D: Digit | M: Number | E: Math | "
                "T: Tutor | H: Shape | G: Correct | "
                "C: Clear | Q: Exit"
            )

            cv2.putText(
                frame,
                controls,
                (15, 708),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.49,
                (0, 220, 255),
                1
            )

            # Note-taking status

            if assistant.notes.recording:

                cv2.rectangle(
                    frame,
                    (10, 90),
                    (185, 125),
                    (20, 20, 20),
                    -1
                )

                cv2.circle(
                    frame,
                    (25, 107),
                    6,
                    (0, 0, 255),
                    -1
                )

                cv2.putText(
                    frame,
                    "NOTES ACTIVE",
                    (40, 112),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5,
                    (255, 255, 255),
                    1
                )

            # Notification panel

            if current_time < notification_until:

                cv2.rectangle(
                    frame,
                    (200, 90),
                    (1080, 135),
                    (30, 30, 30),
                    -1
                )

                cv2.putText(
                    frame,
                    str(notification)[:85],
                    (215, 118),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 220, 255),
                    1
                )

            cv2.imshow(window_name, frame)

            key = cv2.waitKey(1) & 0xFF

            if cv2.getWindowProperty(
                window_name,
                cv2.WND_PROP_VISIBLE
            ) < 1:

                break

            if key == ord("q"):

                break

            try:

                # Voice assistant

                if key == ord("v"):

                    board.engine.end_stroke()

                    print("\nVoice assistant activated")

                    command = assistant.listen_command()

                    if isinstance(command, dict):

                        action = command["action"]

                        if action in [
                            "CLEAR", "UNDO", "REDO",
                            "RECOGNIZE_DIGIT",
                            "RECOGNIZE_NUMBER",
                            "RECOGNIZE_EXPRESSION",
                            "SOLVE_EQUATION",
                            "RECOGNIZE_SHAPE",
                            "CORRECT_SHAPE",
                            "HIDE_RESULTS"
                        ]:

                            clear_results()

                        notification = assistant.execute(
                            action,
                            board,
                            shapes,
                            math_ai
                        )

                        math_canvas = (
                            board.engine.canvas.copy()
                        )

                        labeled_canvas = (
                            board.engine.canvas.copy()
                        )

                    else:

                        notification = str(command)

                    if assistant.exit_requested:

                        break

                # Smart notes

                elif key == ord("j"):

                    notification = assistant.dictate_note()

                # AI quiz

                elif key == ord("k"):

                    notification = (
                        assistant.generate_learning(
                            "GENERATE_QUIZ"
                        )
                    )

                # CNN digit recognition

                elif key == ord("d"):

                    board.engine.end_stroke()

                    clear_results()

                    if digit_recognizer is None:

                        from digit_recognizer import (
                            DigitRecognizer
                        )

                        digit_recognizer = DigitRecognizer()

                    digit_result = digit_recognizer.predict(
                        board.engine.canvas
                    )

                    digit_canvas = (
                        board.engine.canvas.copy()
                    )

                    if digit_result:

                        notification = (
                            f"Detected digit: "
                            f"{digit_result['digit']}"
                        )

                    else:

                        notification = "No digit detected"

                # Number recognition

                elif key == ord("m"):

                    clear_results()

                    notification = math_ai.recognize_number(
                        board.engine
                    )

                    math_canvas = (
                        board.engine.canvas.copy()
                    )

                # Mathematical expression

                elif key == ord("e"):

                    clear_results()

                    notification = (
                        math_ai.recognize_expression(
                            board.engine
                        )
                    )

                    math_canvas = (
                        board.engine.canvas.copy()
                    )

                # AI tutor

                elif key == ord("t"):

                    notification = math_ai.explain()

                # Shape recognition

                elif key == ord("h"):

                    clear_results()

                    results = shapes.recognize_shapes(
                        board.engine
                    )

                    labeled_canvas = (
                        board.engine.canvas.copy()
                    )

                    if results:

                        notification = ", ".join(
                            item["shape"]
                            for item in results
                        )

                    else:

                        notification = "No shapes detected"

                # Shape correction

                elif key == ord("g"):

                    clear_results()

                    notification = shapes.correct_shapes(
                        board.engine
                    )

                    shapes.recognize_shapes(board.engine)

                    labeled_canvas = (
                        board.engine.canvas.copy()
                    )

                # Hide results

                elif key == ord("n"):

                    clear_results()

                    notification = "Results hidden"

                # Undo

                elif key == ord("u"):

                    board.engine.end_stroke()
                    board.engine.undo()

                    clear_results()

                    notification = "Undo completed"

                # Redo

                elif key == ord("r"):

                    board.engine.end_stroke()
                    board.engine.redo()

                    clear_results()

                    notification = "Redo completed"

                # Background mode

                elif key == ord("b"):

                    board.engine.change_background()

                    notification = (
                        board.engine.background_mode
                    )

                # Brush controls

                elif key in [ord("+"), ord("=")]:

                    board.engine.increase_brush()

                    notification = "Brush size increased"

                elif key == ord("-"):

                    board.engine.decrease_brush()

                    notification = "Brush size decreased"

                # Clear whiteboard

                elif key == ord("c"):

                    board.engine.clear()

                    clear_results()

                    notification = "Board cleared"

                # Save drawing

                elif key == ord("s"):

                    path = board.engine.save_image()

                    print("Saved:", path)

                    notification = "Drawing saved"

                else:

                    continue

            except Exception as error:

                print("Error:", error)

                notification = str(error)

            notification_until = (
                time.perf_counter() + 3
            )

            print("AirLearn AI:", notification)

    finally:

        tracker.close()
        camera.release()
        cv2.destroyAllWindows()

        print("AirLearn AI closed successfully.")


if __name__ == "__main__":

    main()
