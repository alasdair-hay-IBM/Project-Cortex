export const API_BASE = "/api";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new ApiError(res.status, body || res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export type TaskStatus = "inbox" | "scheduled" | "done";
export type TaskSource = "manual" | "brain_dump" | "ai_decomposed";

export interface ApiTask {
  id: string;
  title: string;
  priority: number;
  due_at: string | null;
  estimated_minutes: number | null;
  status: TaskStatus;
  source: TaskSource;
  parent_task_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiTaskCreate {
  title: string;
  priority: number;
  estimated_minutes?: number | null;
  source?: TaskSource;
  status?: TaskStatus;
}

export interface ApiTaskUpdate {
  title?: string;
  priority?: number;
  estimated_minutes?: number | null;
  status?: TaskStatus;
}

export const tasksApi = {
  list: () => request<ApiTask[]>("/tasks"),
  create: (payload: ApiTaskCreate) =>
    request<ApiTask>("/tasks", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: ApiTaskUpdate) =>
    request<ApiTask>(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  remove: (id: string) => request<void>(`/tasks/${id}`, { method: "DELETE" }),
};

export interface ApiBrainDumpItem {
  id: string;
  text: string;
  created_at: string;
  converted_to_task_id: string | null;
}

export const brainDumpApi = {
  list: () => request<ApiBrainDumpItem[]>("/brain-dump"),
  create: (text: string) =>
    request<ApiBrainDumpItem>("/brain-dump", {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
  remove: (id: string) => request<void>(`/brain-dump/${id}`, { method: "DELETE" }),
  convert: (id: string, priority: number, estimated_minutes: number | null) =>
    request<ApiTask>(`/brain-dump/${id}/convert`, {
      method: "POST",
      body: JSON.stringify({ priority, estimated_minutes }),
    }),
};

export type PomodoroType = "work" | "short_break" | "long_break";
export type PomodoroOutcome = "completed" | "partial" | "abandoned";

export interface ApiPomodoroSession {
  id: string;
  task_id: string | null;
  started_at: string;
  ended_at: string | null;
  type: PomodoroType;
  outcome: PomodoroOutcome | null;
}

export const pomodoroApi = {
  start: (type: PomodoroType, task_id: string | null) =>
    request<ApiPomodoroSession>("/pomodoro/start", {
      method: "POST",
      body: JSON.stringify({ type, task_id }),
    }),
  end: (sessionId: string, outcome: PomodoroOutcome) =>
    request<ApiPomodoroSession>(`/pomodoro/${sessionId}/end`, {
      method: "POST",
      body: JSON.stringify({ outcome }),
    }),
};
