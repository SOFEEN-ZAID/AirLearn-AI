
from speech_engine import SpeechEngine
from step_solver import StepSolver


speech = SpeechEngine()
solver = StepSolver()

print("=" * 50)
print("AIRLEARN AI - SPEECH ASSISTANT")
print("=" * 50)

print("\nAvailable voices:")

for voice in speech.get_voices():

    print(
        voice["index"],
        voice["name"]
    )

speech.welcome()

speech.speak("Voice assistant activated successfully.")

speech.speak_command("Clear board")

speech.speak_command("Recognize number")

speech.speak("The detected number is twenty five.")

result = solver.solve("3x-9=12")

if result["success"]:

    speech.speak("Solving the mathematical equation.")

    speech.speak_steps(result["steps"])

    speech.speak_answer(result["answer"])

while True:

    text = input(
        "\nEnter text to speak or type exit: "
    ).strip()

    if text.lower() == "exit":
        break

    speech.speak(text)

speech.speak("Speech assistant test completed.")
