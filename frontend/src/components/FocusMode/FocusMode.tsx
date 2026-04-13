import { useState, useRef } from "react";
import { PillButton } from "../ui";
import { TimerRing } from "./TimerRing";
import { usePomodoro, PRESETS } from "../../hooks/usePomodoro";
import { useTasks } from "../../hooks/useTasks";

const PHASE_LABELS = {
  work: "Deep Work",
  short_break: "Short Break",
  long_break: "Long Break",
} as const;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function FocusMode() {
  const { tasks, focusedTaskId, setFocusedTaskId, completeTask } = useTasks();
  const [state, actions] = usePomodoro(focusedTaskId);
  const isBreak = state.phase !== "work";
  const completedWorkSession = state.phase === "work";

  const [showSettings, setShowSettings] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [shakingField, setShakingField] = useState<string | null>(null);
  const shakeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeTasks = tasks.filter((t) => !t.completed);
  const focusedTask = tasks.find((t) => t.id === focusedTaskId);

  const handleSelectTask = (id: string) => {
    setFocusedTaskId(id);
  };

  const handleChangeTask = () => {
    actions.reset();
    setFocusedTaskId(null);
  };

  const handleDone = () => {
    actions.markFinished(true);
    if (completedWorkSession && focusedTaskId) completeTask(focusedTaskId);
  };

  const triggerShake = (field: string) => {
    setShaking(true);
    setShakingField(field);
    if (shakeTimeout.current) clearTimeout(shakeTimeout.current);
    shakeTimeout.current = setTimeout(() => {
      setShaking(false);
      setShakingField(null);
    }, 600);
  };

  const handleWorkMinutesChange = (value: string) => {
    const num = parseInt(value, 10);
    if (isNaN(num)) return;
    const accepted = actions.setWorkMinutes(num);
    if (!accepted) triggerShake("work");
  };

  const handleBreakMinutesChange = (value: string) => {
    const num = parseInt(value, 10);
    if (isNaN(num)) return;
    actions.setBreakMinutes(num);
  };

  const handleLongBreakMinutesChange = (value: string) => {
    const num = parseInt(value, 10);
    if (isNaN(num)) return;
    actions.setLongBreakMinutes(num);
  };

  // Show task selector if no task is focused and timer is idle
  if (!focusedTask && state.status === "idle") {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-8 p-8">
        <h1 className="font-[family-name:var(--font-heading)] text-4xl text-text text-center">
          What do you want to focus on?
        </h1>
        {activeTasks.length > 0 ? (
          <div className="w-full max-w-md space-y-3">
            {activeTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => handleSelectTask(task.id)}
                className={[
                  "w-full text-left p-4 rounded-card bg-surface",
                  "shadow-[var(--shadow-raised)]",
                  "hover:shadow-[var(--shadow-hover)] hover:-translate-y-0.5",
                  "transition-all duration-[var(--transition-hover)] cursor-pointer",
                ].join(" ")}
              >
                <p className="text-text font-medium">{task.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted">P{task.priority}</span>
                  {task.estimatedPomodoros > 0 && (
                    <div className="flex gap-1">
                      {Array.from({ length: task.estimatedPomodoros }).map((_, i) => (
                        <div
                          key={i}
                          className="w-2 h-2 rounded-full border border-muted"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-muted">
            No tasks yet. Go back to the Dashboard to add some.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 p-8">
      {/* Task title */}
      <h1 className="font-[family-name:var(--font-heading)] text-4xl text-text text-center">
        {focusedTask?.title ?? "Select a task to focus on"}
      </h1>

      {/* Timer ring */}
      <TimerRing progress={state.progress} phase={state.phase}>
        <span
          className="font-[family-name:var(--font-mono)] text-text leading-none"
          style={{ fontSize: "min(120px, 20vw)" }}
          role="timer"
          aria-label={`${formatTime(state.secondsRemaining)} remaining`}
        >
          {formatTime(state.secondsRemaining)}
        </span>
      </TimerRing>

      {/* Phase label */}
      <p className={["text-lg", isBreak ? "text-accent" : "text-muted"].join(" ")}>
        {PHASE_LABELS[state.phase]}
      </p>

      {/* Session dots */}
      {state.sessionsCompleted > 0 && (
        <div className="flex gap-2">
          {Array.from({ length: state.sessionsCompleted }).map((_, i) => (
            <div key={i} className="w-3 h-3 rounded-full bg-accent" />
          ))}
        </div>
      )}

      {/* Preset pills -- only when idle */}
      {state.status === "idle" && (
        <div className="flex flex-wrap justify-center gap-2">
          {PRESETS.map((preset, i) => (
            <button
              key={preset.label}
              onClick={() => actions.applyPreset(i)}
              className={[
                "px-4 py-2 rounded-pill text-sm font-medium transition-all duration-150 cursor-pointer min-h-[44px]",
                state.activePresetIndex === i
                  ? "bg-primary text-surface shadow-[var(--shadow-raised)]"
                  : "bg-surface text-muted hover:text-text shadow-[var(--shadow-raised)] hover:-translate-y-0.5",
              ].join(" ")}
            >
              {preset.label}
              <span className="ml-1.5 opacity-60">
                {preset.workMinutes}+{preset.breakMinutes}
              </span>
            </button>
          ))}
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={[
              "px-4 py-2 rounded-pill text-sm font-medium transition-all duration-150 cursor-pointer min-h-[44px]",
              showSettings
                ? "bg-primary/10 text-primary"
                : "bg-surface text-muted hover:text-text shadow-[var(--shadow-raised)] hover:-translate-y-0.5",
            ].join(" ")}
          >
            Custom
          </button>
        </div>
      )}

      {/* Custom duration settings */}
      {showSettings && state.status === "idle" && (
        <div className="w-full max-w-sm space-y-4 p-5 rounded-card bg-surface shadow-[var(--shadow-raised)]">
          {/* Work duration */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-text">Focus</label>
              <span className="text-xs text-muted">{state.workMinutes} min</span>
            </div>
            <div className="relative">
              <input
                type="range"
                min={1}
                max={60}
                value={state.workMinutes}
                onChange={(e) => handleWorkMinutesChange(e.target.value)}
                className={[
                  "w-full h-2 rounded-full appearance-none cursor-pointer",
                  "bg-muted/30 accent-primary",
                  shaking && shakingField === "work" ? "animate-[shake_0.5s_ease-in-out]" : "",
                ].join(" ")}
              />
              {/* Shake warning message */}
              {shaking && shakingField === "work" && (
                <p className="absolute -bottom-6 left-0 right-0 text-center text-xs text-primary animate-[fadeIn_0.2s_ease-in]">
                  Studies show attention declines after 45–60 min — take a break instead
                </p>
              )}
            </div>
            {/* Quick minute buttons */}
            <div className="flex gap-1.5 pt-1">
              {[15, 25, 30, 45, 50, 60].map((m) => (
                <button
                  key={m}
                  onClick={() => handleWorkMinutesChange(String(m))}
                  className={[
                    "flex-1 py-1 rounded-mini text-xs transition-all cursor-pointer",
                    state.workMinutes === m
                      ? "bg-primary text-surface"
                      : "bg-muted/15 text-muted hover:text-text",
                  ].join(" ")}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Break duration */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-text">Short Break</label>
              <span className="text-xs text-muted">{state.breakMinutes} min</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              value={state.breakMinutes}
              onChange={(e) => handleBreakMinutesChange(e.target.value)}
              className="w-full h-2 rounded-full appearance-none cursor-pointer bg-muted/30 accent-accent"
            />
            <div className="flex gap-1.5 pt-1">
              {[3, 5, 10, 15].map((m) => (
                <button
                  key={m}
                  onClick={() => handleBreakMinutesChange(String(m))}
                  className={[
                    "flex-1 py-1 rounded-mini text-xs transition-all cursor-pointer",
                    state.breakMinutes === m
                      ? "bg-accent text-surface"
                      : "bg-muted/15 text-muted hover:text-text",
                  ].join(" ")}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Long break duration */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-text">Long Break (every 4)</label>
              <span className="text-xs text-muted">{state.longBreakMinutes} min</span>
            </div>
            <input
              type="range"
              min={1}
              max={60}
              value={state.longBreakMinutes}
              onChange={(e) => handleLongBreakMinutesChange(e.target.value)}
              className="w-full h-2 rounded-full appearance-none cursor-pointer bg-muted/30 accent-accent"
            />
            <div className="flex gap-1.5 pt-1">
              {[10, 15, 20, 30].map((m) => (
                <button
                  key={m}
                  onClick={() => handleLongBreakMinutesChange(String(m))}
                  className={[
                    "flex-1 py-1 rounded-mini text-xs transition-all cursor-pointer",
                    state.longBreakMinutes === m
                      ? "bg-accent text-surface"
                      : "bg-muted/15 text-muted hover:text-text",
                  ].join(" ")}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted/70 text-center pt-1">
            Ratio: {state.workMinutes}:{state.breakMinutes}:{state.longBreakMinutes} (focus:break:long)
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-3">
        {state.status === "idle" && (
          <PillButton variant="primary" onClick={actions.start}>
            Start
          </PillButton>
        )}
        {state.status === "running" && (
          <PillButton variant="primary" onClick={actions.pause}>
            Pause
          </PillButton>
        )}
        {state.status === "paused" && (
          <PillButton variant="primary" onClick={actions.resume}>
            Resume
          </PillButton>
        )}
        {state.status === "completed" && (
          <>
            <PillButton variant="primary" onClick={handleDone}>
              {completedWorkSession ? "Done" : "Continue"}
            </PillButton>
            <PillButton variant="secondary" onClick={() => actions.markFinished(false)}>
              {completedWorkSession ? "Not yet" : "Skip Break"}
            </PillButton>
          </>
        )}
        {(state.status === "running" || state.status === "paused") && (
          <>
            <PillButton variant="secondary" onClick={actions.skip}>
              Skip
            </PillButton>
            <PillButton variant="ghost" onClick={actions.stop}>
              End Session
            </PillButton>
          </>
        )}
        {state.status === "idle" && focusedTask && (
          <PillButton variant="ghost" onClick={handleChangeTask}>
            Change Task
          </PillButton>
        )}
      </div>
    </div>
  );
}
