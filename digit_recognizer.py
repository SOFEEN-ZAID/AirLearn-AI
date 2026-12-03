
import os

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

import cv2
import numpy as np
import tensorflow as tf

from pathlib import Path


class DigitRecognizer:

    def __init__(self):

        model_path = Path("models/digit_cnn.keras")

        if not model_path.exists():
            raise FileNotFoundError(
                "CNN model not found. Run train_model.py first."
            )

        self.model = tf.keras.models.load_model(
            model_path,
            compile=False
        )

        print("CNN digit recognition model loaded!")

    def preprocess(self, canvas):

        # Extract drawing from the canvas
        mask = np.any(canvas != 0, axis=2)
        gray = mask.astype(np.uint8) * 255

        points = cv2.findNonZero(gray)

        if points is None:
            return None

        x, y, w, h = cv2.boundingRect(points)

        if w * h < 100:
            return None

        digit = gray[y:y+h, x:x+w]

        # Preserve the digit's aspect ratio
        scale = 20 / max(w, h)

        new_width = max(1, int(round(w * scale)))
        new_height = max(1, int(round(h * scale)))

        digit = cv2.resize(
            digit,
            (new_width, new_height),
            interpolation=cv2.INTER_AREA
        )

        # Create MNIST-style image
        image = np.zeros((28, 28), dtype=np.uint8)

        x_offset = (28 - new_width) // 2
        y_offset = (28 - new_height) // 2

        image[
            y_offset:y_offset + new_height,
            x_offset:x_offset + new_width
        ] = digit

        # Centre the digit using image moments
        moments = cv2.moments(image)

        if moments["m00"] > 0:

            cx = moments["m10"] / moments["m00"]
            cy = moments["m01"] / moments["m00"]

            matrix = np.float32([
                [1, 0, 13.5 - cx],
                [0, 1, 13.5 - cy]
            ])

            image = cv2.warpAffine(
                image,
                matrix,
                (28, 28)
            )

        return image

    def predict(self, canvas):

        image = self.preprocess(canvas)

        if image is None:
            return None

        normalized = image.astype("float32") / 255.0

        input_data = normalized.reshape(
            1, 28, 28, 1
        )

        predictions = self.model.predict(
            input_data,
            verbose=0
        )[0]

        digit = int(np.argmax(predictions))

        confidence = float(
            predictions[digit] * 100
        )

        return {
            "digit": digit,
            "confidence": confidence,
            "image": image,
            "probabilities": predictions.tolist()
        }
