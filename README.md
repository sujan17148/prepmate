# 🎤 PrepMate – AI Assisted Interview Platform

**PrepMate** is a full-stack AI-powered interview preparation platform that helps users practice real interview scenarios using **voice-based interaction**, get **instant feedback**, and improve their skills through AI-driven evaluation.

It simulates a realistic interview experience using **Speech-to-Text (STT)**, **Text-to-Speech (TTS)** via Groq AI, and AI-generated questions based on a user's resume or job description.

---

## 🚀 Features

### 🎤 Voice-Based AI Mock Interview (Core Feature)

- Real-time voice interview powered by WebSockets (Socket.IO)
- AI interviewer speaks questions using Groq TTS (Orpheus model)
- User responds via microphone — recorded using MediaRecorder API
- Voice Activity Detection (VAD) using Web Audio API AnalyserNode for automatic silence detection
- Audio transcribed server-side using Groq Whisper STT
- Full cross-browser support including Brave, Chrome, Firefox, Safari, Edge
- Turn-based pipeline: speak → listen → process → repeat

---

### 🧠 Smart Question Generation

- Generates interview questions from:
  - Resume
  - Job Description
  - Selected role and difficulty
- Adaptive question distribution (easy / medium / hard)
- Background generation system (non-blocking)

---

### 📊 AI Interview Evaluation

- Post-interview scoring system:
  - Relevance Score
  - Clarity Score
  - Completeness Score
  - Overall Score
- AI-generated feedback:
  - Strengths
  - Weaknesses
  - Improvement suggestions
- Score generated asynchronously in background after interview completion

---

### 📚 Learn & Improve Feature

- "Learn More" explanation for each question
- AI explains concepts based on:
  - Question
  - User answer
  - Role context
  - Difficulty level

---

### 📄 Resume Analysis (Secondary Feature)

- Upload resume or select saved resume
- Compare against job description
- Extract:
  - Primary role
  - Experience years
  - Matching keywords
  - Missing skills
  - Coverage score
  - Jaccard similarity score
- Skill gap analysis with AI feedback

---

### 📊 Dashboard

- Interview statistics:
  - Total interviews
  - Completed interviews
  - Abandoned interviews
  - Average score
- Recent interview history

---

### 🔄 Interview Lifecycle Management

- `scheduled` → `in_progress` → `completed` / `abandoned`
- Join, resume, and retake via socket events
- Automatic abandonment on disconnect
- Retake clears previous answers and score

---

## 🧱 Tech Stack

### Frontend

- React + TypeScript
- React Query
- Axios
- TailwindCSS + ShadCN UI
- Socket.IO Client
- MediaRecorder API (audio recording)
- Web Audio API (VAD / playback)

### Backend

- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- Socket.IO (WebSocket server)
- JWT Authentication
- Groq AI API (Whisper STT + Orpheus TTS)
- Cloudinary (static audio assets)
- Background job processing

---

## 🔐 Authentication

- JWT-based authentication
- HTTP-only refresh tokens
- Access token rotation
- Secure cookie handling
- Socket authentication via JWT on connection

---

## ⚙️ System Design Highlights

- **Layered architecture**: Controllers → Services → Repositories
- **WebSocket-driven interview engine** — real-time turn-based pipeline
- **VAD-based silence detection** — no browser STT APIs, fully cross-platform
- **Socket session state** — interview data cached in `socket.data` to minimize DB calls
- **Async AI processing** — score generation runs in background after interview completion
- **Centralized error handling** — HTTP via Express middleware, WebSocket via error events
- **Standard API response format**:
  ```json
  {
    "message": "string",
    "data": {}
  }
  ```
- **Standard socket error format**:
  ```json
  {
    "success": false,
    "message": "string"
  }
  ```

---

## 📦 Key Modules

- Auth System (Login / Register / Refresh / Logout)
- Resume Processing System
- Interview Engine (Socket-based)
- AI Question Generator
- Voice Pipeline (STT + TTS + VAD)
- Scoring & Feedback Engine
- Explanation Engine
- Dashboard Analytics

---

## 🎙️ Voice Pipeline Flow

```
join/resume/retake
  └→ server fetches interview + questions
  └→ server speaks first question (TTS → audio blob)

client receives audio → plays it → mic opens (VAD active)
  └→ user speaks → silence detected (2s) → recording stops
  └→ blob sent to server via socket

server receives blob
  └→ transcribe (Groq Whisper)
  └→ save answer + increment count (parallel)
  └→ fetch next question → speak it (TTS)
  └→ repeat until last question

last question answered
  └→ server marks completed → generates score (background)
  └→ plays closing audio → client navigates to feedback
```

---

## 🧠 Design Philosophy

- Backend is the source of truth
- Frontend is reactive, not authoritative
- AI operations are asynchronous and resilient
- WebSocket session owns interview state during active sessions
- System prioritizes cross-platform compatibility and UX stability

---

## ⚠️ Known Limitations

- Groq free tier rate limits (TTS: 3600 TPD, STT: limited RPM)
- Score pipeline is async (eventual consistency)
- Single demo instance — not horizontally scaled (Socket.IO requires sticky sessions or Redis adapter for multi-node)

---

## 🚀 Future Improvements

- Audio streaming (chunk-based) instead of full blob per turn
- Redis adapter for horizontal Socket.IO scaling
- Structured logging and observability
- Interview replay timeline visualization
- ATS resume builder (planned)
- Pre-generated question audio cache to reduce TTS calls

---

## 📌 Project Status

- ✔ Core voice interview system complete
- ✔ WebSocket pipeline stable and cross-browser
- ✔ AI feedback system working
- ✔ Dashboard integrated
- ✔ Resume analysis working
- ✔ Demo-ready
