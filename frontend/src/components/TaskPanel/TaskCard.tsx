import { useState } from "react";

export type Priority = 1 | 2 | 3 | 4;

interface TaskCardProps {
  id: string;
  title: string;
  priority: Priority;
  estimatedPomodoros?: number;
  completed?: boolean;
  source?: "manual" | "brain_dump" | "ai_decomposed";
  onComplete?: (id: string) => void;
  onUncomplete?: (id: string) => void;
  onFocus?: (id: string) => void;
}

const priorityBg: Record<Priority, string> = {
  1: "bg-[rgba(194,122,104,0.25)]",
  2: "bg-[rgba(194,122,104,0.15)]",
  3: "bg-[rgba(194,122,104,0.07)]",
  4: "bg-surface",
};

const SOURCE_BADGE: Record<string, string> = {
  brain_dump: "Brain Dump",
  ai_decomposed: "AI",
};

export function TaskCard({
  id,
  title,
  priority,
  estimatedPomodoros = 0,
  completed = false,
  source,
  onComplete,
  onUncomplete,
  onFocus,
}: TaskCardProps) {
  const [isCompleting, setIsCompleting] = useState(false);

  const handleCheck = () => {
    if (completed) {
      onUncomplete?.(id);
      return;
    }
    setIsCompleting(true);
    setTimeout(() => onComplete?.(id), 800);
  };

  return (
    <div
      className={[
        "group flex items-center gap-4 p-4 rounded-card",
        "shadow-[var(--shadow-raised)]",
        "hover:shadow-[var(--shadow-hover)] hover:-translate-y-0.5",
        "transition-all duration-[var(--transition-hover)]",
        priorityBg[priority],
        isCompleting ? "opacity-60" : "",
      ].join(" ")}
    >
      {/* Chunky checkbox -- 32x32 squircle */}
      <button
        onClick={handleCheck}
        className={[
          "w-11 h-11 rounded-[18px] flex-shrink-0 border-2 border-muted p-1.5",
          "transition-all duration-[var(--transition-press)] cursor-pointer",
          completed || isCompleting
            ? "bg-accent border-accent"
            : "hover:border-primary",
        ].join(" ")}
        aria-label={`Mark "${title}" as ${completed ? "incomplete" : "complete"}`}
      >
        {(completed || isCompleting) && (
          <svg viewBox="0 0 24 24" className="w-full h-full p-1 text-surface">
            <path
              d="M5 13l4 4L19 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Task content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p
            className={[
              "text-text truncate",
              isCompleting || completed ? "line-through text-muted" : "",
            ].join(" ")}
          >
            {title}
          </p>
          {source && SOURCE_BADGE[source] && (
            <span className="flex-shrink-0 px-2 py-0.5 rounded-pill text-[10px] font-medium bg-accent/15 text-accent">
              {SOURCE_BADGE[source]}
            </span>
          )}
        </div>
        {/* Pomodoro estimate dots */}
        {estimatedPomodoros > 0 && (
          <div className="flex gap-1 mt-1">
            {Array.from({ length: estimatedPomodoros }).map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full border border-muted"
              />
            ))}
          </div>
        )}
      </div>

      {/* Focus button -- visible on hover (only for active tasks) */}
      {!completed && onFocus && (
        <button
          onClick={() => onFocus?.(id)}
          className={[
            "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100",
            "px-4 py-2 rounded-pill text-xs font-medium min-h-[44px]",
            "bg-primary text-surface",
            "shadow-[var(--shadow-raised)] active:shadow-[var(--shadow-pressed)]",
            "transition-all duration-[var(--transition-press)] cursor-pointer",
          ].join(" ")}
        >
          Focus
        </button>
      )}
    </div>
  );
}
