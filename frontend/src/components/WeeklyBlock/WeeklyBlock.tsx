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
      <div className="border-b border-muted/20 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-primary-text">
              Weekly Block
            </p>
            <h1 className="text-2xl leading-tight text-text sm:text-3xl">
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

      <div className="flex h-full min-h-0 flex-col lg:flex-row">
        {/* 7-day grid */}
        <div className="order-1 flex-1 min-h-0 min-w-0 border-b border-muted/20 lg:border-b-0">
          <div className="px-4 pt-3 text-xs text-muted sm:px-6 lg:hidden">
            Swipe sideways to scan the week.
          </div>
          <div className="h-full overflow-x-auto overflow-y-hidden">
            <div className="grid h-full w-max min-w-full grid-flow-col auto-cols-[minmax(7.5rem,1fr)] gap-px bg-muted/20 md:w-full md:grid-flow-row md:grid-cols-7 md:auto-cols-auto">
              {dates.map((date, i) => (
                <div
                  key={i}
                  className={[
                    "flex min-h-full min-w-0 snap-start flex-col bg-background",
                    i === todayIndex ? "bg-primary/[0.03]" : "",
                  ].join(" ")}
                >
                  {/* Day header */}
                  <div className="border-b border-muted/20 p-3">
                    <div className="font-[family-name:var(--font-heading)] text-sm">
                      {DAYS[i]}
                    </div>
                    <div className="text-xs text-muted">
                      {date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </div>
                    {/* Capacity bar */}
                    <div className="mt-2 h-1.5 overflow-hidden rounded-pill bg-muted/30">
                      <div className="h-full rounded-pill bg-primary/40" style={{ width: "0%" }} />
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted">0/8 hrs</div>
                  </div>

                  {/* Drop zone */}
                  <div className="flex-1 p-2 min-h-[160px] sm:min-h-[200px]">
                    {/* Time blocks will go here */}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Unassigned tasks sidebar */}
        <div className="order-2 overflow-auto border-t border-muted/30 bg-surface/30 p-4 lg:w-[280px] lg:flex-shrink-0 lg:border-l lg:border-t-0">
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
