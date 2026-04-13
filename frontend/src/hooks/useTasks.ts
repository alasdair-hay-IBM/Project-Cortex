import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import React from "react";
import type { Priority } from "../components/TaskPanel/TaskCard";
import { tasksApi, brainDumpApi, type ApiTask, type ApiBrainDumpItem } from "../api/client";

const MINUTES_PER_POMODORO = 25;

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  estimatedPomodoros: number;
  completed: boolean;
  source: "manual" | "brain_dump" | "ai_decomposed";
}

export interface BrainDumpItem {
  id: string;
  text: string;
  createdAt: Date;
  convertedToTaskId: string | null;
}

interface TasksContextValue {
  tasks: Task[];
  loading: boolean;
  addTask: (
    title: string,
    priority: Priority,
    estimatedPomodoros: number,
    source?: Task["source"]
  ) => void;
  completeTask: (id: string) => void;
  uncompleteTask: (id: string) => void;
  focusedTaskId: string | null;
  setFocusedTaskId: (id: string | null) => void;
  brainDumpItems: BrainDumpItem[];
  addBrainDumpItem: (text: string) => void;
  removeBrainDumpItem: (id: string) => void;
  convertBrainDumpToTask: (itemId: string, priority: Priority, estimatedPomodoros: number) => void;
}

const TasksContext = createContext<TasksContextValue | null>(null);

function taskFromApi(t: ApiTask): Task {
  return {
    id: t.id,
    title: t.title,
    priority: t.priority as Priority,
    estimatedPomodoros: t.estimated_minutes ? Math.max(1, Math.round(t.estimated_minutes / MINUTES_PER_POMODORO)) : 0,
    completed: t.status === "done",
    source: t.source,
  };
}

function brainDumpFromApi(i: ApiBrainDumpItem): BrainDumpItem {
  return {
    id: i.id,
    text: i.text,
    createdAt: new Date(i.created_at),
    convertedToTaskId: i.converted_to_task_id,
  };
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [brainDumpItems, setBrainDumpItems] = useState<BrainDumpItem[]>([]);
  const [focusedTaskId, setFocusedTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([tasksApi.list(), brainDumpApi.list()])
      .then(([apiTasks, apiDumps]) => {
        if (cancelled) return;
        setTasks(apiTasks.map(taskFromApi));
        setBrainDumpItems(apiDumps.map(brainDumpFromApi));
      })
      .catch((err) => console.error("Failed to load initial data", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const addTask = useCallback(
    (title: string, priority: Priority, estimatedPomodoros: number, source: Task["source"] = "manual") => {
      const tempId = `temp-${crypto.randomUUID()}`;
      const optimistic: Task = { id: tempId, title, priority, estimatedPomodoros, completed: false, source };
      setTasks((prev) => [optimistic, ...prev]);

      tasksApi
        .create({
          title,
          priority,
          estimated_minutes: estimatedPomodoros * MINUTES_PER_POMODORO,
          source,
        })
        .then((created) => {
          setTasks((prev) => prev.map((t) => (t.id === tempId ? taskFromApi(created) : t)));
        })
        .catch((err) => {
          console.error("Failed to create task", err);
          setTasks((prev) => prev.filter((t) => t.id !== tempId));
        });
    },
    []
  );

  const completeTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: true } : t)));
    tasksApi.update(id, { status: "done" }).catch((err) => {
      console.error("Failed to complete task", err);
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: false } : t)));
    });
  }, []);

  const uncompleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: false } : t)));
    tasksApi.update(id, { status: "inbox" }).catch((err) => {
      console.error("Failed to uncomplete task", err);
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: true } : t)));
    });
  }, []);

  const addBrainDumpItem = useCallback((text: string) => {
    const tempId = `temp-${crypto.randomUUID()}`;
    const optimistic: BrainDumpItem = {
      id: tempId,
      text,
      createdAt: new Date(),
      convertedToTaskId: null,
    };
    setBrainDumpItems((prev) => [optimistic, ...prev]);

    brainDumpApi
      .create(text)
      .then((created) => {
        setBrainDumpItems((prev) => prev.map((i) => (i.id === tempId ? brainDumpFromApi(created) : i)));
      })
      .catch((err) => {
        console.error("Failed to create brain dump item", err);
        setBrainDumpItems((prev) => prev.filter((i) => i.id !== tempId));
      });
  }, []);

  const removeBrainDumpItem = useCallback((id: string) => {
    const previous = brainDumpItems;
    setBrainDumpItems((prev) => prev.filter((item) => item.id !== id));
    if (id.startsWith("temp-")) return;
    brainDumpApi.remove(id).catch((err) => {
      console.error("Failed to remove brain dump item", err);
      setBrainDumpItems(previous);
    });
  }, [brainDumpItems]);

  const convertBrainDumpToTask = useCallback(
    (itemId: string, priority: Priority, estimatedPomodoros: number) => {
      if (itemId.startsWith("temp-")) {
        console.warn("Brain dump item still syncing, try again in a moment");
        return;
      }
      brainDumpApi
        .convert(itemId, priority, estimatedPomodoros * MINUTES_PER_POMODORO)
        .then((createdTask) => {
          const mapped = taskFromApi(createdTask);
          setTasks((prev) => [mapped, ...prev]);
          setBrainDumpItems((prev) =>
            prev.map((i) => (i.id === itemId ? { ...i, convertedToTaskId: mapped.id } : i))
          );
        })
        .catch((err) => console.error("Failed to convert brain dump item", err));
    },
    []
  );

  return React.createElement(
    TasksContext.Provider,
    {
      value: {
        tasks,
        loading,
        addTask,
        completeTask,
        uncompleteTask,
        focusedTaskId,
        setFocusedTaskId,
        brainDumpItems,
        addBrainDumpItem,
        removeBrainDumpItem,
        convertBrainDumpToTask,
      },
    },
    children
  );
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used within TasksProvider");
  return ctx;
}
