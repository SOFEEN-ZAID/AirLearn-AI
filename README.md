
# AirLearn AI Pro

### Intelligent Touchless Learning Platform

![Python](https://img.shields.io/badge/Python-3.12-blue)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green)
![OpenCV](https://img.shields.io/badge/OpenCV-Computer_Vision-red)
![TensorFlow](https://img.shields.io/badge/TensorFlow-Deep_Learning-orange)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hand_Tracking-purple)
![SQLite](https://img.shields.io/badge/SQLite-Database-blue)
![Ollama](https://img.shields.io/badge/Ollama-Local_AI-black)
![Platform](https://img.shields.io/badge/Platform-Windows-blue)

## Project Overview

AirLearn AI Pro is an intelligent learning platform
that combines artificial intelligence, computer vision,
deep learning, hand gesture recognition, voice commands,
and modern web technologies.

The platform allows users to interact with a virtual
whiteboard using hand gestures, recognize handwritten
digits, solve mathematical expressions, generate learning
materials, and control supported features through voice
commands.

The project includes two editions:

- Python Desktop Edition
- React Web Edition

## Key Features

### Computer Vision

- Real-time hand landmark detection
- Touchless air writing
- Gesture-based colour selection
- Virtual drawing toolbar
- Pen and eraser modes
- Adjustable brush size
- Undo and clear operations
- PNG drawing export

### Deep Learning

- CNN-based handwritten digit recognition
- MNIST dataset integration
- Multi-digit recognition
- Mathematical symbol recognition
- Handwritten expression recognition
- Geometric shape detection and correction

### Artificial Intelligence

- Local AI Tutor using Ollama
- Qwen 2.5 0.5B language model
- Step-by-step mathematical solutions
- Automatic note summarization
- Important key point extraction
- Flashcard generation
- Study question generation
- AI-generated practice quizzes

### Voice Assistant

- Speech-to-text recognition
- Text-to-speech responses
- Voice-based colour selection
- Voice-based drawing controls
- Camera control
- Brush size adjustment
- Voice-based page navigation
- Confirmation for clearing drawings

### Web Dashboard

- Interactive learning dashboard
- Smart virtual whiteboard
- AI air writing
- Mathematics solver
- AI Tutor
- Smart notes
- Learning studio
- Quiz centre
- Learning analytics
- PDF reports
- Desktop application launcher
- System health monitoring

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Web Application]
    A --> C[Python Desktop Application]

    B --> D[MediaPipe Browser Hand Tracking]
    B --> E[Web Speech API]
    B --> F[FastAPI Backend]

    F --> G[SQLite Database]
    F --> H[SymPy Math Engine]
    F --> I[Ollama Local AI]
    F --> J[PDF Report Generator]

    C --> K[OpenCV]
    C --> L[MediaPipe]
    C --> M[TensorFlow CNN]
    C --> N[Shape Recognition]
    C --> O[Desktop Voice Assistant]
    C --> H
    C --> I
```

## Technology Stack

| Category | Technology |
|----------|------------|
| Programming | Python, JavaScript |
| Frontend | React, Vite, CSS |
| Backend | FastAPI, Uvicorn |
| Computer Vision | OpenCV |
| Hand Tracking | MediaPipe |
| Deep Learning | TensorFlow, Keras |
| Dataset | MNIST |
| Mathematics | SymPy |
| Local LLM | Ollama, Qwen 2.5 |
| Database | SQLite |
| Visualization | Recharts, Matplotlib |
| PDF Generation | ReportLab |
| Voice Recognition | SpeechRecognition, Web Speech API |
| Text-to-Speech | Windows SAPI, Speech Synthesis |
| Version Control | Git, GitHub |

## Machine Learning Models

### CNN Handwriting Recognition

The desktop application uses a convolutional neural
network trained on the MNIST handwritten digit dataset.

Model architecture:

- Input layer: 28 x 28 grayscale image
- Convolutional layers
- ReLU activation
- Max pooling layers
- Flatten layer
- Dense layer
- Dropout regularization
- Softmax output layer

The model predicts handwritten digits from 0 to 9.

### Hand Gesture Recognition

MediaPipe detects 21 hand landmarks.

Landmark positions and geometric relationships are used
to identify supported drawing and selection gestures.

### Shape Recognition

OpenCV contour analysis and polygon approximation are
used to recognize supported geometric shapes.

### AI Tutor

Ollama runs the Qwen 2.5 language model locally to
generate educational explanations and study materials.

SymPy provides mathematical computation for supported
arithmetic expressions and linear equations.

## Gesture Controls

| Gesture | Action |
|---------|--------|
| Thumb and index pinch | Draw in browser |
| Index finger | Move cursor |
| Index and middle fingers | Select virtual tools |
| Open palm | Temporarily pause drawing |
| Two-finger toolbar selection | Select colour or tool |

Desktop gesture controls may differ from browser controls.

## Example Voice Commands

- Start camera
- Stop camera
- Select blue colour
- Select red colour
- Select eraser
- Select pen
- Increase brush size
- Decrease brush size
- Undo drawing
- Clear board
- Confirm clear
- Save drawing
- Pause drawing
- Resume drawing
- Open dashboard
- Open math solver
- Open AI tutor
- Open smart notes
- Open learning studio
- Open quiz
- Open analytics
- Open reports
- Open air writing
- System status

## Installation

### Prerequisites

- Windows
- Python 3.12
- Node.js and npm
- Git
- Ollama
- Webcam
- Microphone

### 1. Clone Repository

```bash
git clone https://github.com/SOFEEN-ZAID/AirLearn-AI.git
cd AirLearn-AI
```

### 2. Create Python Environment

```cmd
py -3.12 -m venv venv
venv\Scripts\activate.bat
```

### 3. Install Python Dependencies

```cmd
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Train CNN Model

```cmd
python train_model.py
```

The trained model is generated locally.

### 5. Install Ollama Model

Install Ollama from its official website:

https://ollama.com/

Then run:

```cmd
ollama pull qwen2.5:0.5b
```

### 6. Install Frontend Dependencies

```cmd
cd frontend
npm ci
```

Configure the frontend environment:

```cmd
copy .env.example .env
```

Prepare MediaPipe browser runtime files:

```cmd
mkdir public\mediapipe\wasm
xcopy "node_modules\@mediapipe\tasks-vision\wasm\*" "public\mediapipe\wasm\" /E /I /Y
```

Return to the project root:

```cmd
cd ..
```

## One-Click Launch

After completing the installation:

### Web Edition

Double-click:

```text
StartAirLearn.bat
```

The launcher starts Ollama, FastAPI and the React
development server and opens the website.

### Desktop Edition

Double-click:

```text
StartDesktop.bat
```

This launches the original Python computer vision
application.

Stop the browser camera before opening the desktop
application to avoid camera conflicts.

## Manual Execution

### Backend

```cmd
venv\Scripts\activate.bat
python -m uvicorn backend.api:app --host 127.0.0.1 --port 8000
```

### Frontend

Open a separate terminal:

```cmd
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

### Ollama

Open another terminal:

```cmd
ollama run qwen2.5:0.5b
```

### Desktop Application

From the project root:

```cmd
venv\Scripts\activate.bat
python main.py
```

## Application URLs

| Service | URL |
|---------|-----|
| Web Dashboard | http://127.0.0.1:5173/ |
| AI Air Writing | http://127.0.0.1:5173/#/air-writing |
| Desktop Launcher | http://127.0.0.1:5173/#/desktop |
| System Health | http://127.0.0.1:5173/#/system-health |
| Backend API | http://127.0.0.1:8000/ |
| API Documentation | http://127.0.0.1:8000/docs |
| System Health API | http://127.0.0.1:8000/api/system/health |

## Project Structure

```text
AirLearn-AI/
|
|-- backend/
|   |-- __init__.py
|   |-- api.py
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- vision/
|   |   |-- voice/
|   |   |-- App.jsx
|   |   |-- App.css
|   |-- package.json
|   |-- .env.example
|
|-- main.py
|-- hand_tracker.py
|-- drawing_engine.py
|-- whiteboard.py
|-- gesture_engine.py
|-- train_model.py
|-- digit_recognizer.py
|-- number_recognizer.py
|-- symbol_recognizer.py
|-- expression_recognizer.py
|-- shape_recognizer.py
|-- shape_integration.py
|-- math_engine.py
|-- math_integration.py
|-- step_solver.py
|-- ai_tutor.py
|-- voice_engine.py
|-- command_engine.py
|-- speech_engine.py
|-- voice_integration.py
|-- advanced_assistant.py
|-- notes_engine.py
|-- learning_engine.py
|-- database_engine.py
|-- pdf_engine.py
|-- requirements.txt
|-- StartAirLearn.bat
|-- StartDesktop.bat
|-- .gitignore
|-- README.md
```

## Security and Privacy

- Backend binds to localhost by default.
- Camera access requires user permission.
- Browser hand tracking runs locally.
- Voice recognition starts through explicit user action.
- Browser speech recognition may use online services.
- Private databases and generated reports are excluded
  from GitHub.
- Environment variables support API configuration.
- Mathematical input is validated before processing.
- The desktop launcher does not execute system commands
  automatically from the website.

## Limitations

- Handwriting recognition is primarily available in
  the desktop edition.
- Handwritten mathematical recognition requires review
  and correction when predictions are inaccurate.
- AI-generated educational content may contain errors.
- Gesture recognition depends on lighting, camera quality
  and hand positioning.
- Browser speech recognition may require internet access.
- The browser hand tracking model may require an initial
  internet download.
- The desktop and web editions do not synchronize live
  drawing data.
- The health monitor checks connectivity and model
  installation, not AI inference accuracy.
- The backend does not currently provide multi-user
  authentication and is intended for local use.

## Future Improvements

- Browser-based CNN handwriting recognition
- Advanced handwritten equation recognition
- Multilingual voice assistant
- User authentication
- Personalized learning recommendations
- Collaborative virtual whiteboards
- Secure cloud deployment
- Improved gesture recognition accuracy
- Mobile application integration

## Screenshots and Demonstration


## Screenshots

### Dashboard
![Dashboard](assets/dashboard.png)

### AI Air Writing
![Air Writing](assets/air-writing.png)

### Voice Assistant
![Voice Assistant](assets/voice-assistant.png)

### Mathematics Solver
![Math Solver](assets/math-solver.png)

### AI Tutor
![AI Tutor](assets/ai-tutor.png)

### Learning Studio
![Learning Studio](assets/learning-studio.png)

### Desktop Application
![Desktop](assets/desktop.png)

### System Health
![System Health](assets/system-health.png)


## Developer

**Sofeen Zaid**

Artificial Intelligence and Machine Learning Student

GitHub: https://github.com/SOFEEN-ZAID

## Project Purpose

This project demonstrates practical implementation
of computer vision, deep learning, artificial
intelligence, natural language interaction, full-stack
development and human-computer interaction.

---

AirLearn AI Pro — Intelligent Learning Beyond
Traditional Interfaces.
