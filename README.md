# Project-Cortex
A simple project building an AI-first desktop app to unify calendars with smart todo list and pomodoro timers.

## What ships in `v0.1.0.0`

- Dashboard for task capture, prioritization, and weekly planning context
- Brain Dump capture flow with convert-to-task support
- Focus Mode with pomodoro session tracking
- Weekly Block planning surface with mobile-responsive layout
- FastAPI backend with SQLite persistence and Alembic migrations

## Stack

- Frontend: React 19, Vite, TypeScript
- Backend: FastAPI, SQLAlchemy, Alembic, SQLite
- Tests: Bun for frontend regressions, `unittest` for backend integrity checks

## Quick Start

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

### Backend

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate
pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8765
```

The frontend dev server proxies `/api` requests to `http://localhost:8765`.

## Verification

```bash
backend\.venv\Scripts\python.exe -m unittest backend.tests.test_config backend.tests.test_brain_dump_integrity
"$HOME\.bun\bin\bun.exe" test frontend/tests/state-regressions.test.ts
"$HOME\.bun\bin\bun.exe" test frontend/tests/nav-rail.regression-1.test.tsx
cd frontend && npm run build
```

## Project Docs

- [CHANGELOG.md](CHANGELOG.md)
- [DESIGN.md](DESIGN.md)
- [TODOS.md](TODOS.md)
- [backend/README.md](backend/README.md)
