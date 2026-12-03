
import math
import time

from collections import deque, Counter


class GestureEngine:

    def __init__(self):

        self.history = deque(maxlen=7)

        self.stable_gesture = "Idle"
        self.action_latch = None

        self.last_action_time = 0
        self.cooldown = 0.8

    def distance(self, a, b):

        return math.hypot(
            a[1] - b[1],
            a[2] - b[2]
        )

    def finger_angle(self, a, b, c):

        v1 = (a[1] - b[1], a[2] - b[2])
        v2 = (c[1] - b[1], c[2] - b[2])

        dot = v1[0] * v2[0] + v1[1] * v2[1]

        length = (
            math.hypot(*v1) *
            math.hypot(*v2)
        )

        if length == 0:
            return 0

        cosine = max(-1, min(1, dot / length))

        return math.degrees(math.acos(cosine))

    def get_fingers(self, landmarks):

        if len(landmarks) != 21:
            return []

        fingers = []

        for tip in [8, 12, 16, 20]:

            angle = self.finger_angle(
                landmarks[tip - 3],
                landmarks[tip - 2],
                landmarks[tip]
            )

            extended = (
                self.distance(
                    landmarks[tip],
                    landmarks[0]
                )
                >
                self.distance(
                    landmarks[tip - 2],
                    landmarks[0]
                ) * 1.12
            )

            fingers.append(
                int(angle > 155 and extended)
            )

        return fingers

    def thumbs_up(self, landmarks):

        thumb_tip = landmarks[4]
        thumb_joint = landmarks[2]

        palm_size = self.distance(
            landmarks[0],
            landmarks[9]
        )

        angle = self.finger_angle(
            landmarks[2],
            landmarks[3],
            landmarks[4]
        )

        return (
            palm_size > 0
            and angle > 150
            and thumb_joint[2] - thumb_tip[2]
            > palm_size * 0.35
        )

    def classify(self, landmarks):

        if len(landmarks) != 21:
            return "Idle"

        fingers = self.get_fingers(landmarks)

        if fingers == [1, 0, 0, 0]:
            return "Draw"

        if fingers == [1, 1, 0, 0]:
            return "Select"

        if fingers == [1, 1, 1, 0]:
            return "Increase Brush"

        if fingers == [1, 1, 1, 1]:
            return "Decrease Brush"

        if fingers == [0, 0, 0, 0]:

            if self.thumbs_up(landmarks):
                return "Save"

            return "Idle"

        return "Idle"

    def recognize(self, landmarks):

        if len(landmarks) != 21:

            self.history.clear()
            self.stable_gesture = "Idle"

            return "Idle"

        gesture = self.classify(landmarks)

        self.history.append(gesture)

        most_common, count = Counter(
            self.history
        ).most_common(1)[0]

        if count >= 5 and gesture == most_common:

            self.stable_gesture = most_common

        else:

            self.stable_gesture = "Idle"

        return self.stable_gesture

    def get_action(self, gesture):

        actions = [
            "Increase Brush",
            "Decrease Brush",
            "Save"
        ]

        if gesture not in actions:

            if gesture in ["Draw", "Select"]:
                self.action_latch = None

            return None

        current_time = time.monotonic()

        if self.action_latch == gesture:
            return None

        if current_time - self.last_action_time < self.cooldown:
            return None

        self.action_latch = gesture
        self.last_action_time = current_time

        return gesture
