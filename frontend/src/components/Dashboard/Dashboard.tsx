import { useState } from "react";
import { Card, PillButton, Input } from "../ui";
import { TaskCard } from "../TaskPanel/TaskCard";
import { useTasks } from "../../hooks/useTasks";
import type { Priority } from "../TaskPanel/TaskCard";
import type { Mode } from "../ui";

interface DashboardProps {
  onNavigate?: (mode: Mode) => void;
  onFocusTask?: (taskId: string) => void;
}

export function Dashboard({ onNavigate, onFocusTask }: DashboardProps) {
  const { tasks, addTask, completeTask, uncompleteTask } = useTasks();
  const [showNewTask, setShowNewTask] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>(2);
  const [newPomodoros, setNewPomodoros] = useState(1);

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);
  const topPriorityTask = activeTasks.reduce<(typeof activeTasks)[number] | null>(
    (best, task) => {
      if (!best || task.priority < best.priority) return task;
      return best;
    },
    null
  );

  const handleAddTask = () => {
    if (!newTitle.trim()) return;
    addTask(newTitle.trim(), newPriority, newPomodoros);
    setNewTitle("");
    setNewPriority(2);
    setNewPomodoros(1);
    setShowNewTask(false);
  };

  return (
    <div className="flex h-full">
      {/* Task Stack -- 600px center column */}
      <div className="flex-1 max-w-[600px] space-y-4 overflow-auto p-4 sm:p-6">
        {/* Executive Summary */}
        <div className="flex items-center justify-between text-sm text-muted">
          <span className="font-[family-name:var(--font-heading)] text-lg text-text">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </span>
          <span>{activeTasks.length} tasks today</span>
        </div>

        {/* What Now? AI Card -- hero position */}
        <Card className="border-l-0">
          <h2 className="font-[family-name:var(--font-heading)] text-xl mb-2">
            What Now?
          </h2>
          {topPriorityTask ? (
            <p className="text-muted text-sm">
              Here's your top priority: <span className="text-text font-medium">{topPriorityTask.title}</span>
            </p>
          ) : (
            <p className="text-muted text-sm">
              Welcome to Cortex. Add your first task to get started.
            </p>
          )}
          <div className="mt-4">
            <PillButton onClick={() => setShowNewTask(true)}>New Task</PillButton>
          </div>
        </Card>

        {/* Inline new task form */}
        {showNewTask && (
          <Card>
            <div className="space-y-3">
              <Input
                placeholder="What do you need to do?"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
                autoFocus
              />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-muted">Priority:</span>
                  {([1, 2, 3, 4] as Priority[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setNewPriority(p)}
                      className={[
                        "w-8 h-8 rounded-mini text-sm font-medium transition-all cursor-pointer",
                        newPriority === p
                          ? "bg-primary text-surface shadow-[var(--shadow-raised)]"
                          : "bg-surface text-muted hover:text-text",
                      ].join(" ")}
                    >
                      P{p}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-muted">Pomodoros:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setNewPomodoros(n)}
                      className={[
                        "w-6 h-6 rounded-full text-xs transition-all cursor-pointer",
                        newPomodoros >= n
                          ? "bg-primary text-surface"
                          : "border border-muted text-muted hover:border-text",
                      ].join(" ")}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <PillButton className="w-full sm:w-auto" onClick={handleAddTask}>
                  Add Task
                </PillButton>
                <PillButton
                  className="w-full sm:w-auto"
                  variant="ghost"
                  onClick={() => setShowNewTask(false)}
                >
                  Cancel
                </PillButton>
              </div>
            </div>
          </Card>
        )}

        {/* Active task list */}
        {activeTasks.length > 0 ? (
          <div className="space-y-3">
            {activeTasks.map((task) => (
              <TaskCard
                key={task.id}
                id={task.id}
                title={task.title}
                priority={task.priority}
                estimatedPomodoros={task.estimatedPomodoros}
                completed={task.completed}
                source={task.source}
                onComplete={completeTask}
                onFocus={(id) => {
                  if (onFocusTask) {
                    onFocusTask(id);
                    return;
                  }
                  onNavigate?.("focus");
                }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted">
            <p className="font-[family-name:var(--font-heading)] text-lg">
              No tasks yet. Add one?
            </p>
          </div>
        )}

        {/* Completed tasks */}
        {completedTasks.length > 0 && (
          <div className="space-y-3 opacity-60">
            <p className="text-xs text-muted font-medium uppercase tracking-wide">
              Completed
            </p>
            {completedTasks.map((task) => (
              <TaskCard
                key={task.id}
                id={task.id}
                title={task.title}
                priority={task.priority}
                estimatedPomodoros={task.estimatedPomodoros}
                completed={task.completed}
                source={task.source}
                onUncomplete={uncompleteTask}
              />
            ))}
          </div>
        )}
      </div>

      {/* Timeline -- 320px right column */}
      <div className="w-[320px] border-l border-muted/30 p-4 hidden lg:block">
        <h3 className="font-[family-name:var(--font-heading)] text-sm text-muted mb-4">
          Today's Timeline
        </h3>
        <div className="text-center py-12 text-muted text-sm">
          Connect a calendar to see your schedule
        </div>
      </div>
    </div>
  );
}
