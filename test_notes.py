
from notes_engine import NotesEngine
from voice_engine import VoiceEngine
from speech_engine import SpeechEngine


notes = NotesEngine()
voice = VoiceEngine()
speech = SpeechEngine()

print("=" * 50)
print("AIRLEARN AI - SMART NOTES")
print("=" * 50)

title = input("\nEnter lesson title: ").strip()

notes.start_notes(title or "Untitled Lesson")

speech.speak("Smart note taking has started.")

while True:

    print("\n1. Speak a note")
    print("2. Type a note")
    print("3. Show notes")
    print("4. Read notes aloud")
    print("5. Save notes")
    print("6. Show statistics")
    print("7. Show saved notes")
    print("8. Exit")

    choice = input("\nSelect option: ").strip()

    if choice == "1":

        result = voice.listen(
            timeout=10,
            phrase_limit=30
        )

        if result["success"]:

            text = result["text"]

            print("Recognized:", text)

            corrected = input(
                "Press Enter to accept, "
                "type correction, or type cancel: "
            ).strip()

            if corrected.lower() == "cancel":
                continue

            notes.add_note(corrected or text)

            speech.speak("Note added successfully.")

        else:

            print(result["error"])

    elif choice == "2":

        text = input("Enter note: ")

        print(notes.add_note(text))

    elif choice == "3":

        print("\nLESSON:", notes.title)
        print(notes.get_notes())

    elif choice == "4":

        speech.speak(
            notes.get_notes() or "No notes available."
        )

    elif choice == "5":

        path = notes.save_notes()

        if path:

            print("Saved:", path)

            speech.speak("Your notes have been saved.")

        else:

            print("No notes to save")

    elif choice == "6":

        for key, value in notes.get_statistics().items():

            print(key, ":", value)

    elif choice == "7":

        for path in notes.list_saved_notes():

            print(path)

    elif choice == "8":

        if notes.get_notes():

            confirm = input(
                "Save notes before exit? (yes/no): "
            ).strip().lower()

            if confirm == "yes":
                print("Saved:", notes.save_notes())

        notes.stop_notes()

        speech.speak("Note taking session completed.")

        break

    else:

        print("Invalid option")
