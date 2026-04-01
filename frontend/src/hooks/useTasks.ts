import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import React from "react";
import type { Priority } from "../components/TaskPanel/TaskCard";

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
  addTask: (title: string, priority: Priority, estimatedPomodoros: number, source?: Task["source"]) => string;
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

// Seed with placeholder tasks so the app isn't empty
const PLACEHOLDER_TASKS: Task[] = [
  {
    id: "demo-1",
    title: "Write quarterly report",
    priority: 1,
    estimatedPomodoros: 3,
    completed: false,
    source: "manual",
  },
  {
    id: "demo-2",
    title: "Review pull requests",
    priority: 2,
    estimatedPomodoros: 2,
    completed: false,
    source: "manual",
  },
  {
    id: "demo-3",
    title: "Update project documentation",
    priority: 3,
    estimatedPomodoros: 1,
    completed: false,
    source: "manual",
  },
];

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(PLACEHOLDER_TASKS);
  const [focusedTaskId, setFocusedTaskId] = useState<string | null>(null);
  const [brainDumpItems, setBrainDumpItems] = useState<BrainDumpItem[]>([]);

  const addTask = useCallback(
    (title: string, priority: Priority, estimatedPomodoros: number, source: Task["source"] = "manual"): string => {
      const id = crypto.randomUUID();
      setTasks((prev) => [
        { id, title, priority, estimatedPomodoros, completed: false, source },
        ...prev,
      ]);
      return id;
    },
    []
  );

  const completeTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: true } : t))
    );
  }, []);

  const uncompleteTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: false } : t))
    );
  }, []);

  const addBrainDumpItem = useCallback((text: string) => {
    setBrainDumpItems((prev) => [
      { id: crypto.randomUUID(), text, createdAt: new Date(), convertedToTaskId: null },
      ...prev,
    ]);
  }, []);

  const removeBrainDumpItem = useCallback((id: string) => {
    setBrainDumpItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const convertBrainDumpToTask = useCallback(
    (itemId: string, priority: Priority, estimatedPomodoros: number) => {
      setBrainDumpItems((prev) => {
        const item = prev.find((i) => i.id === itemId);
        if (!item || item.convertedToTaskId) return prev;

        const taskId = crypto.randomUUID();
        setTasks((prevTasks) => [
          { id: taskId, title: item.text, priority, estimatedPomodoros, completed: false, source: "brain_dump" },
          ...prevTasks,
        ]);

        return prev.map((i) =>
          i.id === itemId ? { ...i, convertedToTaskId: taskId } : i
        );
      });
    },
    []
  );

  return React.createElement(
    TasksContext.Provider,
    {
      value: {
        tasks, addTask, completeTask, uncompleteTask,
        focusedTaskId, setFocusedTaskId,
        brainDumpItems, addBrainDumpItem, removeBrainDumpItem, convertBrainDumpToTask,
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
