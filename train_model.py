
import os
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

import tensorflow as tf
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path
from tensorflow.keras import layers, models
from sklearn.metrics import confusion_matrix
from sklearn.metrics import ConfusionMatrixDisplay

tf.keras.utils.set_random_seed(42)

Path("models").mkdir(exist_ok=True)
Path("reports").mkdir(exist_ok=True)

print("=" * 50)
print("AirLearn AI - CNN Model Training")
print("=" * 50)

# 1. Load MNIST dataset
print("\nLoading MNIST dataset...")

(x_train, y_train), (x_test, y_test) = (
    tf.keras.datasets.mnist.load_data()
)

print("Training images:", len(x_train))
print("Testing images:", len(x_test))

# 2. Normalize images
x_train = x_train.astype("float32") / 255.0
x_test = x_test.astype("float32") / 255.0

x_train = np.expand_dims(x_train, axis=-1)
x_test = np.expand_dims(x_test, axis=-1)

# 3. Build CNN model
model = models.Sequential([

    layers.Input(shape=(28, 28, 1)),

    layers.Conv2D(32, (3, 3), activation="relu"),
    layers.MaxPooling2D((2, 2)),

    layers.Conv2D(64, (3, 3), activation="relu"),
    layers.MaxPooling2D((2, 2)),

    layers.Conv2D(64, (3, 3), activation="relu"),

    layers.Flatten(),

    layers.Dense(128, activation="relu"),
    layers.Dropout(0.3),

    layers.Dense(10, activation="softmax")

])

# 4. Compile model
model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

model.summary()

# 5. Train model
print("\nStarting CNN training...")

history = model.fit(
    x_train,
    y_train,
    epochs=5,
    batch_size=128,
    validation_split=0.1,
    verbose=1
)

# 6. Evaluate model
print("\nEvaluating model...")

test_loss, test_accuracy = model.evaluate(
    x_test,
    y_test,
    verbose=0
)

print(f"Test Accuracy: {test_accuracy * 100:.2f}%")
print(f"Test Loss: {test_loss:.4f}")

# 7. Save trained model
model.save("models/digit_cnn.keras")

print("\nModel saved successfully!")

# 8. Accuracy graph
plt.figure(figsize=(8, 5))

plt.plot(
    history.history["accuracy"],
    label="Training Accuracy"
)

plt.plot(
    history.history["val_accuracy"],
    label="Validation Accuracy"
)

plt.title("AirLearn AI - CNN Accuracy")
plt.xlabel("Epoch")
plt.ylabel("Accuracy")
plt.legend()
plt.grid(True)
plt.tight_layout()
plt.savefig("reports/cnn_accuracy.png")
plt.close()

# 9. Loss graph
plt.figure(figsize=(8, 5))

plt.plot(
    history.history["loss"],
    label="Training Loss"
)

plt.plot(
    history.history["val_loss"],
    label="Validation Loss"
)

plt.title("AirLearn AI - CNN Loss")
plt.xlabel("Epoch")
plt.ylabel("Loss")
plt.legend()
plt.grid(True)
plt.tight_layout()
plt.savefig("reports/cnn_loss.png")
plt.close()

# 10. Confusion matrix
predictions = model.predict(
    x_test,
    batch_size=128,
    verbose=0
)

predicted_labels = np.argmax(
    predictions,
    axis=1
)

matrix = confusion_matrix(
    y_test,
    predicted_labels
)

display = ConfusionMatrixDisplay(
    confusion_matrix=matrix
)

display.plot(cmap="Blues")

plt.title("AirLearn AI - Confusion Matrix")
plt.tight_layout()
plt.savefig("reports/confusion_matrix.png")
plt.close()

print("\nAll training reports saved!")

print("=" * 50)
print("CNN TRAINING COMPLETED SUCCESSFULLY")
print("=" * 50)
