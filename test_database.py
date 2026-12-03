
from database_engine import DatabaseEngine
from tempfile import TemporaryDirectory
from pathlib import Path
import json


with TemporaryDirectory() as folder:

    # Use a separate database for testing.
    # Sample records will not affect real analytics.

    db = DatabaseEngine.__new__(DatabaseEngine)

    db.folder = Path(folder)
    db.db_path = db.folder / "test_airlearn.db"

    db.initialize_database()

    print("=" * 55)
    print("AIRLEARN AI - DATABASE TEST")
    print("=" * 55)

    lesson_id = db.save_lesson(
        "Artificial Intelligence",
        "Artificial intelligence enables machines "
        "to perform intelligent tasks. "
        "Machine learning learns patterns from data."
    )

    print("\nLesson saved. ID:", lesson_id)

    db.save_material(
        lesson_id,
        "summary",
        "AI helps machines perform intelligent tasks.",
        model="test-data"
    )

    print("Learning material saved.")

    db.save_math(
        "3x - 9 = 12",
        "x = 7",
        [
            "3x - 9 = 12",
            "3x = 21",
            "x = 7"
        ]
    )

    print("Mathematics history saved.")

    db.save_quiz("12 * 4", 48, 48)
    db.save_quiz("15 + 5", 20, 20)
    db.save_quiz("10 - 3", 8, 7)

    print("Quiz history saved.")

    db.log_activity(
        "Database Test",
        "Database initialized successfully"
    )

    print("\nSAVED LESSONS")

    for lesson in db.get_lessons():

        print(
            lesson["id"],
            lesson["title"]
        )

    print("\nDASHBOARD STATISTICS")

    stats = db.get_statistics()

    print(json.dumps(stats, indent=4))

    assert stats["total_lessons"] == 1
    assert stats["total_materials"] == 1
    assert stats["total_math_questions"] == 1
    assert stats["total_quizzes"] == 3
    assert stats["correct_answers"] == 2
    assert stats["quiz_accuracy"] == 66.67

    assert db.get_lesson(lesson_id) is not None

    assert len(db.get_materials(lesson_id)) == 1

    assert db.update_lesson(
        lesson_id,
        "Updated AI Lesson",
        "Updated lesson content."
    )

    assert db.get_materials(lesson_id) == []

    assert db.delete_lesson(lesson_id)

    assert db.get_lesson(lesson_id) is None

    print("\nAll database assertions passed.")


# Initialize the actual application database.

real_db = DatabaseEngine()

print("\nReal database location:")
print(real_db.db_path)

print("\nDATABASE TEST COMPLETED SUCCESSFULLY")
