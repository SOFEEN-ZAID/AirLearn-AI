
import cv2
import mediapipe as mp


class HandTracker:

    def __init__(self, max_hands=1,
                 detection_confidence=0.7,
                 tracking_confidence=0.7):

        self.mp_hands = mp.solutions.hands

        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=max_hands,
            min_detection_confidence=detection_confidence,
            min_tracking_confidence=tracking_confidence
        )

        self.drawer = mp.solutions.drawing_utils
        self.results = None

    def find_hands(self, frame, draw=True):

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        self.results = self.hands.process(rgb)

        if self.results.multi_hand_landmarks:

            for hand in self.results.multi_hand_landmarks:

                if draw:
                    self.drawer.draw_landmarks(
                        frame,
                        hand,
                        self.mp_hands.HAND_CONNECTIONS
                    )

        return frame

    def get_landmarks(self, frame, hand_number=0):

        landmarks = []

        if self.results and self.results.multi_hand_landmarks:

            if hand_number >= len(self.results.multi_hand_landmarks):
                return landmarks

            hand = self.results.multi_hand_landmarks[hand_number]

            height, width = frame.shape[:2]

            for index, landmark in enumerate(hand.landmark):

                x = int(landmark.x * width)
                y = int(landmark.y * height)

                landmarks.append([index, x, y])

        return landmarks

    def fingers_up(self, landmarks):

        if len(landmarks) != 21:
            return []

        fingers = []

        # Index, middle, ring and little fingers
        for tip in [8, 12, 16, 20]:

            if landmarks[tip][2] < landmarks[tip - 2][2]:
                fingers.append(1)
            else:
                fingers.append(0)

        return fingers

    def close(self):
        self.hands.close()
