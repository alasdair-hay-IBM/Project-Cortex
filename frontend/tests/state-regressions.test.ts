import { describe, expect, test } from "bun:test";

import type { ApiBrainDumpItem, ApiTask, PomodoroOutcome } from "../src/api/client";
import {
  createPomodoroSessionCoordinator,
  type TimerPhase,
} from "../src/hooks/usePomodoro";
import {
  mergeHydratedBrainDumpItems,
  mergeHydratedTasks,
  reconcileCreatedTask,
  reconcileCreatedBrainDumpItem,
  reconcileFocusedTaskId,
  removeOptimisticTask,
  restoreRemovedBrainDumpItem,
  type BrainDumpItem,
  type Task,
} from "../src/hooks/useTasks";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "temp-task-1",
    title: "Write Cortex review",
    priority: 2,
    estimatedPomodoros: 2,
    completed: false,
    source: "manual",
    ...overrides,
  };
}

function createApiTask(overrides: Partial<ApiTask> = {}): ApiTask {
  return {
    id: "task-1",
    title: "Write Cortex review",
    priority: 2,
    estimated_minutes: 50,
    due_at: null,
    status: "inbox",
    source: "manual",
    parent_task_id: null,
    created_at: "2026-04-13T12:00:00.000Z",
    updated_at: "2026-04-13T12:00:00.000Z",
    ...overrides,
  };
}

function createBrainDumpItem(overrides: Partial<BrainDumpItem> = {}): BrainDumpItem {
  return {
    id: "temp-brain-1",
    text: "Capture a loose thought",
    createdAt: new Date("2026-04-13T12:00:00.000Z"),
    convertedToTaskId: null,
    ...overrides,
  };
}

function createApiBrainDumpItem(overrides: Partial<ApiBrainDumpItem> = {}): ApiBrainDumpItem {
  return {
    id: "brain-1",
    text: "Capture a loose thought",
    created_at: "2026-04-13T12:00:00.000Z",
    converted_to_task_id: null,
    ...overrides,
  };
}

describe("createPomodoroSessionCoordinator", () => {
  test("ends a session even if stop happens before start resolves", async () => {
    const startRequest = deferred<{ id: string }>();
    const ended: Array<{ id: string; outcome: PomodoroOutcome }> = [];
    const errors: string[] = [];

    const coordinator = createPomodoroSessionCoordinator(
      (_phase: TimerPhase, _taskId: string | null) => startRequest.promise,
      async (sessionId, outcome) => {
        ended.push({ id: sessionId, outcome });
      },
      () => "task-1",
      (message) => {
        errors.push(message);
      }
    );

    coordinator.start("work");
    const endPromise = coordinator.end("abandoned");

    startRequest.resolve({ id: "session-1" });
    await endPromise;

    expect(ended).toEqual([{ id: "session-1", outcome: "abandoned" }]);
    expect(errors).toEqual([]);
  });

  test("keeps the stronger terminal outcome during cleanup races", async () => {
    const startRequest = deferred<{ id: string }>();
    const ended: Array<{ id: string; outcome: PomodoroOutcome }> = [];

    const coordinator = createPomodoroSessionCoordinator(
      () => startRequest.promise,
      async (sessionId, outcome) => {
        ended.push({ id: sessionId, outcome });
      },
      () => "task-1",
      () => undefined
    );

    coordinator.start("work");
    const completePromise = coordinator.end("completed");
    const cleanupPromise = coordinator.cleanup();

    startRequest.resolve({ id: "session-2" });
    await Promise.all([completePromise, cleanupPromise]);

    expect(ended).toEqual([{ id: "session-2", outcome: "completed" }]);
  });
});

describe("optimistic task reconciliation", () => {
  test("replaces the temp task and carries focus to the real id", () => {
    const tempTask = createTask();
    const createdTask = createApiTask({ id: "task-real-1" });

    const tasks = reconcileCreatedTask([tempTask], tempTask.id, createdTask);
    const focusedTaskId = reconcileFocusedTaskId(tempTask.id, tempTask.id, createdTask.id);

    expect(tasks[0]?.id).toBe("task-real-1");
    expect(focusedTaskId).toBe("task-real-1");
  });

  test("clears focus if an optimistic task create rolls back", () => {
    const tempTask = createTask();

    const tasks = removeOptimisticTask([tempTask], tempTask.id);
    const focusedTaskId = reconcileFocusedTaskId(tempTask.id, tempTask.id, null);

    expect(tasks).toEqual([]);
    expect(focusedTaskId).toBeNull();
  });

  test("preserves optimistic tasks during initial hydration and backfills the real task id later", () => {
    const optimisticTask = createTask({ id: "temp-task-2", title: "Inbox capture" });
    const existingTask = createApiTask({ id: "task-existing", title: "Existing task" });
    const createdTask = createApiTask({ id: "task-real-2", title: optimisticTask.title });

    const hydrated = mergeHydratedTasks([optimisticTask], [existingTask]);
    const reconciled = reconcileCreatedTask(hydrated, optimisticTask.id, createdTask);

    expect(hydrated.map((task) => task.id)).toEqual(["task-existing", "temp-task-2"]);
    expect(reconciled.map((task) => task.id)).toEqual(["task-existing", "task-real-2"]);
  });

  test("inserts the confirmed task if hydration already dropped the temp id", () => {
    const existingTask = createTask({ id: "task-existing", title: "Existing task" });
    const createdTask = createApiTask({ id: "task-real-3", title: "Fresh task" });

    const reconciled = reconcileCreatedTask([existingTask], "temp-missing", createdTask);

    expect(reconciled.map((task) => task.id)).toEqual(["task-real-3", "task-existing"]);
  });
});

describe("brain dump optimistic reconciliation", () => {
  test("preserves optimistic brain dump items during hydration and swaps in the real item", () => {
    const optimisticItem = createBrainDumpItem({ id: "temp-brain-2", text: "Dump first" });
    const existingItem = createApiBrainDumpItem({ id: "brain-existing", text: "Already saved" });
    const createdItem = createApiBrainDumpItem({ id: "brain-real-2", text: optimisticItem.text });

    const hydrated = mergeHydratedBrainDumpItems([optimisticItem], [existingItem]);
    const reconciled = reconcileCreatedBrainDumpItem(hydrated, optimisticItem.id, createdItem);

    expect(hydrated.map((item) => item.id)).toEqual(["brain-existing", "temp-brain-2"]);
    expect(reconciled.map((item) => item.id)).toEqual(["brain-existing", "brain-real-2"]);
  });

  test("restores only the failed delete target without clobbering newer state", () => {
    const removedItem = createBrainDumpItem({
      id: "brain-removed",
      text: "Removed item",
      createdAt: new Date("2026-04-13T12:00:00.000Z"),
    });
    const newerItem = createBrainDumpItem({
      id: "brain-newer",
      text: "Added while delete was in flight",
      createdAt: new Date("2026-04-13T13:00:00.000Z"),
    });
    const survivingItem = createBrainDumpItem({
      id: "brain-survivor",
      text: "Still there",
      createdAt: new Date("2026-04-13T11:00:00.000Z"),
    });

    const restored = restoreRemovedBrainDumpItem([newerItem, survivingItem], removedItem);

    expect(restored.map((item) => item.id)).toEqual(["brain-newer", "brain-removed", "brain-survivor"]);
  });
});
