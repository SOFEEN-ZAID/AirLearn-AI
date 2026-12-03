
from voice_engine import VoiceEngine
from command_engine import CommandEngine


voice = VoiceEngine()
engine = CommandEngine()

print("=" * 50)
print("AIRLEARN AI - INTELLIGENT COMMAND ENGINE")
print("=" * 50)

print("Total commands:", engine.total_commands())

while True:

    choice = input(
        "\nPress Enter to speak, "
        "type a command, or type exit: "
    ).strip()

    if choice.lower() == "exit":
        break

    if choice:

        text = choice

    else:

        result = voice.listen()

        if not result["success"]:

            print("Error:", result["error"])
            continue

        text = result["text"]

    print("\nRecognized speech:", text)

    command = engine.recognize(text)

    if command["success"]:

        print("Command:", command["command"])
        print("Action:", command["action"])
        print("Match type:", command["match_type"])

        if command["requires_confirmation"]:

            print("Confirmation required")

        print("COMMAND DETECTED SUCCESSFULLY")

    else:

        print("Error:", command["error"])

    print("-" * 50)

print("COMMAND ENGINE TEST COMPLETED")
