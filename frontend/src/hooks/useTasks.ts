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

function isTempId(id: string): boolean {
  return id.startsWith("temp-");
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function reconcileCreatedTask(tasks: Task[], tempId: string, createdTask: ApiTask): Task[] {
  const mappedTask = taskFromApi(createdTask);
  let replacedTemp = false;
  const updatedTasks = tasks.map((task) => {
    if (task.id === tempId) {
      replacedTemp = true;
      return mappedTask;
    }
    return task.id === mappedTask.id ? mappedTask : task;
  });

  if (!replacedTemp && !updatedTasks.some((task) => task.id === mappedTask.id)) {
    return [mappedTask, ...updatedTasks];
  }

  return dedupeById(updatedTasks);
}

export function removeOptimisticTask(tasks: Task[], tempId: string): Task[] {
  return tasks.filter((task) => task.id !== tempId);
}

export function reconcileFocusedTaskId(
  focusedTaskId: string | null,
  tempId: string,
  nextId: string | null
): string | null {
  return focusedTaskId === tempId ? nextId : focusedTaskId;
}

export function mergeHydratedTasks(currentTasks: Task[], apiTasks: ApiTask[]): Task[] {
  const optimisticTasks = currentTasks.filter((task) => isTempId(task.id));
  return [...apiTasks.map(taskFromApi), ...optimisticTasks];
}

export function reconcileCreatedBrainDumpItem(
  items: BrainDumpItem[],
  tempId: string,
  createdItem: ApiBrainDumpItem
): BrainDumpItem[] {
  const mappedItem = brainDumpFromApi(createdItem);
  let replacedTemp = false;
  const updatedItems = items.map((item) => {
    if (item.id === tempId) {
      replacedTemp = true;
      return mappedItem;
    }
    return item.id === mappedItem.id ? mappedItem : item;
  });

  if (!replacedTemp && !updatedItems.some((item) => item.id === mappedItem.id)) {
    return [mappedItem, ...updatedItems];
  }

  return dedupeById(updatedItems);
}

export function mergeHydratedBrainDumpItems(
  currentItems: BrainDumpItem[],
  apiItems: ApiBrainDumpItem[]
): BrainDumpItem[] {
  const optimisticItems = currentItems.filter((item) => isTempId(item.id));
  return [...apiItems.map(brainDumpFromApi), ...optimisticItems];
}

export function restoreRemovedBrainDumpItem(
  items: BrainDumpItem[],
  removedItem: BrainDumpItem
): BrainDumpItem[] {
  if (items.some((item) => item.id === removedItem.id)) {
    return items;
  }

  return [...items, removedItem].sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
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
        setTasks((prev) => mergeHydratedTasks(prev, apiTasks));
        setBrainDumpItems((prev) => mergeHydratedBrainDumpItems(prev, apiDumps));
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
          setTasks((prev) => reconcileCreatedTask(prev, tempId, created));
          setFocusedTaskId((prev) => reconcileFocusedTaskId(prev, tempId, created.id));
        })
        .catch((err) => {
          console.error("Failed to create task", err);
          setTasks((prev) => removeOptimisticTask(prev, tempId));
          setFocusedTaskId((prev) => reconcileFocusedTaskId(prev, tempId, null));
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
        setBrainDumpItems((prev) => reconcileCreatedBrainDumpItem(prev, tempId, created));
      })
      .catch((err) => {
        console.error("Failed to create brain dump item", err);
        setBrainDumpItems((prev) => prev.filter((i) => i.id !== tempId));
      });
  }, []);

  const removeBrainDumpItem = useCallback((id: string) => {
    const removedItem = brainDumpItems.find((item) => item.id === id);
    setBrainDumpItems((prev) => prev.filter((item) => item.id !== id));
    if (id.startsWith("temp-")) return;
    brainDumpApi.remove(id).catch((err) => {
      console.error("Failed to remove brain dump item", err);
      if (removedItem) {
        setBrainDumpItems((prev) => restoreRemovedBrainDumpItem(prev, removedItem));
      }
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
