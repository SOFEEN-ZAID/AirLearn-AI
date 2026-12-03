
import cv2
import numpy as np

from pathlib import Path
from datetime import datetime


class DrawingEngine:

    def __init__(self, width=1280, height=720):

        self.width = width
        self.height = height

        self.canvas = np.zeros(
            (height, width, 3),
            dtype=np.uint8
        )

        self.undo_stack = []
        self.redo_stack = []

        self.max_history = 20

        self.previous_point = None
        self.smooth_point = None

        self.smoothing = 0.55
        self.brush_size = 6
        self.eraser_size = 45

        self.stroke_active = False
        self.background_mode = "Camera"

    def save_state(self):

        self.undo_stack.append(
            self.canvas.copy()
        )

        if len(self.undo_stack) > self.max_history:
            self.undo_stack.pop(0)

        self.redo_stack.clear()

    def start_stroke(self):

        if not self.stroke_active:

            self.save_state()
            self.stroke_active = True

    def smooth_coordinates(self, x, y):

        if self.smooth_point is None:

            self.smooth_point = (float(x), float(y))

        else:

            old_x, old_y = self.smooth_point

            self.smooth_point = (
                old_x + self.smoothing * (x - old_x),
                old_y + self.smoothing * (y - old_y)
            )

        return (
            int(self.smooth_point[0]),
            int(self.smooth_point[1])
        )

    def draw(self, x, y, color, eraser=False):

        if not (
            0 <= x < self.width
            and 80 <= y < self.height - 60
        ):
            self.end_stroke()
            return

        self.start_stroke()

        x, y = self.smooth_coordinates(x, y)

        thickness = self.brush_size

        if eraser:

            color = (0, 0, 0)
            thickness = self.eraser_size

        if self.previous_point is None:

            self.previous_point = (x, y)

        cv2.line(
            self.canvas,
            self.previous_point,
            (x, y),
            color,
            thickness,
            cv2.LINE_8
        )

        self.previous_point = (x, y)

    def end_stroke(self):

        self.previous_point = None
        self.smooth_point = None
        self.stroke_active = False

    def undo(self):

        self.end_stroke()

        if self.undo_stack:

            self.redo_stack.append(
                self.canvas.copy()
            )

            self.canvas[:] = self.undo_stack.pop()

    def redo(self):

        self.end_stroke()

        if self.redo_stack:

            self.undo_stack.append(
                self.canvas.copy()
            )

            self.canvas[:] = self.redo_stack.pop()

    def clear(self):

        self.end_stroke()

        if np.any(self.canvas):

            self.save_state()
            self.canvas[:] = 0

    def increase_brush(self):

        self.brush_size = min(
            self.brush_size + 2, 40
        )

    def decrease_brush(self):

        self.brush_size = max(
            self.brush_size - 2, 2
        )

    def change_background(self):

        modes = [
            "Camera",
            "Whiteboard",
            "Blackboard"
        ]

        index = modes.index(
            self.background_mode
        )

        self.background_mode = modes[
            (index + 1) % len(modes)
        ]

    def render(self, frame):

        if self.background_mode == "Whiteboard":

            output = np.full_like(
                self.canvas, 255
            )

        elif self.background_mode == "Blackboard":

            output = np.zeros_like(
                self.canvas
            )

        else:

            output = frame.copy()

        mask = np.any(
            self.canvas != 0,
            axis=2
        )

        output[mask] = self.canvas[mask]

        return output

    def save_image(self):

        folder = Path("saved_drawings")
        folder.mkdir(exist_ok=True)

        timestamp = datetime.now().strftime(
            "%Y%m%d_%H%M%S_%f"
        )

        path = folder / f"AirLearn_{timestamp}.png"

        if self.background_mode == "Whiteboard":

            background = np.full_like(
                self.canvas, 255
            )

        else:

            background = np.zeros_like(
                self.canvas
            )

        mask = np.any(
            self.canvas != 0,
            axis=2
        )

        background[mask] = self.canvas[mask]

        if not cv2.imwrite(str(path), background):
            raise IOError("Unable to save drawing.")

        return str(path)
