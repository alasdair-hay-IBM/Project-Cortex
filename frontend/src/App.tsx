import { useState, useEffect, useCallback } from "react";
import { NavRail, type Mode } from "./components/ui";
import { Dashboard } from "./components/Dashboard/Dashboard";
import { FocusMode } from "./components/FocusMode/FocusMode";
import { BrainDump } from "./components/BrainDump/BrainDump";
import { WeeklyBlock } from "./components/WeeklyBlock/WeeklyBlock";
import { TasksProvider, useTasks } from "./hooks/useTasks";

export function App() {
  return (
    <TasksProvider>
      <AppShell />
    </TasksProvider>
  );
}

function AppShell() {
  const [mode, setMode] = useState<Mode>("dashboard");
  const [transitioning, setTransitioning] = useState(false);
  const [displayedMode, setDisplayedMode] = useState<Mode>("dashboard");
  const { setFocusedTaskId } = useTasks();

  // Use a bottom tab bar on phones, collapsed rail on tablet, full rail on desktop.
  const [isMobile, setIsMobile] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(false);
  useEffect(() => {
    const onResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setNavCollapsed(width < 1200 && width >= 768);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Mode transition: crossfade + scale
  const handleModeChange = useCallback(
    (newMode: Mode) => {
      if (newMode === mode || transitioning) return;
      setTransitioning(true);
      // After fade-out, swap the screen
      setTimeout(() => {
        setDisplayedMode(newMode);
        setMode(newMode);
        // After fade-in
        setTimeout(() => setTransitioning(false), 100);
      }, 100);
    },
    [mode, transitioning]
  );

  // Focus a task and switch to Focus Mode in one synchronous batch.
  // Bypasses the transition animation so both setFocusedTaskId and
  // the mode swap are committed in the same React render cycle.
  const handleFocusTask = useCallback(
    (taskId: string) => {
      if (transitioning) return;
      setFocusedTaskId(taskId);
      setDisplayedMode("focus");
      setMode("focus");
    },
    [transitioning, setFocusedTaskId]
  );

  // Cmd+1/2/3/4 keyboard shortcuts
  useEffect(() => {
    const modeKeys: Record<string, Mode> = {
      "1": "dashboard",
      "2": "focus",
      "3": "braindump",
      "4": "weekly",
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && modeKeys[e.key]) {
        e.preventDefault();
        handleModeChange(modeKeys[e.key]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleModeChange]);

  const renderScreen = () => {
    switch (displayedMode) {
      case "dashboard":
        return <Dashboard onNavigate={handleModeChange} onFocusTask={handleFocusTask} />;
      case "focus":
        return <FocusMode />;
      case "braindump":
        return <BrainDump />;
      case "weekly":
        return <WeeklyBlock />;
    }
  };

  const shellClassName = isMobile
    ? "flex h-screen flex-col overflow-hidden bg-background"
    : "flex h-screen overflow-hidden bg-background";

  return (
    <div className={shellClassName}>
      {/* Nav chrome adapts by breakpoint. Focus mode stays distraction-light. */}
      {mode === "focus" ? (
        isMobile ? (
          <button
            onClick={() => handleModeChange("dashboard")}
            className="flex h-16 items-center gap-3 border-b border-muted/30 bg-background px-5 text-left text-primary-text transition-colors hover:bg-surface/60 hover:text-text"
            aria-label="Back to Dashboard"
          >
            <span className="text-lg" aria-hidden="true">
              ←
            </span>
            <span className="font-[family-name:var(--font-body)] text-sm font-medium">Dashboard</span>
            <span className="ml-auto font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.12em] text-muted">
              Focus Mode
            </span>
          </button>
        ) : (
          <button
            onClick={() => handleModeChange("dashboard")}
            className="flex h-full w-[60px] cursor-pointer items-center justify-center gap-2 border-r border-muted/30 text-muted transition-all duration-200 hover:w-[140px] hover:bg-surface/50 hover:text-text group"
            aria-label="Back to Dashboard"
          >
            <span className="text-lg">←</span>
            <span className="hidden text-sm font-medium group-hover:inline">Back</span>
          </button>
        )
      ) : (
        !isMobile ? <NavRail activeMode={mode} onModeChange={handleModeChange} collapsed={navCollapsed} /> : null
      )}

      {/* Main content with transition */}
      <main
        className={[
          "flex-1 overflow-auto",
          isMobile && mode !== "focus" ? "pb-3" : "",
        ].join(" ")}
        style={{
          opacity: transitioning ? 0 : 1,
          transform: transitioning ? "scale(0.98)" : "scale(1)",
          transition: "opacity 100ms ease-in-out, transform 100ms ease-in-out",
        }}
      >
        {renderScreen()}
      </main>

      {mode !== "focus" && isMobile ? (
        <NavRail activeMode={mode} onModeChange={handleModeChange} layout="tabbar" />
      ) : null}
    </div>
  );
}
