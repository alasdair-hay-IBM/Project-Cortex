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
  const currentSessionIdRef = useRef<string | null>(null);
  const taskIdRef = useRef<string | null>(taskId);
  useEffect(() => {
    taskIdRef.current = taskId;
  }, [taskId]);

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

  const endRemoteSession = useCallback((outcome: PomodoroOutcome) => {
    const sessionId = currentSessionIdRef.current;
    if (!sessionId) return;
    currentSessionIdRef.current = null;
    pomodoroApi.end(sessionId, outcome).catch((err) => {
      console.error("Failed to end pomodoro session", err);
    });
  }, []);

  const startRemoteSession = useCallback((p: TimerPhase) => {
    pomodoroApi
      .start(p, taskIdRef.current)
      .then((session) => {
        currentSessionIdRef.current = session.id;
      })
      .catch((err) => {
        console.error("Failed to start pomodoro session", err);
      });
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
    endRemoteSession("abandoned");
    setSecondsRemaining(getDuration(phase));
    setStatus("running");
    startTimer();
    startRemoteSession(phase);
  }, [phase, getDuration, startTimer, endRemoteSession, startRemoteSession]);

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
    endRemoteSession("abandoned");
    advancePhase();
  }, [clearTimer, endRemoteSession, advancePhase]);

  const stop = useCallback(() => {
    clearTimer();
    endRemoteSession("abandoned");
    setPhase("work");
    setStatus("idle");
    setSecondsRemaining(getDuration("work"));
    setSessionsCompleted(0);
  }, [clearTimer, endRemoteSession, getDuration]);

  // Full reset: stop timer and reset to work phase with current duration settings.
  // Use this when changing tasks to avoid getting stuck in a break phase.
  const reset = useCallback(() => {
    clearTimer();
    endRemoteSession("abandoned");
    setPhase("work");
    setStatus("idle");
    setSecondsRemaining(workMinutes * 60);
    setSessionsCompleted(0);
  }, [clearTimer, endRemoteSession, workMinutes]);

  const markFinished = useCallback(
    (completed: boolean) => {
      endRemoteSession(completed ? "completed" : "partial");
      advancePhase();
    },
    [endRemoteSession, advancePhase]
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

  useEffect(() => clearTimer, [clearTimer]);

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
