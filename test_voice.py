
from voice_engine import VoiceEngine


voice = VoiceEngine()

print("=" * 50)
print("AIRLEARN AI - VOICE ASSISTANT")
print("=" * 50)

print("\nAvailable microphones:")

for index, name in enumerate(
    voice.get_microphones()
):

    print(f"{index}: {name}")

print("\nSpeech recognition is online.")
print("Recorded speech is sent to Google's")
print("speech recognition service.")

while True:

    command = input(
        "\nPress Enter to speak or type exit: "
    )

    if command.lower() == "exit":
        break

    result = voice.listen()

    if result["success"]:

        print("\nRecognized command:")
        print(result["text"])

    else:

        print("Error:", result["error"])

    print("-" * 50)

print("VOICE ASSISTANT TEST COMPLETED")
