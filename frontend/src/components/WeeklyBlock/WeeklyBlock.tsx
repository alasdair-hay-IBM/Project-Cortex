import { useTasks } from "../../hooks/useTasks";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getWeekDates(): Date[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));

  return DAYS.map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

export function WeeklyBlock() {
  const dates = getWeekDates();
  const today = new Date().getDay();
  const { tasks } = useTasks();
  // Convert to Mon=0 index
  const todayIndex = (today + 6) % 7;
  const activeTasks = tasks.filter((task) => !task.completed);
  const weekRange = `${dates[0].toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })} – ${dates[6].toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })}`;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-muted/20 px-6 py-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-primary-text">
              Weekly Block
            </p>
            <h1 className="text-3xl leading-tight text-text">
              Make room for real work.
            </h1>
            <p className="text-sm text-muted">
              {weekRange}
            </p>
          </div>
          <div className="rounded-pill bg-surface px-4 py-2 text-sm text-muted shadow-[var(--shadow-raised)]">
            {activeTasks.length} unassigned task{activeTasks.length === 1 ? "" : "s"}
          </div>
        </div>
      </div>

      <div className="flex h-full min-h-0">
        {/* 7-day grid */}
        <div className="flex-1 grid grid-cols-7 gap-px bg-muted/20 overflow-auto">
          {dates.map((date, i) => (
            <div
              key={i}
              className={[
                "flex flex-col bg-background min-h-full",
                i === todayIndex ? "bg-primary/[0.03]" : "",
              ].join(" ")}
            >
              {/* Day header */}
              <div className="p-3 border-b border-muted/20">
                <div className="font-[family-name:var(--font-heading)] text-sm">
                  {DAYS[i]}
                </div>
                <div className="text-xs text-muted">
                  {date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </div>
                {/* Capacity bar */}
                <div className="mt-2 h-1.5 bg-muted/30 rounded-pill overflow-hidden">
                  <div className="h-full bg-primary/40 rounded-pill" style={{ width: "0%" }} />
                </div>
                <div className="text-[10px] text-muted mt-0.5">0/8 hrs</div>
              </div>

              {/* Drop zone */}
              <div className="flex-1 p-2 min-h-[200px]">
                {/* Time blocks will go here */}
              </div>
            </div>
          ))}
        </div>

        {/* Unassigned tasks sidebar */}
        <div className="w-[280px] border-l border-muted/30 p-4 overflow-auto bg-surface/30">
          <h2 className="font-[family-name:var(--font-heading)] text-lg text-text mb-1">
            Unassigned
          </h2>
          <p className="text-sm text-muted mb-4">
            Drag these onto the week once scheduling lands.
          </p>

          {activeTasks.length > 0 ? (
            <div className="space-y-3">
              {activeTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-card p-4 shadow-[var(--shadow-raised)]"
                  style={{
                    backgroundColor:
                      task.priority === 1
                        ? "var(--priority-p1)"
                        : task.priority === 2
                          ? "var(--priority-p2)"
                          : task.priority === 3
                            ? "var(--priority-p3)"
                            : "var(--color-surface)",
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text">
                        {task.title}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        P{task.priority} priority
                      </p>
                    </div>
                    {task.estimatedPomodoros > 0 && (
                      <div className="flex gap-1 pt-1">
                        {Array.from({ length: task.estimatedPomodoros }).map((_, index) => (
                          <div
                            key={index}
                            className="h-2 w-2 rounded-full border border-muted"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-card bg-background px-4 py-8 text-center text-sm text-muted shadow-[var(--shadow-raised)]">
              No unassigned tasks yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
