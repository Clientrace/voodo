"use client";

import { useEffect, useState, useRef } from "react";

// Enhanced Task interface with time-tracking fields
interface Task {
  id: number;
  text: string;
  done: boolean;

  // Time-tracking fields (seconds)
  goal_duration?: number | null; // in seconds, null for no goal
  actual_duration: number; // cumulative seconds
  is_running: boolean;
  last_started_at?: number | null; // timestamp in ms
}

const STORAGE_KEY = "voodo.tasks.v1";

function parseDurationToSeconds(input: string): number | null {
  if (!input) return null;
  input = input.trim().toLowerCase();

  // support formats: "1h 30m", "25m", "90" (minutes), "hh:mm" or "mm:ss"
  const hhmm = input.match(/^(\d{1,2}):(\d{1,2})(:(\d{1,2}))?$/);
  if (hhmm) {
    const parts = input.split(":").map(Number);
    if (parts.length === 2) return parts[0] * 3600 + parts[1] * 60;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  const re = /(?:(\d+)h)??\s*(?:(\d+)m)??\s*(?:(\d+)s)?/;
  const m = input.match(re);
  if (m && (m[1] || m[2] || m[3])) {
    const h = Number(m[1] || 0);
    const mm = Number(m[2] || 0);
    const s = Number(m[3] || 0);
    return h * 3600 + mm * 60 + s;
  }

  // if plain number, treat as minutes
  if (/^\d+$/.test(input)) return Number(input) * 60;

  // try to parse strings like "1h30m" without spaces
  const compact = input.match(/(\d+)h(?: *(\d+)m)?/);
  if (compact) {
    const h = Number(compact[1]);
    const mm = Number(compact[2] || 0);
    return h * 3600 + mm * 60;
  }

  return null;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [, tick] = useState(0); // used to re-render every second
  const intervalRef = useRef<number | null>(null);

  // Load tasks from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Task[];
        setTasks(parsed);
      }
    } catch (e) {
      console.error("Failed to load tasks", e);
    }
  }, []);

  // Persist tasks whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error("Failed to save tasks", e);
    }
  }, [tasks]);

  // Tick every second to update displays. Actual elapsed is calculated from last_started_at.
  useEffect(() => {
    intervalRef.current = window.setInterval(() => {
      tick((t) => t + 1);
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, []);

  function addTask() {
    const text = input.trim();
    if (!text) return;
    const newTask: Task = {
      id: Date.now(),
      text,
      done: false,
      goal_duration: null,
      actual_duration: 0,
      is_running: false,
      last_started_at: null,
    };
    setTasks((t) => [newTask, ...t]);
    setInput("");
  }

  function toggleDone(id: number) {
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  }

  function removeTask(id: number) {
    setTasks((t) => t.filter((x) => x.id !== id));
  }

  function getDisplayedActualSeconds(task: Task): number {
    let secs = task.actual_duration;
    if (task.is_running && task.last_started_at) {
      secs += Math.floor((Date.now() - task.last_started_at) / 1000);
    }
    return secs;
  }

  function pauseTask(id: number) {
    const now = Date.now();
    setTasks((t) =>
      t.map((task) => {
        if (task.id !== id) return task;
        if (!task.is_running || !task.last_started_at) return { ...task, is_running: false, last_started_at: null };
        const elapsed = Math.floor((now - task.last_started_at) / 1000);
        return { ...task, is_running: false, last_started_at: null, actual_duration: task.actual_duration + elapsed };
      })
    );
  }

  // Enforce single active timer rule: pause others when starting one
  function startTask(id: number) {
    const now = Date.now();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === id) {
          if (task.is_running) return task; // already running
          return { ...task, is_running: true, last_started_at: now };
        }
        // If another task was running, pause and accumulate elapsed
        if (task.is_running && task.last_started_at) {
          const elapsed = Math.floor((now - task.last_started_at) / 1000);
          return { ...task, is_running: false, last_started_at: null, actual_duration: task.actual_duration + elapsed };
        }
        return task;
      })
    );
  }

  function toggleRunning(id: number) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    if (task.is_running) pauseTask(id);
    else startTask(id);
  }

  // Edit goal duration (prompt-based for simplicity)
  function editGoal(id: number) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const current = task.goal_duration ? `${Math.floor(task.goal_duration / 60)}m` : "";
    const input = window.prompt("Set goal time (examples: 25m, 1h 30m, 0:25, 1:00:00)", current ?? "");
    if (input == null) return;
    const secs = parseDurationToSeconds(input);
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, goal_duration: secs } : x)));
  }

  // Manual override/add time to actual_duration
  function manualAdjustActual(id: number) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const input = window.prompt("Enter time to set or add. Prefix with + to add. Examples: 25m, +10m, 1:30:00", formatDuration(getDisplayedActualSeconds(task)));
    if (input == null) return;
    const trimmed = input.trim();
    let add = false;
    let value = trimmed;
    if (trimmed.startsWith("+")) {
      add = true;
      value = trimmed.slice(1).trim();
    }
    const secs = parseDurationToSeconds(value);
    if (secs == null) return;
    setTasks((t) =>
      t.map((x) => {
        if (x.id !== id) return x;
        if (add) return { ...x, actual_duration: x.actual_duration + secs, last_started_at: x.last_started_at };
        // set absolute; if running, keep last_started_at as-is
        return { ...x, actual_duration: secs, last_started_at: x.last_started_at };
      })
    );
  }

  return (
    <div className="flex flex-col flex-1 items-center font-sans">
      <main className="flex flex-col w-full max-w-lg py-20 px-6 gap-8">
        <div>
          <h1 className="text-4xl font-bold">VOODO</h1>
          <span className="text-sm">Tasks with Time Tracking</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTask();
          }}
          className="flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 rounded-lg border border-white/[.145] bg-white/[.05] px-4 py-3 text-sm outline-none placeholder:text-zinc-500 focus:border-white/30"
          />
          <button
            type="submit"
            className="rounded-lg bg-white px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-zinc-200"
          >
            Add
          </button>
        </form>

        {tasks.length === 0 ? (
          <p className="text-zinc-500 text-sm">No tasks yet. Add one above.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {tasks.map((task) => {
              const displayed = getDisplayedActualSeconds(task);
              const goal = task.goal_duration ?? 0;
              const percent = goal > 0 ? Math.min(100, Math.round((displayed / goal) * 100)) : 0;
              const overdue = goal > 0 && displayed > goal;

              return (
                <li
                  key={task.id}
                  className={`flex flex-col gap-2 rounded-lg border border-white/[.08] px-4 py-3 transition-colors hover:border-white/[.15] ${task.done ? "opacity-60" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleDone(task.id)}
                      className={`h-6 w-6 flex-shrink-0 rounded border transition-colors ${
                        task.done ? "border-white bg-white" : "border-zinc-600 hover:border-zinc-400"
                      }`}
                    >
                      {task.done && (
                        <svg viewBox="0 0 20 20" className="text-black">
                          <path fill="currentColor" d="M7.629 14.571l-4.2-4.2 1.414-1.414 2.786 2.786 6.914-6.914 1.414 1.414z" />
                        </svg>
                      )}
                    </button>

                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-medium">{task.text}</div>
                          <div className="text-xs text-zinc-400 mt-1">
                            Actual: {formatDuration(displayed)}{goal > 0 ? ` / Goal: ${formatDuration(goal)}` : ""}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleRunning(task.id)}
                              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                                task.is_running ? "bg-emerald-500 text-black" : "bg-white text-black"
                              }`}
                            >
                              {task.is_running ? "Pause" : "Start"}
                            </button>

                            <button onClick={() => editGoal(task.id)} className="text-xs text-zinc-400 hover:text-zinc-200">
                              Edit Goal
                            </button>

                            <button onClick={() => manualAdjustActual(task.id)} className="text-xs text-zinc-400 hover:text-zinc-200">
                              Edit Time
                            </button>

                            <button onClick={() => removeTask(task.id)} className="text-xs text-zinc-400 hover:text-zinc-200">
                              Remove
                            </button>
                          </div>

                          <div className="text-xs text-zinc-500">{task.is_running ? "Running" : "Idle"}</div>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="h-2 w-full bg-white/[.06] rounded overflow-hidden">
                          <div
                            style={{ width: `${goal > 0 ? (displayed / goal) * 100 : 0}%` }}
                            className={`h-full ${overdue ? "bg-amber-500" : "bg-emerald-400"}`}
                          />
                        </div>
                        {goal > 0 && (
                          <div className="text-xs text-zinc-400 mt-1">
                            {overdue ? `Over by ${formatDuration(displayed - goal)}` : `${percent}% of goal`}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
