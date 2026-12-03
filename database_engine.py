
import sqlite3
import json

from pathlib import Path
from datetime import datetime
from contextlib import contextmanager


class DatabaseEngine:

    def __init__(self):

        self.folder = Path(__file__).resolve().parent / "database"
        self.folder.mkdir(exist_ok=True)

        self.db_path = self.folder / "airlearn.db"

        self.initialize_database()

    @contextmanager
    def connect(self):

        connection = sqlite3.connect(
            self.db_path,
            timeout=10
        )

        connection.row_factory = sqlite3.Row

        connection.execute(
            "PRAGMA foreign_keys = ON"
        )

        try:

            yield connection

            connection.commit()

        except Exception:

            connection.rollback()
            raise

        finally:

            connection.close()

    def now(self):

        return datetime.now().isoformat(
            timespec="seconds"
        )

    def initialize_database(self):

        with self.connect() as connection:

            connection.executescript("""

            CREATE TABLE IF NOT EXISTS lessons (

                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                word_count INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL

            );

            CREATE TABLE IF NOT EXISTS learning_materials (

                id INTEGER PRIMARY KEY AUTOINCREMENT,
                lesson_id INTEGER NOT NULL,
                material_type TEXT NOT NULL,
                content TEXT NOT NULL,
                model TEXT,
                created_at TEXT NOT NULL,

                FOREIGN KEY (lesson_id)
                REFERENCES lessons(id)
                ON DELETE CASCADE

            );

            CREATE TABLE IF NOT EXISTS math_history (

                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                steps TEXT NOT NULL,
                explanation TEXT,
                created_at TEXT NOT NULL

            );

            CREATE TABLE IF NOT EXISTS quiz_history (

                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question TEXT NOT NULL,
                user_answer TEXT NOT NULL,
                correct_answer TEXT NOT NULL,
                is_correct INTEGER NOT NULL
                    CHECK(is_correct IN (0, 1)),
                created_at TEXT NOT NULL

            );

            CREATE TABLE IF NOT EXISTS reports (

                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                report_type TEXT NOT NULL,
                file_path TEXT NOT NULL,
                created_at TEXT NOT NULL

            );

            CREATE TABLE IF NOT EXISTS activity_history (

                id INTEGER PRIMARY KEY AUTOINCREMENT,
                activity_type TEXT NOT NULL,
                description TEXT NOT NULL,
                created_at TEXT NOT NULL

            );

            """)

    # LESSON MANAGEMENT

    def save_lesson(self, title, content):

        title = title.strip()
        content = content.strip()

        if not title or not content:
            raise ValueError(
                "Title and lesson content are required."
            )

        with self.connect() as connection:

            cursor = connection.execute("""

                INSERT INTO lessons
                (title, content, word_count,
                 created_at, updated_at)

                VALUES (?, ?, ?, ?, ?)

            """, (
                title,
                content,
                len(content.split()),
                self.now(),
                self.now()
            ))

            return cursor.lastrowid

    def get_lessons(self):

        with self.connect() as connection:

            rows = connection.execute("""

                SELECT * FROM lessons
                ORDER BY updated_at DESC, id DESC

            """).fetchall()

            return [dict(row) for row in rows]

    def get_lesson(self, lesson_id):

        with self.connect() as connection:

            row = connection.execute("""

                SELECT * FROM lessons
                WHERE id = ?

            """, (lesson_id,)).fetchone()

            return dict(row) if row else None

    def update_lesson(self, lesson_id, title, content):

        if not title.strip() or not content.strip():
            raise ValueError(
                "Title and content cannot be empty."
            )

        with self.connect() as connection:

            cursor = connection.execute("""

                UPDATE lessons

                SET title = ?,
                    content = ?,
                    word_count = ?,
                    updated_at = ?

                WHERE id = ?

            """, (
                title.strip(),
                content.strip(),
                len(content.split()),
                self.now(),
                lesson_id
            ))

            if cursor.rowcount:

                connection.execute(
                    "DELETE FROM learning_materials "
                    "WHERE lesson_id = ?",
                    (lesson_id,)
                )

            return cursor.rowcount > 0

    def delete_lesson(self, lesson_id):

        with self.connect() as connection:

            cursor = connection.execute("""

                DELETE FROM lessons
                WHERE id = ?

            """, (lesson_id,))

            return cursor.rowcount > 0

    # AI LEARNING MATERIALS

    def save_material(
        self, lesson_id, material_type,
        content, model="qwen2.5:0.5b"
    ):

        with self.connect() as connection:

            cursor = connection.execute("""

                INSERT INTO learning_materials
                (lesson_id, material_type,
                 content, model, created_at)

                VALUES (?, ?, ?, ?, ?)

            """, (
                lesson_id,
                material_type,
                content,
                model,
                self.now()
            ))

            return cursor.lastrowid

    def get_materials(self, lesson_id):

        with self.connect() as connection:

            rows = connection.execute("""

                SELECT * FROM learning_materials

                WHERE lesson_id = ?

                ORDER BY id DESC

            """, (lesson_id,)).fetchall()

            return [dict(row) for row in rows]

    # MATHEMATICS HISTORY

    def save_math(
        self, question, answer,
        steps, explanation=""
    ):

        with self.connect() as connection:

            cursor = connection.execute("""

                INSERT INTO math_history
                (question, answer, steps,
                 explanation, created_at)

                VALUES (?, ?, ?, ?, ?)

            """, (
                question,
                str(answer),
                json.dumps(steps, ensure_ascii=False),
                explanation,
                self.now()
            ))

            return cursor.lastrowid

    def get_math_history(self):

        with self.connect() as connection:

            rows = connection.execute("""

                SELECT * FROM math_history
                ORDER BY id DESC

            """).fetchall()

            results = []

            for row in rows:

                item = dict(row)

                item["steps"] = json.loads(
                    item["steps"]
                )

                results.append(item)

            return results

    # QUIZ HISTORY

    def save_quiz(
        self, question,
        user_answer, correct_answer
    ):

        is_correct = int(
            user_answer == correct_answer
        )

        with self.connect() as connection:

            cursor = connection.execute("""

                INSERT INTO quiz_history
                (question, user_answer,
                 correct_answer, is_correct,
                 created_at)

                VALUES (?, ?, ?, ?, ?)

            """, (
                question,
                str(user_answer),
                str(correct_answer),
                is_correct,
                self.now()
            ))

            return cursor.lastrowid

    def get_quiz_history(self):

        with self.connect() as connection:

            rows = connection.execute("""

                SELECT * FROM quiz_history
                ORDER BY id DESC

            """).fetchall()

            return [dict(row) for row in rows]

    # PDF REPORT MANAGEMENT

    def save_report(self, title, report_type, file_path):

        path = Path(file_path).resolve()

        reports_folder = (
            Path(__file__).resolve().parent
            / "saved_reports"
        ).resolve()

        if (
            path.parent != reports_folder
            or path.suffix.lower() != ".pdf"
            or not path.is_file()
        ):

            raise ValueError("Invalid PDF report path.")

        with self.connect() as connection:

            cursor = connection.execute("""

                INSERT INTO reports
                (title, report_type,
                 file_path, created_at)

                VALUES (?, ?, ?, ?)

            """, (
                title,
                report_type,
                str(path),
                self.now()
            ))

            return cursor.lastrowid

    def get_reports(self):

        with self.connect() as connection:

            rows = connection.execute("""

                SELECT * FROM reports
                ORDER BY id DESC

            """).fetchall()

            return [dict(row) for row in rows]

    # ACTIVITY HISTORY

    def log_activity(self, activity_type, description):

        with self.connect() as connection:

            connection.execute("""

                INSERT INTO activity_history
                (activity_type, description, created_at)

                VALUES (?, ?, ?)

            """, (
                activity_type,
                description,
                self.now()
            ))

    def get_activities(self, limit=20):

        limit = max(1, min(100, int(limit)))

        with self.connect() as connection:

            rows = connection.execute("""

                SELECT * FROM activity_history
                ORDER BY id DESC
                LIMIT ?

            """, (limit,)).fetchall()

            return [dict(row) for row in rows]

    # DASHBOARD ANALYTICS

    def get_statistics(self):

        with self.connect() as connection:

            row = connection.execute("""

                SELECT

                (SELECT COUNT(*) FROM lessons)
                    AS total_lessons,

                (SELECT COALESCE(SUM(word_count), 0)
                 FROM lessons)
                    AS total_words,

                (SELECT COUNT(*) FROM learning_materials)
                    AS total_materials,

                (SELECT COUNT(*) FROM math_history)
                    AS total_math_questions,

                (SELECT COUNT(*) FROM quiz_history)
                    AS total_quizzes,

                (SELECT COALESCE(SUM(is_correct), 0)
                 FROM quiz_history)
                    AS correct_answers,

                (SELECT COUNT(*) FROM reports)
                    AS total_reports

            """).fetchone()

            stats = dict(row)

            total = stats["total_quizzes"]
            correct = stats["correct_answers"]

            stats["quiz_accuracy"] = round(
                correct / total * 100, 2
            ) if total else 0

            return stats
