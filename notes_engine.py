
import json
from pathlib import Path
from datetime import datetime
from uuid import uuid4


class NotesEngine:

    def __init__(self):

        self.notes_folder = Path("saved_notes")
        self.notes_folder.mkdir(exist_ok=True)

        self.title = "Untitled Lesson"
        self.notes = []
        self.recording = False

    def start_notes(self, title="Untitled Lesson"):

        self.title = title
        self.notes = []
        self.recording = True

        return "Note-taking started"

    def add_note(self, text):

        if not self.recording:
            return "Start taking notes first"

        text = text.strip()

        if not text:
            return "Empty note"

        self.notes.append({
            "text": text,
            "time": datetime.now().strftime("%H:%M:%S")
        })

        return "Note added successfully"

    def stop_notes(self):

        self.recording = False

        return "Note-taking stopped"

    def get_notes(self):

        return "\n".join(
            note["text"] for note in self.notes
        )

    def get_statistics(self):

        text = self.get_notes()

        return {
            "title": self.title,
            "total_notes": len(self.notes),
            "total_words": len(text.split()),
            "total_characters": len(text),
            "recording": self.recording
        }

    def save_notes(self):

        if not self.notes:
            return None

        timestamp = datetime.now().strftime(
            "%Y%m%d_%H%M%S"
        )

        filename = self.notes_folder / (
            f"AirLearn_{timestamp}_{uuid4().hex[:8]}.json"
        )

        data = {
            "title": self.title,
            "created_at": datetime.now().isoformat(),
            "notes": self.notes,
            "statistics": self.get_statistics()
        }

        with open(filename, "w", encoding="utf-8") as file:

            json.dump(
                data,
                file,
                indent=4,
                ensure_ascii=False
            )

        return str(filename)

    def list_saved_notes(self):

        return sorted(
            self.notes_folder.glob("*.json"),
            reverse=True
        )

    def load_notes(self, filename):

        path = Path(filename).resolve()

        if path.parent != self.notes_folder.resolve():
            raise ValueError("Invalid notes file")

        with open(path, "r", encoding="utf-8") as file:

            data = json.load(file)

        self.title = data["title"]
        self.notes = data["notes"]
        self.recording = False

        return data

    def clear_notes(self):

        self.notes = []
        self.recording = False

        return "Current notes cleared"
