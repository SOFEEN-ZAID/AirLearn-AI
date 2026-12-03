
import speech_recognition as sr


class VoiceEngine:

    def __init__(self):

        self.recognizer = sr.Recognizer()

        self.recognizer.dynamic_energy_threshold = True
        self.recognizer.pause_threshold = 0.8
        self.recognizer.operation_timeout = 10

        self.language = "en-IN"

    def listen(self, timeout=5, phrase_limit=10):

        try:

            with sr.Microphone() as source:

                print("\nAdjusting microphone...")

                self.recognizer.adjust_for_ambient_noise(
                    source,
                    duration=0.5
                )

                print("Listening... Speak now!")

                audio = self.recognizer.listen(
                    source,
                    timeout=timeout,
                    phrase_time_limit=phrase_limit
                )

            print("Recognizing speech...")

            text = self.recognizer.recognize_google(
                audio,
                language=self.language
            )

            return {
                "success": True,
                "text": text.strip().lower()
            }

        except sr.WaitTimeoutError:

            return {
                "success": False,
                "error": "No speech detected"
            }

        except sr.UnknownValueError:

            return {
                "success": False,
                "error": "Could not understand speech"
            }

        except sr.RequestError:

            return {
                "success": False,
                "error": "Speech recognition service unavailable"
            }

        except Exception as error:

            return {
                "success": False,
                "error": str(error)
            }

    def get_microphones(self):

        return sr.Microphone.list_microphone_names()

    def change_language(self, language):

        self.language = language

        return f"Language changed to {language}"

