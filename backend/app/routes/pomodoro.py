from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import PomodoroSession, Task
from ..schemas import PomodoroEnd, PomodoroSessionRead, PomodoroStart

router = APIRouter(prefix="/pomodoro", tags=["pomodoro"])


@router.post("/start", response_model=PomodoroSessionRead, status_code=status.HTTP_201_CREATED)
def start_session(payload: PomodoroStart, db: Session = Depends(get_db)) -> PomodoroSession:
    if payload.task_id is not None and db.get(Task, payload.task_id) is None:
        raise HTTPException(status_code=404, detail="Task not found")
    session = PomodoroSession(task_id=payload.task_id, type=payload.type)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.post("/{session_id}/end", response_model=PomodoroSessionRead)
def end_session(
    session_id: str, payload: PomodoroEnd, db: Session = Depends(get_db)
) -> PomodoroSession:
    session = db.get(PomodoroSession, session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.ended_at is not None:
        raise HTTPException(status_code=409, detail="Session already ended")
    session.ended_at = datetime.now(timezone.utc)
    session.outcome = payload.outcome
    db.commit()
    db.refresh(session)
    return session
