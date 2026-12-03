
import os

from pdf_engine import PDFEngine
from notes_engine import NotesEngine
from learning_engine import LearningEngine
from step_solver import StepSolver
from speech_engine import SpeechEngine


pdf = PDFEngine()
notes = NotesEngine()
learning = LearningEngine()
solver = StepSolver()
speech = SpeechEngine()

title = "Artificial Intelligence"

lesson = """
Artificial intelligence enables machines to perform
tasks that normally require human intelligence.

Machine learning learns patterns from data.

Deep learning uses multi-layer neural networks.

Computer vision helps computers understand images.

Natural language processing helps computers
understand human language.
"""

saved_files = notes.list_saved_notes()

if saved_files:

    print("\nSaved lessons:")

    for index, path in enumerate(saved_files, 1):

        print(f"{index}. {path.name}")

    choice = input(
        "Select lesson or press Enter for sample: "
    ).strip()

    if choice.isdigit():

        index = int(choice) - 1

        if 0 <= index < len(saved_files):

            notes.load_notes(saved_files[index])

            if notes.get_notes():

                title = notes.title
                lesson = notes.get_notes()


def generate_content(function, label):

    print("Generating", label, "...")

    result = function(lesson)

    if result["success"]:

        return result["result"]

    print("Error:", result["error"])

    return ""


while True:

    print("\n" + "=" * 50)
    print("AIRLEARN AI - PDF REPORT GENERATOR")
    print("=" * 50)

    print("1. Export Lesson Notes")
    print("2. Export AI Summary")
    print("3. Export AI Quiz")
    print("4. Export Flashcards")
    print("5. Export Mathematical Solution")
    print("6. Export Complete Study Report")
    print("7. Open Reports Folder")
    print("8. Exit")

    choice = input("\nSelect option: ").strip()

    path = None

    try:

        if choice == "1":

            path = pdf.export_notes(title, lesson)

        elif choice == "2":

            summary = generate_content(
                learning.summarize,
                "summary"
            )

            if summary:

                path = pdf.export_learning(
                    title, lesson,
                    summary=summary
                )

        elif choice == "3":

            quiz = generate_content(
                learning.generate_quiz,
                "quiz"
            )

            if quiz:

                path = pdf.export_learning(
                    title, lesson,
                    quiz=quiz
                )

        elif choice == "4":

            flashcards = generate_content(
                learning.create_flashcards,
                "flashcards"
            )

            if flashcards:

                path = pdf.export_learning(
                    title, lesson,
                    flashcards=flashcards
                )

        elif choice == "5":

            question = input(
                "Enter mathematical question: "
            )

            result = solver.solve(question)

            if result["success"]:

                path = pdf.export_math(
                    question,
                    result["answer"],
                    result["steps"]
                )

            else:

                print("Error:", result["error"])

        elif choice == "6":

            summary = generate_content(
                learning.summarize,
                "summary"
            )

            key_points = generate_content(
                learning.key_points,
                "key points"
            )

            quiz = generate_content(
                learning.generate_quiz,
                "quiz"
            )

            flashcards = generate_content(
                learning.create_flashcards,
                "flashcards"
            )

            questions = generate_content(
                learning.study_questions,
                "study questions"
            )

            if all([
                summary, key_points, quiz,
                flashcards, questions
            ]):

                path = pdf.export_learning(
                    title,
                    lesson,
                    summary,
                    key_points,
                    quiz,
                    flashcards,
                    questions
                )

            else:

                print(
                    "Some AI sections failed. "
                    "Please try again."
                )

        elif choice == "7":

            os.startfile(str(pdf.folder.resolve()))

        elif choice == "8":

            speech.speak("PDF export session completed.")

            break

        else:

            print("Invalid option")

        if path:

            print("\nPDF generated successfully!")
            print("Saved:", path)

            speech.speak(
                "Your PDF report is ready."
            )

            os.startfile(path)

    except Exception as error:

        print("Error:", error)
