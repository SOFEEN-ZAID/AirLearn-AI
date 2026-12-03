
import cv2
from drawing_engine import DrawingEngine


class Whiteboard:

    def __init__(self, width=1280, height=720):

        self.width = width
        self.height = height

        self.engine = DrawingEngine(width, height)

        self.colors = {
            "Pink": (255, 0, 255),
            "Blue": (255, 0, 0),
            "Green": (0, 180, 0),
            "Yellow": (0, 220, 255),
            "Red": (0, 0, 255)
        }

        self.tools = [
            "Pink", "Blue", "Green",
            "Yellow", "Red", "Eraser",
            "Undo", "Redo", "Clear", "Board"
        ]

        self.selected_tool = "Pink"
        self.draw_color = self.colors["Pink"]

        self.mode = "Idle"
        self.selection_latch = None
        self.toolbar_height = 80

    def draw_toolbar(self, frame):

        button_width = self.width // len(self.tools)

        for index, tool in enumerate(self.tools):

            x1 = index * button_width
            x2 = (index + 1) * button_width

            color = self.colors.get(
                tool, (65, 65, 65)
            )

            if tool == "Clear":
                color = (30, 30, 160)

            cv2.rectangle(
                frame,
                (x1 + 4, 8),
                (x2 - 4, 70),
                color,
                cv2.FILLED
            )

            if tool == self.selected_tool:

                cv2.rectangle(
                    frame,
                    (x1 + 4, 8),
                    (x2 - 4, 70),
                    (255, 255, 255),
                    3
                )

            text_color = (255, 255, 255)

            if tool in ["Pink", "Yellow", "Green"]:
                text_color = (0, 0, 0)

            cv2.putText(
                frame,
                tool,
                (x1 + 12, 46),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                text_color,
                2
            )

        return frame

    def select_tool(self, x, y):

        if not (
            0 <= x < self.width
            and 0 <= y < self.toolbar_height
        ):
            self.selection_latch = None
            return

        button_width = self.width // len(self.tools)

        index = min(
            x // button_width,
            len(self.tools) - 1
        )

        tool = self.tools[index]

        if self.selection_latch == tool:
            return

        self.selection_latch = tool

        if tool == "Undo":
            self.engine.undo()

        elif tool == "Redo":
            self.engine.redo()

        elif tool == "Clear":
            self.engine.clear()

        elif tool == "Board":
            self.engine.change_background()

        elif tool == "Eraser":
            self.selected_tool = "Eraser"

        else:
            self.selected_tool = tool
            self.draw_color = self.colors[tool]

    def clear(self):
        self.engine.clear()

    def process(self, frame, landmarks, fingers):

        self.mode = "Idle"

        if len(landmarks) == 21 and len(fingers) == 4:

            x, y = landmarks[8][1:]

            if fingers == [1, 1, 0, 0]:

                self.mode = "Selection"
                self.engine.end_stroke()
                self.select_tool(x, y)

            elif fingers == [1, 0, 0, 0]:

                self.mode = "Drawing"
                self.selection_latch = None

                self.engine.draw(
                    x,
                    y,
                    self.draw_color,
                    eraser=self.selected_tool == "Eraser"
                )

            else:

                self.engine.end_stroke()
                self.selection_latch = None

        else:

            self.engine.end_stroke()
            self.selection_latch = None

        frame = self.engine.render(frame)
        frame = self.draw_toolbar(frame)

        if len(landmarks) == 21:

            x, y = landmarks[8][1:]

            cursor_color = (255, 255, 255)

            if self.engine.background_mode == "Whiteboard":
                cursor_color = (0, 0, 0)

            if self.mode == "Drawing":

                radius = self.engine.brush_size + 4

                if self.selected_tool == "Eraser":
                    radius = self.engine.eraser_size // 2

                cv2.circle(
                    frame,
                    (x, y),
                    radius,
                    cursor_color,
                    2
                )

            elif self.mode == "Selection":

                x2, y2 = landmarks[12][1:]

                cv2.line(
                    frame,
                    (x, y),
                    (x2, y2),
                    cursor_color,
                    3
                )

        return frame
