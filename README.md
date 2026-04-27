# 🎤 PrepMate – AI Assisted Interview Platform

**PrepMate** is a full-stack AI-powered interview preparation platform that helps users practice real interview scenarios using **voice-based interaction**, get **instant feedback**, and improve their skills through AI-driven evaluation.

It simulates a realistic interview experience using **Speech-to-Text (STT)**, **Text-to-Speech (TTS)**, and AI-generated questions based on a user's resume or job description.

---

## 🚀 Features

### 🎯 AI Mock Interview (Core Feature)

- Voice-based real-time interview system
- AI interviewer asks questions dynamically
- Users respond using speech input (STT)
- AI responds using voice output (TTS)
- Fully state-managed interview lifecycle

---

### 🧠 Smart Question Generation

- Generates interview questions from:
  - Resume
  - Job Description
  - Selected role & difficulty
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

---

### 📚 Learn & Improve Feature

- “Learn More” explanation for each question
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

- Scheduled → In Progress → Completed / Abandoned
- Ping-based heartbeat system (25s interval)
- Cron cleanup for stale interviews
- Retake abandoned interviews

---

## 🧱 Tech Stack

### Frontend

- React + TypeScript
- React Query
- Axios
- TailwindCSS
- Voice APIs (STT / TTS)

### Backend

- Node.js + Express
- Postgres
- JWT Authentication
- Groq AI API
- Background job processing

---

## 🔐 Authentication

- JWT-based authentication
- HTTP-only refresh tokens
- Access token rotation
- Secure cookie handling

---

## ⚙️ System Design Highlights

- **Layered architecture**:
  - Controllers → Services → Repositories
- **Async AI processing** (background jobs)
- **Centralized error handling** middleware
- **State-driven interview system**
- **Polling-based real-time updates**
- **Standard API response format**:
  ```json
  {
    "message": "string",
    "data": {}
  }
  ```

---

## 📦 Key Modules

- Auth System (Login / Register / Refresh / Logout)
- Resume Processing System
- Interview Engine
- AI Question Generator
- Scoring & Feedback Engine
- Explanation Engine
- Dashboard Analytics

---

## 🧠 Design Philosophy

- Backend is the source of truth
- Frontend is reactive, not authoritative
- AI operations are asynchronous and resilient
- System prioritizes user experience over strict sync consistency

---

## ⚠️ Known Limitations

- Limited observability/logging system
- Score pipeline is async (eventual consistency)
- QA structure not fully normalized for analytics yet

---

## 🚀 Future Improvements

- Migrate backend to TypeScript
- Introduce Prisma ORM
- Add structured logging system
- Improve analytics layer
- Add interview replay timeline visualization
- ATS resume builder (planned)

---

## 📌 Project Status

- ✔ Core system complete
- ✔ Interview engine stable
- ✔ AI feedback system working
- ✔ Dashboard integrated
- ✔ Demo-ready
