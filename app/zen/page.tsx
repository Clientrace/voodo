"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getAllTasks, saveTasks, type Task } from "../lib/db";

/* ------------------------------------------------------------ constants */

const DEFAULT_DURATION = 25 * 60; // 25 minutes
const CIRCLE_RADIUS = 140;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

/* -------------------------------------------------------------- helpers */

const formatTime = (totalSeconds: number): string => {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

/** End of the current day, as a fresh value rather than a mutated binding. */
const endOfToday = (): Date => {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
};

/* ------------------------------------------------------------ components */

const Loading = () => (
  <div className="flex flex-1 items-center justify-center min-h-screen">
    <div className="text-white/30 text-sm">Loading...</div>
  </div>
);

const ZenMode = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const taskId = Number(searchParams.get("taskId"));

  const [task, setTask] = useState<Task | null>(null);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [isRunning, setIsRunning] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(DEFAULT_DURATION);
  const [loaded, setLoaded] = useState(false);

  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const elapsedBeforePauseRef = useRef(0);

  // Load task from IndexedDB
  useEffect(() => {
    const load = async () => {
      const tasks = await getAllTasks();
      setAllTasks(tasks);
      const found = tasks.find((t) => t.id === taskId);
      if (found) {
        setTask(found);
        // Use goal_duration if set, otherwise default 25min
        if (found.goal_duration && found.goal_duration > 0) {
          setDuration(found.goal_duration);
        }
        // Restore previous actual_duration as starting elapsed
        setElapsed(found.actual_duration || 0);
        elapsedBeforePauseRef.current = found.actual_duration || 0;
      }
      setLoaded(true);
    };
    load();
  }, [taskId]);

  // Start timer immediately on load
  useEffect(() => {
    if (!loaded) return;
    startTimeRef.current = Date.now();
    setIsRunning(true);
  }, [loaded]);

  // Timer tick
  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now();
      intervalRef.current = window.setInterval(() => {
        const now = Date.now();
        const delta = Math.floor((now - startTimeRef.current) / 1000);
        setElapsed(elapsedBeforePauseRef.current + delta);
      }, 200);
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  // Persist elapsed time to IndexedDB
  const persistTime = useCallback(
    async (seconds: number) => {
      if (!task || allTasks.length === 0) return;
      const updated = allTasks.map((t) =>
        t.id === task.id
          ? {
              ...t,
              actual_duration: seconds,
              is_running: false,
              last_started_at: null,
            }
          : t,
      );
      await saveTasks(updated);
    },
    [task, allTasks],
  );

  const togglePause = () => {
    if (isRunning) {
      // Pause
      elapsedBeforePauseRef.current = elapsed;
      setIsRunning(false);
      persistTime(elapsed);
    } else {
      // Resume
      setIsRunning(true);
    }
  };

  const handleExit = () => {
    // Save and go back
    persistTime(elapsed).then(() => router.push("/"));
  };

  // Progress ring calculation (counts up to duration)
  const progress = Math.min(elapsed / duration, 1);
  const strokeDashoffset = CIRCLE_CIRCUMFERENCE * (1 - progress);

  // Remaining time
  const remaining = Math.max(duration - elapsed, 0);
  const isOvertime = elapsed > duration;

  // Today's incomplete tasks for marquee
  const todayEnd = endOfToday();
  const otherTasks = allTasks.filter((t) => {
    if (t.done || t.id === taskId) return false;
    if (!t.due_date) return true;
    return new Date(t.due_date).getTime() <= todayEnd.getTime();
  });

  if (!loaded) {
    return <Loading />;
  }

  return (
    <div className="relative flex items-center justify-center min-h-screen px-6 select-none overflow-hidden">
      {/* Bottom marquee — other tasks for today */}
      {otherTasks.length > 0 && (
        <div className="absolute bottom-8 left-0 right-0 overflow-hidden pointer-events-none opacity-[0.07]">
          <div
            className="inline-flex whitespace-nowrap animate-[zenMarquee_var(--marquee-duration)_linear_infinite]"
            style={
              {
                "--marquee-duration": `${Math.max(20, otherTasks.length * 8)}s`,
              } as CSSProperties
            }
          >
            {/* Two identical sets — each min-w-screen so the loop is seamless */}
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex shrink-0 min-w-[100vw] justify-around"
              >
                {otherTasks.map((t) => (
                  <span
                    key={t.id}
                    className="text-[11px] text-white px-8 shrink-0"
                  >
                    {t.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Center content */}
      <div className="flex flex-col items-center">
        {/* Task name */}
        <div className="mb-10 text-center max-w-md">
          <p className="text-xs uppercase tracking-[0.25em] text-white/30 mb-2">
            Focusing on
          </p>
          <h1 className="text-xl font-semibold text-white/90 tracking-wide">
            {task?.text ?? "Untitled Task"}
          </h1>
        </div>

        {/* Timer circle */}
        <div className="relative flex items-center justify-center">
          {/* Pulse glow behind circle */}
          <div
            className={`absolute rounded-full bg-zen-aura transition-opacity duration-1000 ${
              isRunning
                ? "opacity-100 animate-[zenPulse_3s_ease-in-out_infinite]"
                : "opacity-30"
            }`}
            style={{
              width: CIRCLE_RADIUS * 2 + 60,
              height: CIRCLE_RADIUS * 2 + 60,
            }}
          />

          <svg
            width={CIRCLE_RADIUS * 2 + 40}
            height={CIRCLE_RADIUS * 2 + 40}
            className="drop-shadow-glow"
          >
            {/* Background track */}
            <circle
              cx={CIRCLE_RADIUS + 20}
              cy={CIRCLE_RADIUS + 20}
              r={CIRCLE_RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="6"
            />

            {/* Progress ring */}
            <circle
              cx={CIRCLE_RADIUS + 20}
              cy={CIRCLE_RADIUS + 20}
              r={CIRCLE_RADIUS}
              fill="none"
              stroke={
                isOvertime ? "url(#overtimeGradient)" : "url(#timerGradient)"
              }
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={CIRCLE_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              transform={`rotate(-90 ${CIRCLE_RADIUS + 20} ${CIRCLE_RADIUS + 20})`}
              className="transition-[stroke-dashoffset] duration-500 ease-linear"
            />

            <defs>
              <linearGradient
                id="timerGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="var(--color-accent)" />
                <stop offset="100%" stopColor="var(--color-secondary)" />
              </linearGradient>
              <linearGradient
                id="overtimeGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="var(--color-warning)" />
                <stop offset="100%" stopColor="var(--color-danger)" />
              </linearGradient>
            </defs>
          </svg>

          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`font-mono text-5xl font-light tracking-wider ${
                isOvertime ? "text-warning-fg" : "text-white"
              }`}
            >
              {isOvertime
                ? "+" + formatTime(elapsed - duration)
                : formatTime(remaining)}
            </span>
            <span className="text-xs text-white/25 mt-2 uppercase tracking-[0.2em]">
              {isOvertime ? "overtime" : isRunning ? "remaining" : "paused"}
            </span>
            {/* Elapsed shown smaller below */}
            <span className="text-xs text-white/15 mt-4 font-mono tracking-wider">
              {formatTime(elapsed)} elapsed
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-12 flex items-center gap-4">
          <button
            onClick={togglePause}
            className={`h-14 w-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${
              isRunning
                ? "bg-accent-fg/20 text-accent-fg shadow-glow-lg shadow-accent/30 hover:shadow-glow-xl hover:shadow-accent/50"
                : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80"
            }`}
          >
            {isRunning ? (
              <svg width="18" height="18" viewBox="0 0 14 14" fill="currentColor">
                <rect x="1" y="0.5" width="4.5" height="13" rx="1.5" />
                <rect x="8.5" y="0.5" width="4.5" height="13" rx="1.5" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 14 14" fill="currentColor">
                <path d="M2.5 0.5L13 7L2.5 13.5V0.5Z" />
              </svg>
            )}
          </button>

          <button
            onClick={handleExit}
            className="h-14 px-6 rounded-2xl bg-white/5 text-white/40 text-sm font-medium hover:bg-white/10 hover:text-white/70 transition-all duration-300"
          >
            End Session
          </button>
        </div>

        {/* Duration info */}
        <p className="mt-8 text-[11px] text-white/15 uppercase tracking-[0.2em]">
          Session goal: {formatTime(duration)}
        </p>
      </div>
    </div>
  );
};

const ZenModePage = () => (
  <Suspense fallback={<Loading />}>
    <ZenMode />
  </Suspense>
);

export default ZenModePage;
