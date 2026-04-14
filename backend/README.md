# Cortex Backend

FastAPI + SQLAlchemy + Alembic + SQLite. Phase 0 scope: task CRUD, pomodoro
session logging, brain dump capture/convert, health check, and a stub LLM
provider abstraction.

## Setup

```
cd backend
python -m venv .venv
.venv/Scripts/activate     # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
```

## Run

```
uvicorn app.main:app --reload --port 8765
```

The frontend dev server (`localhost:5173`) proxies `/api` to `localhost:8765`.

## Endpoints

| Method | Path                              | Purpose                          |
| ------ | --------------------------------- | -------------------------------- |
| GET    | `/api/health`                     | Health + active LLM provider     |
| GET    | `/api/tasks`                      | List tasks                       |
| POST   | `/api/tasks`                      | Create task                      |
| GET    | `/api/tasks/{id}`                 | Get task                         |
| PUT    | `/api/tasks/{id}`                 | Update task                      |
| DELETE | `/api/tasks/{id}`                 | Delete task                      |
| POST   | `/api/pomodoro/start`             | Start session (work/break)       |
| POST   | `/api/pomodoro/{id}/end`          | End session with outcome         |
| GET    | `/api/brain-dump`                 | List brain dump items            |
| POST   | `/api/brain-dump`                 | Capture new item                 |
| DELETE | `/api/brain-dump/{id}`            | Dismiss item                     |
| POST   | `/api/brain-dump/{id}/convert`    | Convert item into a task         |

Interactive docs: `http://localhost:8765/docs`.

## Schema changes

```
alembic revision --autogenerate -m "your change"
alembic upgrade head
```

Stub tables (`calendar_providers`, `events`, `sync_state`, `token_usage`,
`ai_suggestions`) exist but have no routes yet — they land with Phase 1+.

## LLM provider

`app/llm/provider.py` defines the `LLMProvider` protocol plus a `StubProvider`.
`LLM_PROVIDER=stub` is the default. Real providers (Anthropic, OpenAI, Ollama)
get wired in when Phase 3 ("What Now?" engine) lands.
