
from speech_engine import SpeechEngine

speech = SpeechEngine()

speech.speak("Speech assistant is ready.")

while True:

    text = input("\nEnter text: ").strip()

    if text.lower() == "exit":
        break

    if text:
        speech.speak(text)
