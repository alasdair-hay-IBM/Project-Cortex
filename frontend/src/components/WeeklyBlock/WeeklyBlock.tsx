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
  // Convert to Mon=0 index
  const todayIndex = (today + 6) % 7;

  return (
    <div className="flex h-full">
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
      <div className="w-[250px] border-l border-muted/30 p-4 overflow-auto">
        <h3 className="font-[family-name:var(--font-heading)] text-sm text-muted mb-4">
          Unassigned
        </h3>
        <div className="text-center py-8 text-muted text-sm">
          No unassigned tasks
        </div>
      </div>
    </div>
  );
}
