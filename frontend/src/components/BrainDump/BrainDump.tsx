import { useState, useRef, useEffect } from "react";
import { Input, PillButton } from "../ui";
import { useTasks } from "../../hooks/useTasks";
import type { Priority } from "../TaskPanel/TaskCard";

export function BrainDump() {
  const { brainDumpItems, addBrainDumpItem, removeBrainDumpItem, convertBrainDumpToTask } = useTasks();
  const [inputValue, setInputValue] = useState("");
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [convertPriority, setConvertPriority] = useState<Priority>(2);
  const [convertPomodoros, setConvertPomodoros] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleCapture = () => {
    const text = inputValue.trim();
    if (!text) return;
    addBrainDumpItem(text);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCapture();
    }
  };

  const handleConvert = (itemId: string) => {
    convertBrainDumpToTask(itemId, convertPriority, convertPomodoros);
    setConvertingId(null);
    setConvertPriority(2);
    setConvertPomodoros(1);
  };

  const formatTime = (date: Date) => {
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="flex flex-col h-full p-6 max-w-[800px] mx-auto">
      {/* Giant input */}
      <div className="mb-8">
        <Input
          ref={inputRef}
          variant="braindump"
          placeholder="What's on your mind?"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>

      {/* Items list or empty state */}
      {brainDumpItems.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-muted">
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded-full bg-accent/20" />
            <div className="w-6 h-6 rounded-full bg-primary/20 mt-2" />
            <div className="w-10 h-10 rounded-full bg-accent/10 -mt-1" />
          </div>
          <p className="font-[family-name:var(--font-heading)] text-2xl text-text">
            Mind empty. Good.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-auto space-y-2">
          {brainDumpItems.map((item) => (
            <div key={item.id}>
              <div
                className="group flex items-start gap-3 p-4 rounded-card bg-background hover:bg-surface transition-colors"
                style={{ animation: "slideIn 300ms ease-out" }}
              >
                {/* Drag handle */}
                <span className="opacity-0 group-hover:opacity-40 text-muted cursor-grab transition-opacity mt-0.5">
                  ⠿
                </span>
                <div className="flex-1 min-w-0">
                  <p className={[
                    "text-text",
                    item.convertedToTaskId ? "line-through text-muted" : "",
                  ].join(" ")}>
                    {item.text}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {item.convertedToTaskId ? (
                    <span className="px-2 py-0.5 rounded-pill text-[10px] font-medium bg-accent/15 text-accent">
                      Added to tasks
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => setConvertingId(convertingId === item.id ? null : item.id)}
                        className={[
                          "opacity-0 group-hover:opacity-100",
                          "px-2.5 py-1 rounded-pill text-xs font-medium",
                          "transition-all duration-[var(--transition-press)] cursor-pointer",
                          convertingId === item.id
                            ? "bg-primary text-surface opacity-100"
                            : "bg-surface text-primary shadow-[var(--shadow-raised)] hover:-translate-y-0.5",
                        ].join(" ")}
                      >
                        Make task
                      </button>
                      <button
                        onClick={() => removeBrainDumpItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 px-2 py-1 text-xs text-muted hover:text-text transition-all cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                  <span className="text-xs text-muted whitespace-nowrap">
                    {formatTime(item.createdAt)}
                  </span>
                </div>
              </div>

              {/* Inline convert-to-task form */}
              {convertingId === item.id && !item.convertedToTaskId && (
                <div className="ml-10 mt-1 mb-2 p-3 rounded-card bg-surface shadow-[var(--shadow-raised)] space-y-3"
                     style={{ animation: "fadeIn 200ms ease-out" }}>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted">Priority:</span>
                      {([1, 2, 3, 4] as Priority[]).map((p) => (
                        <button
                          key={p}
                          onClick={() => setConvertPriority(p)}
                          className={[
                            "w-7 h-7 rounded-mini text-xs font-medium transition-all cursor-pointer",
                            convertPriority === p
                              ? "bg-primary text-surface shadow-[var(--shadow-raised)]"
                              : "bg-background text-muted hover:text-text",
                          ].join(" ")}
                        >
                          P{p}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted">Pomodoros:</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          onClick={() => setConvertPomodoros(n)}
                          className={[
                            "w-5 h-5 rounded-full text-[10px] transition-all cursor-pointer",
                            convertPomodoros >= n
                              ? "bg-primary text-surface"
                              : "border border-muted text-muted hover:border-text",
                          ].join(" ")}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <PillButton onClick={() => handleConvert(item.id)}>
                      Add to Tasks
                    </PillButton>
                    <PillButton variant="ghost" onClick={() => setConvertingId(null)}>
                      Cancel
                    </PillButton>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Quote area */}
      <div className="mt-6 py-4 text-center">
        <p className="text-sm text-muted italic">
          "The secret of getting ahead is getting started."
        </p>
      </div>
    </div>
  );
}
