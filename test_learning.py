
from learning_engine import LearningEngine
from notes_engine import NotesEngine
from speech_engine import SpeechEngine


learning = LearningEngine()
notes = NotesEngine()
speech = SpeechEngine()

last_result = ""

print("=" * 55)
print("AIRLEARN AI - SMART LEARNING SYSTEM")
print("=" * 55)

saved_files = notes.list_saved_notes()

if saved_files:

    print("\nSaved lessons:")

    for index, path in enumerate(saved_files, 1):

        print(f"{index}. {path.name}")

    choice = input(
        "\nSelect lesson number or press Enter for sample: "
    ).strip()

    if choice.isdigit():

        index = int(choice) - 1

        if 0 <= index < len(saved_files):

            notes.load_notes(saved_files[index])

lesson = notes.get_notes()

if not lesson:

    lesson = """
Artificial intelligence enables machines to perform
tasks that normally require human intelligence.

Machine learning is a subset of artificial
intelligence that learns patterns from data.

Deep learning uses multi-layer neural networks.

Computer vision helps computers understand images.

Natural language processing helps computers
understand and generate human language.
"""

print("\nLESSON NOTES:")
print(lesson)

while True:

    print("\n" + "=" * 45)
    print("SMART LEARNING MENU")
    print("=" * 45)

    print("1. Generate AI Summary")
    print("2. Generate Key Points")
    print("3. Generate AI Quiz")
    print("4. Create Flashcards")
    print("5. Generate Study Questions")
    print("6. Read Last Result Aloud")
    print("7. Enter New Lesson Notes")
    print("8. Exit")

    choice = input("\nSelect option: ").strip()

    if choice == "8":

        speech.speak("Smart learning session completed.")
        break

    elif choice == "6":

        speech.speak(
            last_result or "No result available."
        )

        continue

    elif choice == "7":

        new_lesson = input("Enter lesson notes: ").strip()

        if new_lesson:
            lesson = new_lesson
            last_result = ""

        continue

    elif choice not in ["1", "2", "3", "4", "5"]:

        print("Invalid option")
        continue

    print("\nAirLearn AI is generating your result...")

    if choice == "1":

        result = learning.summarize(lesson)

    elif choice == "2":

        result = learning.key_points(lesson)

    elif choice == "3":

        result = learning.generate_quiz(lesson)

    elif choice == "4":

        result = learning.create_flashcards(lesson)

    elif choice == "5":

        result = learning.study_questions(lesson)

    if result["success"]:

        last_result = result["result"]

        print("\n" + "=" * 45)
        print(last_result)
        print("=" * 45)

        print("\nAI Model:", result["model"])
        print("Review AI-generated content for accuracy.")

        speech.speak("Your learning material is ready.")

    else:

        print("Error:", result["error"])
