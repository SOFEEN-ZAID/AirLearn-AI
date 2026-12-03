import axios from "axios";

const API_URL = (
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

const api = axios.create({
    baseURL: API_URL,

    timeout: 240000,

    headers: {
        "Content-Type": "application/json",
    },
});

// SYSTEM

export const getHealth = () =>
    api.get("/health");

export const getSystemHealth = () =>
    api.get("/system/health", {
        timeout: 10000,
    });

export const getDashboard = () =>
    api.get("/dashboard");

// MATHEMATICS

export const solveMath = (expression) =>
    api.post("/math/solve", {
        expression,
    });

export const explainMath = (expression) =>
    api.post("/tutor/explain", {
        expression,
    });

export const getMathHistory = () =>
    api.get("/math/history");

// SMART NOTES

export const getLessons = () =>
    api.get("/lessons");

export const getLesson = (id) =>
    api.get(`/lessons/${id}`);

export const createLesson = (title, content) =>
    api.post("/lessons", {
        title,
        content,
    });

export const updateLesson = (
        id,
        title,
        content
    ) =>
    api.put(`/lessons/${id}`, {
        title,
        content,
    });

export const deleteLesson = (id) =>
    api.delete(`/lessons/${id}`);

// LEARNING STUDIO

export const generateMaterial = (
        lessonId,
        type
    ) =>
    api.post("/learning/generate", {
        lesson_id: lessonId,
        material_type: type,
    });

export const getMaterials = (lessonId) =>
    api.get(`/learning/${lessonId}`);

// QUIZ

export const getQuizQuestion = () =>
    api.get("/quiz/question");

export const submitQuizAnswer = (
        question,
        answer
    ) =>
    api.post("/quiz/answer", {
        first: question.first,
        second: question.second,
        operator: question.operator,
        user_answer: answer,
    });

export const getQuizHistory = () =>
    api.get("/quiz/history");

// PDF REPORTS

export const generateReport = (lessonId) =>
    api.post("/reports/generate", {
        lesson_id: lessonId,
    });

export const getReports = () =>
    api.get("/reports");

export const getDownloadUrl = (id) =>
    `${API_URL}/reports/${id}/download`;

// ANALYTICS

export const getAnalytics = () =>
    api.get("/analytics");

export default api;