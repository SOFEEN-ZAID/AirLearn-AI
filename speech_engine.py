
import subprocess
import sys
import win32com.client


class SpeechEngine:

    def __init__(self):

        self.rate = 170
        self.volume = 1.0
        self.enabled = True
        self.voice_index = 0
        self.process = None

    def speak(self, text):

        if not self.enabled or not text:
            return

        print("AirLearn AI:", text, flush=True)

        script = """
import sys
import win32com.client

voice = win32com.client.Dispatch("SAPI.SpVoice")

voice.Volume = int(sys.argv[2])
voice.Rate = int(sys.argv[3])

voices = voice.GetVoices()
index = int(sys.argv[4])

if 0 <= index < voices.Count:
    voice.Voice = voices.Item(index)

voice.Speak(sys.argv[1], 0)
"""

        try:

            self.process = subprocess.Popen([
                sys.executable,
                "-c",
                script,
                str(text),
                str(int(self.volume * 100)),
                str(max(-10, min(10, round(
                    (self.rate - 170) / 15
                )))),
                str(self.voice_index)
            ])

            self.process.wait()

            if self.process.returncode != 0:
                print("Speech playback failed")

        except Exception as error:

            print("Speech error:", error)

        finally:

            self.process = None

    def stop(self):

        if self.process is not None:

            if self.process.poll() is None:
                self.process.terminate()

    def set_speed(self, speed):

        self.rate = max(80, min(250, int(speed)))

    def set_volume(self, volume):

        self.volume = max(0.0, min(1.0, float(volume)))

    def get_voices(self):

        engine = win32com.client.Dispatch("SAPI.SpVoice")
        voices = engine.GetVoices()

        return [
            {
                "index": i,
                "name": voices.Item(i).GetDescription(),
                "id": voices.Item(i).Id
            }
            for i in range(voices.Count)
        ]

    def change_voice(self, index):

        if 0 <= index < len(self.get_voices()):

            self.voice_index = index
            return True

        return False

    def enable(self):

        self.enabled = True

    def disable(self):

        self.stop()
        self.enabled = False

    def welcome(self):

        self.speak(
            "Welcome to AirLearn AI. "
            "Your intelligent educational assistant is ready."
        )

    def speak_answer(self, answer):

        self.speak(f"The answer is {answer}")

    def speak_steps(self, steps):

        for index, step in enumerate(steps, 1):

            if not self.enabled:
                break

            self.speak(f"Step {index}. {step}")

    def speak_command(self, command):

        self.speak(f"Command recognized. {command}")
