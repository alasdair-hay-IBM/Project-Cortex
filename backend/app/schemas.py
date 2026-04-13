from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

TaskStatus = Literal["inbox", "scheduled", "done"]
TaskSource = Literal["manual", "brain_dump", "ai_decomposed"]
PomodoroType = Literal["work", "short_break", "long_break"]
PomodoroOutcome = Literal["completed", "partial", "abandoned"]


class TaskBase(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    priority: int = Field(default=3, ge=1, le=4)
    due_at: datetime | None = None
    estimated_minutes: int | None = Field(default=None, ge=0)
    status: TaskStatus = "inbox"
    source: TaskSource = "manual"
    parent_task_id: str | None = None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=500)
    priority: int | None = Field(default=None, ge=1, le=4)
    due_at: datetime | None = None
    estimated_minutes: int | None = Field(default=None, ge=0)
    status: TaskStatus | None = None
    parent_task_id: str | None = None


class TaskRead(TaskBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    created_at: datetime
    updated_at: datetime


class PomodoroStart(BaseModel):
    task_id: str | None = None
    type: PomodoroType = "work"


class PomodoroEnd(BaseModel):
    outcome: PomodoroOutcome = "completed"


class PomodoroSessionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    task_id: str | None
    started_at: datetime
    ended_at: datetime | None
    type: PomodoroType
    outcome: PomodoroOutcome | None


class BrainDumpCreate(BaseModel):
    text: str = Field(min_length=1, max_length=10_000)


class BrainDumpConvert(BaseModel):
    priority: int = Field(default=3, ge=1, le=4)
    estimated_minutes: int | None = Field(default=None, ge=0)


class BrainDumpRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    text: str
    created_at: datetime
    converted_to_task_id: str | None


class HealthRead(BaseModel):
    status: Literal["ok"] = "ok"
    llm_provider: str
