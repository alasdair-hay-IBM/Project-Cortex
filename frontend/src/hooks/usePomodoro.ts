import { useState, useRef, useCallback, useEffect } from "react";
import { pomodoroApi, type PomodoroOutcome } from "../api/client";

export type TimerPhase = "work" | "short_break" | "long_break";
export type TimerStatus = "idle" | "running" | "paused" | "completed";

export interface PomodoroPreset {
  label: string;
  workMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
}

export const PRESETS: PomodoroPreset[] = [
  { label: "Classic", workMinutes: 25, breakMinutes: 5, longBreakMinutes: 15 },
  { label: "Extended", workMinutes: 50, breakMinutes: 10, longBreakMinutes: 30 },
  { label: "Sprint", workMinutes: 15, breakMinutes: 3, longBreakMinutes: 10 },
  { label: "Deep Work", workMinutes: 45, breakMinutes: 10, longBreakMinutes: 20 },
];

const MAX_WORK_MINUTES = 60;
const LONG_BREAK_INTERVAL = 4;

type RemoteSessionRecord = { id: string };
type RemoteSessionStarter = (
  phase: TimerPhase,
  taskId: string | null
) => Promise<RemoteSessionRecord>;
type RemoteSessionEnder = (
  sessionId: string,
  outcome: PomodoroOutcome
) => Promise<unknown>;

interface PomodoroState {
  phase: TimerPhase;
  status: TimerStatus;
  secondsRemaining: number;
  totalSeconds: number;
  sessionsCompleted: number;
  progress: number;
  workMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  activePresetIndex: number | null;
}

interface PomodoroActions {
  start: () => void;
  pause: () => void;
  resume: () => void;
  skip: () => void;
  stop: () => void;
  reset: () => void;
  markFinished: (completed: boolean) => void;
  setWorkMinutes: (minutes: number) => boolean;
  setBreakMinutes: (minutes: number) => void;
  setLongBreakMinutes: (minutes: number) => void;
  applyPreset: (index: number) => void;
}

function shouldReplacePendingOutcome(
  current: PomodoroOutcome | null,
  incoming: PomodoroOutcome
): boolean {
  if (current === null) return true;
  return current === "abandoned" && incoming !== "abandoned";
}

export function createPomodoroSessionCoordinator(
  startSession: RemoteSessionStarter,
  endSession: RemoteSessionEnder,
  getTaskId: () => string | null,
  reportError: (message: string, error: unknown) => void
) {
  let activeSessionId: string | null = null;
  let pendingStart: Promise<void> | null = null;
  let pendingOutcome: PomodoroOutcome | null = null;

  const flushPendingOutcome = async (sessionId: string) => {
    if (pendingOutcome === null) {
      activeSessionId = sessionId;
      return;
    }

    const outcome = pendingOutcome;
    pendingOutcome = null;
    activeSessionId = null;

    try {
      await endSession(sessionId, outcome);
    } catch (error) {
      reportError("Failed to end pomodoro session", error);
    }
  };

  return {
    start(phase: TimerPhase) {
      pendingStart = startSession(phase, getTaskId())
        .then((session) => flushPendingOutcome(session.id))
        .catch((error) => {
          pendingOutcome = null;
          reportError("Failed to start pomodoro session", error);
        })
        .finally(() => {
          pendingStart = null;
        });
    },
    end(outcome: PomodoroOutcome) {
      if (activeSessionId === null && pendingStart === null) {
        return Promise.resolve();
      }

      if (shouldReplacePendingOutcome(pendingOutcome, outcome)) {
        pendingOutcome = outcome;
      }

      if (activeSessionId !== null) {
        const sessionId = activeSessionId;
        const finalOutcome = pendingOutcome ?? outcome;
        activeSessionId = null;
        pendingOutcome = null;

        return endSession(sessionId, finalOutcome).catch((error) => {
          reportError("Failed to end pomodoro session", error);
        });
      }

      return pendingStart ?? Promise.resolve();
    },
    cleanup() {
      return this.end("abandoned");
    },
  };
}

export function usePomodoro(taskId: string | null = null): [PomodoroState, PomodoroActions] {
  const [workMinutes, setWorkMinutesState] = useState(25);
  const [breakMinutes, setBreakMinutesState] = useState(5);
  const [longBreakMinutes, setLongBreakMinutesState] = useState(15);
  const [activePresetIndex, setActivePresetIndex] = useState<number | null>(0);

  const [phase, setPhase] = useState<TimerPhase>("work");
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [secondsRemaining, setSecondsRemaining] = useState(workMinutes * 60);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const taskIdRef = useRef<string | null>(taskId);
  const remoteSessionRef = useRef<ReturnType<typeof createPomodoroSessionCoordinator> | null>(null);
  useEffect(() => {
    taskIdRef.current = taskId;
  }, [taskId]);

  if (remoteSessionRef.current === null) {
    remoteSessionRef.current = createPomodoroSessionCoordinator(
      (phase, currentTaskId) => pomodoroApi.start(phase, currentTaskId),
      (sessionId, outcome) => pomodoroApi.end(sessionId, outcome),
      () => taskIdRef.current,
      (message, error) => {
        console.error(message, error);
      }
    );
  }
  const remoteSession = remoteSessionRef.current;

  const getDuration = useCallback(
    (p: TimerPhase) => {
      switch (p) {
        case "work":
          return workMinutes * 60;
        case "short_break":
          return breakMinutes * 60;
        case "long_break":
          return longBreakMinutes * 60;
      }
    },
    [workMinutes, breakMinutes, longBreakMinutes]
  );

  const totalSeconds = getDuration(phase);
  const progress = totalSeconds > 0 ? 1 - secondsRemaining / totalSeconds : 0;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();
    intervalRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearTimer();
          setStatus("completed");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearTimer]);

  const start = useCallback(() => {
    void remoteSession.end("abandoned");
    setSecondsRemaining(getDuration(phase));
    setStatus("running");
    startTimer();
    remoteSession.start(phase);
  }, [phase, getDuration, remoteSession, startTimer]);

  const pause = useCallback(() => {
    clearTimer();
    setStatus("paused");
  }, [clearTimer]);

  const resume = useCallback(() => {
    setStatus("running");
    startTimer();
  }, [startTimer]);

  const advancePhase = useCallback(() => {
    if (phase === "work") {
      const newCount = sessionsCompleted + 1;
      setSessionsCompleted(newCount);
      const nextPhase: TimerPhase =
        newCount % LONG_BREAK_INTERVAL === 0 ? "long_break" : "short_break";
      setPhase(nextPhase);
      setSecondsRemaining(getDuration(nextPhase));
    } else {
      setPhase("work");
      setSecondsRemaining(getDuration("work"));
    }
    setStatus("idle");
  }, [phase, sessionsCompleted, getDuration]);

  const skip = useCallback(() => {
    clearTimer();
    void remoteSession.end("abandoned");
    advancePhase();
  }, [advancePhase, clearTimer, remoteSession]);

  const stop = useCallback(() => {
    clearTimer();
    void remoteSession.end("abandoned");
    setPhase("work");
    setStatus("idle");
    setSecondsRemaining(getDuration("work"));
    setSessionsCompleted(0);
  }, [clearTimer, getDuration, remoteSession]);

  // Full reset: stop timer and reset to work phase with current duration settings.
  // Use this when changing tasks to avoid getting stuck in a break phase.
  const reset = useCallback(() => {
    clearTimer();
    void remoteSession.end("abandoned");
    setPhase("work");
    setStatus("idle");
    setSecondsRemaining(workMinutes * 60);
    setSessionsCompleted(0);
  }, [clearTimer, remoteSession, workMinutes]);

  const markFinished = useCallback(
    (completed: boolean) => {
      void remoteSession.end(completed ? "completed" : "partial");
      advancePhase();
    },
    [advancePhase, remoteSession]
  );

  // Returns true if accepted, false if clamped/rejected (for shake animation)
  const setWorkMinutes = useCallback(
    (minutes: number): boolean => {
      if (minutes > MAX_WORK_MINUTES) return false;
      const clamped = Math.max(1, Math.min(MAX_WORK_MINUTES, Math.round(minutes)));
      setWorkMinutesState(clamped);
      setActivePresetIndex(null);
      if (phase === "work" && status === "idle") {
        setSecondsRemaining(clamped * 60);
      }
      return true;
    },
    [phase, status]
  );

  const setBreakMinutes = useCallback(
    (minutes: number) => {
      const clamped = Math.max(1, Math.min(30, Math.round(minutes)));
      setBreakMinutesState(clamped);
      setActivePresetIndex(null);
      if (phase === "short_break" && status === "idle") {
        setSecondsRemaining(clamped * 60);
      }
    },
    [phase, status]
  );

  const setLongBreakMinutes = useCallback(
    (minutes: number) => {
      const clamped = Math.max(1, Math.min(60, Math.round(minutes)));
      setLongBreakMinutesState(clamped);
      setActivePresetIndex(null);
      if (phase === "long_break" && status === "idle") {
        setSecondsRemaining(clamped * 60);
      }
    },
    [phase, status]
  );

  const applyPreset = useCallback(
    (index: number) => {
      const preset = PRESETS[index];
      if (!preset) return;
      setWorkMinutesState(preset.workMinutes);
      setBreakMinutesState(preset.breakMinutes);
      setLongBreakMinutesState(preset.longBreakMinutes);
      setActivePresetIndex(index);
      if (status === "idle") {
        setPhase("work");
        setSecondsRemaining(preset.workMinutes * 60);
        setSessionsCompleted(0);
      }
    },
    [status]
  );

  useEffect(
    () => () => {
      clearTimer();
      void remoteSession.cleanup();
    },
    [clearTimer, remoteSession]
  );

  return [
    {
      phase,
      status,
      secondsRemaining,
      totalSeconds,
      sessionsCompleted,
      progress,
      workMinutes,
      breakMinutes,
      longBreakMinutes,
      activePresetIndex,
    },
    {
      start,
      pause,
      resume,
      skip,
      stop,
      reset,
      markFinished,
      setWorkMinutes,
      setBreakMinutes,
      setLongBreakMinutes,
      applyPreset,
    },
  ];
}
