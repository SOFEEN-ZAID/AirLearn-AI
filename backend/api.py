
import requests
import time
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from pathlib import Path
from typing import Literal
import random

from database_engine import DatabaseEngine
from math_engine import MathEngine
from step_solver import StepSolver
from ai_tutor import AITutor
from learning_engine import LearningEngine
from pdf_engine import PDFEngine


# APPLICATION CONFIGURATION

app = FastAPI(
    title="AirLearn AI API",
    description="Intelligent AI Education Platform",
    version="1.0.0"
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1"]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"]
)


# INITIALIZE ENGINES

db = DatabaseEngine()
math_engine = MathEngine()
solver = StepSolver()
tutor = AITutor()
learning = LearningEngine()
pdf = PDFEngine()

REPORT_FOLDER = (
    Path(__file__).resolve().parent.parent
    / "saved_reports"
).resolve()


# REQUEST MODELS

class MathRequest(BaseModel):

    expression: str = Field(
        min_length=1,
        max_length=100
    )


class LessonRequest(BaseModel):

    title: str = Field(
        min_length=1,
        max_length=150
    )

    content: str = Field(
        min_length=1,
        max_length=6000
    )


class LearningRequest(BaseModel):

    lesson_id: int = Field(gt=0)

    material_type: Literal[
        "summary",
        "key_points",
        "quiz",
        "flashcards",
        "questions"
    ]


class QuizRequest(BaseModel):

    first: int = Field(ge=2, le=20)

    second: int = Field(ge=2, le=12)

    operator: Literal["+", "-", "*"]

    user_answer: int = Field(
        ge=-10000,
        le=10000
    )


class ReportRequest(BaseModel):

    lesson_id: int = Field(gt=0)


# VALIDATION HELPERS

def validate_math(expression):

    result = math_engine.solve(expression)

    if not result["success"]:

        raise HTTPException(
            status_code=400,
            detail=result["error"]
        )

    return result


def require_lesson(lesson_id):

    lesson = db.get_lesson(lesson_id)

    if lesson is None:

        raise HTTPException(
            status_code=404,
            detail="Lesson not found."
        )

    return lesson


def validate_lesson(request):

    if (
        not request.title.strip()
        or not request.content.strip()
    ):

        raise HTTPException(
            status_code=400,
            detail="Title and content cannot be empty."
        )


def calculate_quiz(first, second, operator):

    if operator == "+":
        return first + second

    if operator == "-":
        return first - second

    return first * second


# HOME AND SYSTEM STATUS

@app.get("/")
def home():

    return {
        "application": "AirLearn AI",
        "version": "1.0.0",
        "status": "running",
        "documentation": "/docs"
    }


@app.get("/api/health")
def health():

    return {
        "status": "healthy",
        "database": "connected",
        "statistics": db.get_statistics()
    }


# DASHBOARD

@app.get("/api/dashboard")
def dashboard():

    return {
        "statistics": db.get_statistics(),
        "recent_activities": db.get_activities(10),
        "recent_lessons": db.get_lessons()[:5],
        "recent_math": db.get_math_history()[:5]
    }


# MATHEMATICS SOLVER

@app.post("/api/math/solve")
def solve_math(request: MathRequest):

    validated = validate_math(
        request.expression
    )

    result = solver.solve(
        validated["expression"]
    )

    if not result["success"]:

        raise HTTPException(
            status_code=400,
            detail=result["error"]
        )

    history_id = db.save_math(
        request.expression,
        result["answer"],
        result["steps"]
    )

    db.log_activity(
        "Mathematics",
        "Solved a mathematics question"
    )

    return {
        **result,
        "history_id": history_id
    }


@app.get("/api/math/history")
def math_history():

    return db.get_math_history()


# AI TUTOR

@app.post("/api/tutor/explain")
def explain_math(request: MathRequest):

    validated = validate_math(
        request.expression
    )

    result = tutor.explain(
        validated["expression"]
    )

    if not result["success"]:

        raise HTTPException(
            status_code=400,
            detail=result.get(
                "error",
                "Unable to explain question."
            )
        )

    history_id = db.save_math(
        request.expression,
        result["answer"],
        result["steps"],
        result.get("explanation", "")
    )

    db.log_activity(
        "AI Tutor",
        "Generated a mathematics explanation"
    )

    return {
        **result,
        "history_id": history_id,
        "notice": (
            "Review AI explanations for accuracy."
        )
    }


# LESSON MANAGEMENT

@app.post("/api/lessons", status_code=201)
def create_lesson(request: LessonRequest):

    validate_lesson(request)

    lesson_id = db.save_lesson(
        request.title,
        request.content
    )

    db.log_activity(
        "Lesson",
        f"Created lesson: {request.title}"
    )

    return db.get_lesson(lesson_id)


@app.get("/api/lessons")
def get_lessons():

    return db.get_lessons()


@app.get("/api/lessons/{lesson_id}")
def get_lesson(lesson_id: int):

    lesson = require_lesson(lesson_id)

    return {
        **lesson,
        "materials": db.get_materials(lesson_id)
    }


@app.put("/api/lessons/{lesson_id}")
def update_lesson(
    lesson_id: int,
    request: LessonRequest
):

    validate_lesson(request)

    updated = db.update_lesson(
        lesson_id,
        request.title,
        request.content
    )

    if not updated:

        raise HTTPException(
            status_code=404,
            detail="Lesson not found."
        )

    db.log_activity(
        "Lesson",
        f"Updated lesson: {request.title}"
    )

    return db.get_lesson(lesson_id)


@app.delete("/api/lessons/{lesson_id}")
def delete_lesson(lesson_id: int):

    deleted = db.delete_lesson(lesson_id)

    if not deleted:

        raise HTTPException(
            status_code=404,
            detail="Lesson not found."
        )

    db.log_activity(
        "Lesson",
        "Deleted a lesson"
    )

    return {
        "success": True,
        "message": "Lesson deleted."
    }


# AI LEARNING STUDIO

@app.post("/api/learning/generate")
def generate_material(request: LearningRequest):

    lesson = require_lesson(
        request.lesson_id
    )

    methods = {
        "summary": learning.summarize,
        "key_points": learning.key_points,
        "quiz": learning.generate_quiz,
        "flashcards": learning.create_flashcards,
        "questions": learning.study_questions
    }

    result = methods[
        request.material_type
    ](lesson["content"])

    if not result["success"]:

        raise HTTPException(
            status_code=503,
            detail=result.get(
                "error",
                "Learning engine unavailable."
            )
        )

    # Avoid saving material against an edited lesson.

    current = require_lesson(
        request.lesson_id
    )

    if current["content"] != lesson["content"]:

        raise HTTPException(
            status_code=409,
            detail="Lesson changed. Generate again."
        )

    material_id = db.save_material(
        request.lesson_id,
        request.material_type,
        result["result"],
        model=result.get(
            "model",
            "qwen2.5:0.5b"
        )
    )

    db.log_activity(
        "AI Learning",
        f"Generated {request.material_type}"
    )

    return {
        "success": True,
        "material_id": material_id,
        "material_type": request.material_type,
        "content": result["result"],
        "notice": "Review AI-generated material."
    }


@app.get("/api/learning/{lesson_id}")
def get_materials(lesson_id: int):

    require_lesson(lesson_id)

    return db.get_materials(lesson_id)


# QUIZ CENTRE

@app.get("/api/quiz/question")
def quiz_question():

    first = random.randint(2, 20)
    second = random.randint(2, 12)

    operator = random.choice(
        ["+", "-", "*"]
    )

    return {
        "first": first,
        "second": second,
        "operator": operator,
        "question": (
            f"{first} {operator} {second}"
        )
    }


@app.post("/api/quiz/answer")
def quiz_answer(request: QuizRequest):

    correct_answer = calculate_quiz(
        request.first,
        request.second,
        request.operator
    )

    is_correct = (
        request.user_answer == correct_answer
    )

    question = (
        f"{request.first} "
        f"{request.operator} "
        f"{request.second}"
    )

    db.save_quiz(
        question,
        request.user_answer,
        correct_answer
    )

    db.log_activity(
        "Quiz",
        "Completed a practice question"
    )

    return {
        "question": question,
        "is_correct": is_correct,
        "user_answer": request.user_answer,
        "correct_answer": correct_answer,
        "statistics": db.get_statistics()
    }


@app.get("/api/quiz/history")
def quiz_history():

    return db.get_quiz_history()


# PDF REPORT MANAGEMENT

@app.post("/api/reports/generate")
def generate_report(request: ReportRequest):

    lesson = require_lesson(
        request.lesson_id
    )

    materials = db.get_materials(
        request.lesson_id
    )

    sections = {}

    allowed_sections = {
        "summary",
        "key_points",
        "quiz",
        "flashcards",
        "questions"
    }

    for material in materials:

        material_type = material["material_type"]

        if (
            material_type in allowed_sections
            and material_type not in sections
        ):

            sections[material_type] = (
                material["content"]
            )

    file_path = pdf.export_learning(
        lesson["title"],
        lesson["content"],
        **sections
    )

    report_id = db.save_report(
        lesson["title"],
        "Learning Report",
        file_path
    )

    db.log_activity(
        "PDF Report",
        "Generated learning report"
    )

    return {
        "success": True,
        "report_id": report_id,
        "download_url": (
            f"/api/reports/{report_id}/download"
        )
    }


@app.get("/api/reports")
def get_reports():

    return [
        {
            "id": report["id"],
            "title": report["title"],
            "report_type": report["report_type"],
            "created_at": report["created_at"],
            "download_url": (
                f"/api/reports/{report['id']}/download"
            )
        }

        for report in db.get_reports()
    ]


@app.get("/api/reports/{report_id}/download")
def download_report(report_id: int):

    report = next(
        (
            item for item in db.get_reports()
            if item["id"] == report_id
        ),
        None
    )

    if report is None:

        raise HTTPException(
            status_code=404,
            detail="Report not found."
        )

    path = Path(
        report["file_path"]
    ).resolve()

    if (
        path.parent != REPORT_FOLDER
        or path.suffix.lower() != ".pdf"
        or not path.is_file()
    ):

        raise HTTPException(
            status_code=404,
            detail="Report file unavailable."
        )

    return FileResponse(
        path,
        media_type="application/pdf",
        filename=path.name
    )


# LEARNING ANALYTICS

@app.get("/api/analytics")
def analytics():

    return {
        "statistics": db.get_statistics(),
        "quiz_history": db.get_quiz_history(),
        "math_history": db.get_math_history(),
        "activities": db.get_activities(50)
    }

@app.get("/api/system/health")
def system_health():

    start_time = time.perf_counter()

    services = {
        "backend": {
            "status": "online",
            "message": "FastAPI is running"
        },
        "database": {
            "status": "offline",
            "message": "Database unavailable"
        },
        "ollama": {
            "status": "offline",
            "message": "Ollama is not running"
        },
        "model": {
            "status": "offline",
            "message": "AI model unavailable"
        }
    }

    # Check SQLite database

    try:
        with sqlite3.connect(
            str(db.db_path),
            timeout=3
        ) as connection:

            connection.execute(
                "SELECT COUNT(*) FROM lessons"
            ).fetchone()

        services["database"] = {
            "status": "online",
            "message": "SQLite database connected"
        }

    except Exception:
        services["database"]["message"] = (
            "Database connection failed"
        )

    # Check Ollama and installed AI models

    try:
        response = requests.get(
            "http://127.0.0.1:11434/api/tags",
            timeout=3
        )

        response.raise_for_status()

        services["ollama"] = {
            "status": "online",
            "message": "Ollama AI is running"
        }

        models = response.json().get("models", [])

        model_names = [
            model.get("name", "")
            for model in models
        ]

        if "qwen2.5:0.5b" in model_names:

            services["model"] = {
                "status": "online",
                "message": "Qwen 2.5 0.5B installed"
            }

        else:

            services["model"] = {
                "status": "offline",
                "message": "Required AI model not found"
            }

    except Exception:

        services["ollama"]["message"] = (
            "Unable to connect to Ollama"
        )

    online_services = sum(
        service["status"] == "online"
        for service in services.values()
    )

    health_percentage = round(
        online_services / len(services) * 100
    )

    response_time = round(
        (time.perf_counter() - start_time) * 1000,
        2
    )

    return {
        "application": "AirLearn AI Pro",
        "version": "1.0.0",
        "health_percentage": health_percentage,
        "online_services": online_services,
        "total_services": len(services),
        "response_time_ms": response_time,
        "services": services
    }
