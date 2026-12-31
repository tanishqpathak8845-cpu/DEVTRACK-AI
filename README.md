# DEVTRACK AI

**Your Personal AI Learning Mentor & Developer Preparation Tracker**

A full-stack, MongoDB-backed learning management platform built for aspiring AI Full-Stack Developers and Software Engineers. Track every subject, language, topic, subtopic, revision, quiz, daily goal, streak, and achievement — guided by an AI mentor grounded in your actual saved progress.

---

## Key Features

- **46 Independent Subjects & 522 Detailed Topics** across:
  - Programming Languages: C, C++, Python
  - Web Development: HTML, CSS, JavaScript, TypeScript, React/Next.js, Node/Express Backend, Databases, Web Tech
  - Data Structures & Algorithms: Full 68-topic roadmap with Easy/Medium/Hard practice problems & patterns
  - Core CS: OOP, Operating Systems, DBMS, Computer Networks
  - Artificial Intelligence: AI Fundamentals, Math for AI, Machine Learning, Deep Learning, Generative AI, AI Full-Stack
  - Engineering, Cloud & Career: Computer Fundamentals, Discrete Math, SWE, System Design, LLD, HLD, Design Patterns, Linux/CLI, Git/GitHub, Cybersecurity, Cloud, AWS, GCP, Azure, DevOps, Docker/K8s, Testing, APIs, Data Engineering, Data Analytics, Communication, Technical Interviews, Aptitude
- **Separate Completion & Mastery Tracking**: Completing a topic gives a green tick and schedules spaced repetition, without falsely marking it as Mastered.
- **DEVTRACK AI Mentor**: Real Gemini API or OpenAI-compatible LLM integration grounded with your live MongoDB progress, weak subjects, revisions, and quiz results. Automatically falls back to an honest, data-computed offline analysis mode if no API key is configured.
- **Daily Study Planner & Pomodoro Timer**: Auto-plan realistic daily schedules based on pending topics and overdue revisions, track study sessions, and carry over incomplete goals.
- **Tests & Quizzes**: Timed topic/subject MCQs with explanations, weak-concept tracking, score history, and automatic revision adjustment. Passing a quiz never falsely marks a topic completed.
- **Spaced Repetition Revision Center**: Day 1, 3, 7, 14, 30 intervals adjusted by recall quality.
- **Analytics, Gamification & Reports**: Interactive Recharts dashboards, XP/levels, 16 achievement badges, streaks, activity history, PDF export (print view), and JSON backup/restore.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons
- **Backend**: Node.js, Express, TypeScript, Zod, bcryptjs, JWT (httpOnly cookie + Bearer)
- **Database**: MongoDB + Mongoose
- **AI**: Google Gemini API (`GEMINI_API_KEY`) or any OpenAI-compatible endpoint (`OPENAI_API_KEY` + `OPENAI_BASE_URL`)

---

## Getting Started

### 1. Prerequisites
- Node.js 18+ (tested on v25)
- MongoDB (local instance or free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and fill in your values:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGODB_URI=mongodb://127.0.0.1:27017/devtrack_ai
JWT_SECRET=your-long-random-secret-key

# Optional: configure one for live AI tutoring & AI-generated quizzes
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-2.0-flash

# Or any OpenAI-compatible provider (OpenAI, Groq, OpenRouter, Ollama)
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

### 4. Seed the Syllabus (Automatic on Startup)
The server automatically syncs all 46 subjects and topics into MongoDB on startup (idempotently). You can also run it manually:
```bash
npm run seed
```

### 5. Run Development Servers
In two terminals:
```bash
npm run dev:server
npm run dev:client
```
Then open `http://localhost:5173`.

---

## Production Build

```bash
npm run build
```

- Server builds to `server/dist/` (`npm start --prefix server`).
- Client builds to `client/dist/` (deploy to Vercel, Netlify, or serve behind Nginx with `/api` proxied to the Express server).

---

## Deployment Checklist

1. Provision a MongoDB Atlas cluster and set `MONGODB_URI` in your backend host (Render, Railway, Fly.io, VPS).
2. Set a strong `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV=production`.
3. Add `GEMINI_API_KEY` or `OPENAI_API_KEY` on the backend only (never expose keys in frontend env).
4. Deploy `client/` to Vercel/Netlify and configure `/api` rewrite/proxy to your backend URL.

---

## License

MIT
