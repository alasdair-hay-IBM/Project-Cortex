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

  // Collapse nav at narrow widths
  const [navCollapsed, setNavCollapsed] = useState(false);
  useEffect(() => {
    const onResize = () => setNavCollapsed(window.innerWidth < 1200);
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

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Nav rail -- collapses in Focus Mode */}
      {mode === "focus" ? (
        <button
          onClick={() => handleModeChange("dashboard")}
          className="flex items-center gap-2 justify-center w-[60px] hover:w-[140px] h-full border-r border-muted/30 text-muted hover:text-text hover:bg-surface/50 transition-all duration-200 cursor-pointer group"
          aria-label="Back to Dashboard"
        >
          <span className="text-lg">←</span>
          <span className="hidden group-hover:inline text-sm font-medium">Back</span>
        </button>
      ) : (
        <NavRail
          activeMode={mode}
          onModeChange={handleModeChange}
          collapsed={navCollapsed}
        />
      )}

      {/* Main content with transition */}
      <main
        className="flex-1 overflow-auto"
        style={{
          opacity: transitioning ? 0 : 1,
          transform: transitioning ? "scale(0.98)" : "scale(1)",
          transition: "opacity 100ms ease-in-out, transform 100ms ease-in-out",
        }}
      >
        {renderScreen()}
      </main>
    </div>
  );
}
