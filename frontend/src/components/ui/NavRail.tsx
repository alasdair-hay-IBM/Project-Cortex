export type Mode = "dashboard" | "focus" | "braindump" | "weekly";

interface NavRailProps {
  activeMode: Mode;
  onModeChange: (mode: Mode) => void;
  collapsed?: boolean;
  layout?: "rail" | "tabbar";
}

const modes: { id: Mode; label: string; icon: string; shortcut: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "⊞", shortcut: "⌘1" },
  { id: "focus", label: "Focus", icon: "◎", shortcut: "⌘2" },
  { id: "braindump", label: "Brain Dump", icon: "◇", shortcut: "⌘3" },
  { id: "weekly", label: "Weekly", icon: "▦", shortcut: "⌘4" },
];

export function NavRail({
  activeMode,
  onModeChange,
  collapsed = false,
  layout = "rail",
}: NavRailProps) {
  if (layout === "tabbar") {
    return (
      <nav
        className="bg-linear-to-t from-background via-background/95 to-transparent px-4 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
        aria-label="Main navigation"
      >
        <div className="mx-auto grid max-w-[420px] grid-cols-4 gap-2 rounded-[28px] border border-muted/30 bg-surface/92 p-2 shadow-[var(--shadow-raised)] backdrop-blur">
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => onModeChange(mode.id)}
              aria-label={mode.label}
              aria-current={activeMode === mode.id ? "page" : undefined}
              className={[
                "flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[20px] px-2 py-2 text-center",
                "transition-all duration-[var(--transition-press)]",
                activeMode === mode.id
                  ? "bg-primary text-surface shadow-[var(--shadow-pressed)]"
                  : "text-primary-text hover:bg-background hover:text-text",
              ].join(" ")}
            >
              <span className="text-base" aria-hidden="true">
                {mode.icon}
              </span>
              <span className="font-[family-name:var(--font-body)] text-[11px] leading-[1.05] font-medium">
                {mode.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav
      className={[
        "h-full flex flex-col gap-2 py-6 px-3 bg-background",
        "border-r border-muted/30",
        "transition-all duration-[var(--transition-mode)]",
        collapsed ? "w-[60px]" : "w-[240px]",
      ].join(" ")}
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className={[
        "font-[family-name:var(--font-heading)] text-xl text-text mb-6",
        collapsed ? "text-center" : "px-3",
      ].join(" ")}>
        {collapsed ? "C" : "Cortex"}
      </div>

      {/* Mode items */}
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => onModeChange(mode.id)}
          aria-label={mode.label}
          aria-current={activeMode === mode.id ? "page" : undefined}
          title={collapsed ? mode.label : undefined}
          className={[
            "flex items-center gap-3 rounded-pill px-4 py-3 text-left",
            "transition-all duration-[var(--transition-press)]",
            "min-h-[44px] cursor-pointer select-none",
            activeMode === mode.id
              ? "bg-primary text-surface shadow-[var(--shadow-pressed)]"
              : "text-text hover:bg-surface hover:shadow-[var(--shadow-raised)]",
            collapsed ? "justify-center px-0 w-11 h-11 min-w-[44px]" : "",
          ].join(" ")}
        >
          <span className="text-lg" aria-hidden="true">{mode.icon}</span>
          {!collapsed && (
            <>
              <span className="flex-1 font-[family-name:var(--font-body)] text-sm font-medium">
                {mode.label}
              </span>
              <span className="text-xs opacity-50 font-[family-name:var(--font-mono)]">
                {mode.shortcut}
              </span>
            </>
          )}
        </button>
      ))}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Settings */}
      <button
        type="button"
        disabled
        aria-label="Settings coming soon"
        aria-disabled="true"
        title="Settings coming soon"
        className={[
          "flex items-center gap-3 rounded-pill px-4 py-3",
          "text-muted/70",
          "transition-all duration-[var(--transition-hover)]",
          "min-h-[44px] cursor-not-allowed disabled:pointer-events-none",
          collapsed ? "justify-center px-0 w-11 h-11 min-w-[44px]" : "",
        ].join(" ")}
      >
        <span className="text-lg" aria-hidden="true">⚙</span>
        {!collapsed && <span className="text-sm">Settings</span>}
      </button>
    </nav>
  );
}
