"use client";

import { useEffect, useRef, useState } from "react";

// Task model with time-tracking and prioritization
interface Task {
  id: number;
  text: string;
  done: boolean;

  // Time-tracking
  goal_duration?: number | null; // seconds
  actual_duration: number; // seconds
  is_running: boolean;
  last_started_at?: number | null; // ms

  // Prioritization
  importance: number; // 1-5
  urgency: number; // 1-5
  due_date?: string | null; // ISO string or null
  priority_score: number; // computed
}

const STORAGE_KEY = "voodo.tasks.v1";

function parseDurationToSeconds(input: string): number | null {
  if (!input) return null;
  input = input.trim().toLowerCase();

  // hh:mm(:ss)?
  const hhmm = input.match(/^(\d{1,2}):(\d{1,2})(:(\d{1,2}))?$/);
  if (hhmm) {
    const parts = input.split(":").map(Number);
    if (parts.length === 2) return parts[0] * 3600 + parts[1] * 60;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  const re = /(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+)s)?/;
  const m = input.match(re);
  if (m && (m[1] || m[2] || m[3])) {
    const h = Number(m[1] || 0);
    const mm = Number(m[2] || 0);
    const s = Number(m[3] || 0);
    return h * 3600 + mm * 60 + s;
  }

  if (/^\d+$/.test(input)) return Number(input) * 60; // minutes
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

function computePriorityScore(importance: number, urgency: number, due_date: string | null): number {
  const base = 0.6 * importance + 0.4 * urgency;
  if (!due_date) return Math.round(base * 100) / 100;
  const now = Date.now();
  const due = new Date(due_date).getTime();
  const daysRemaining = Math.max(0, (due - now) / (1000 * 60 * 60 * 24));
  const deadlineFactor = 10 / (daysRemaining + 1);
  const total = base + deadlineFactor;
  return Math.round(total * 100) / 100;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [textInput, setTextInput] = useState("");
  const [goalInput, setGoalInput] = useState("");
  const [importanceInput, setImportanceInput] = useState<number>(3);
  const [urgencyInput, setUrgencyInput] = useState<number>(3);
  const [dueInput, setDueInput] = useState<string | null>(null);

  const [, tick] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTasks(JSON.parse(raw));
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error(e);
    }
  }, [tasks]);

  useEffect(() => {
    intervalRef.current = window.setInterval(() => tick((t) => t + 1), 1000);
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current); };
  }, []);

  // Add task with priority and time-tracking defaults
  function addTask() {
    const text = textInput.trim();
    if (!text) return;
    const goalSecs = parseDurationToSeconds(goalInput);
    const due = dueInput ? new Date(dueInput).toISOString() : null;
    const score = computePriorityScore(importanceInput, urgencyInput, due);
    const newTask: Task = {
      id: Date.now(),
      text,
      done: false,
      goal_duration: goalSecs,
      actual_duration: 0,
      is_running: false,
      last_started_at: null,
      importance: importanceInput,
      urgency: urgencyInput,
      due_date: due,
      priority_score: score,
    };
    setTasks((t) => [newTask, ...t]);
    setTextInput("");
    setGoalInput("");
    setImportanceInput(3);
    setUrgencyInput(3);
    setDueInput(null);
  }

  function toggleDone(id: number) {
    setTasks((t) => t.map((x) => x.id === id ? { ...x, done: !x.done } : x));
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
    setTasks((t) => t.map((task) => {
      if (task.id !== id) return task;
      if (!task.is_running || !task.last_started_at) return { ...task, is_running: false, last_started_at: null };
      const elapsed = Math.floor((now - task.last_started_at) / 1000);
      return { ...task, is_running: false, last_started_at: null, actual_duration: task.actual_duration + elapsed };
    }));
  }

  function startTask(id: number) {
    const now = Date.now();
    setTasks((prev) => prev.map((task) => {
      if (task.id === id) {
        if (task.is_running) return task;
        return { ...task, is_running: true, last_started_at: now };
      }
      if (task.is_running && task.last_started_at) {
        const elapsed = Math.floor((now - task.last_started_at) / 1000);
        return { ...task, is_running: false, last_started_at: null, actual_duration: task.actual_duration + elapsed };
      }
      return task;
    }));
  }

  function toggleRunning(id: number) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    if (task.is_running) pauseTask(id);
    else startTask(id);
  }

  function editGoal(id: number) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const current = task.goal_duration ? `${Math.floor(task.goal_duration / 60)}m` : "";
    const input = window.prompt("Set goal time (25m, 1h 30m, 0:25)", current);
    if (input == null) return;
    const secs = parseDurationToSeconds(input);
    setTasks((t) => t.map((x) => x.id === id ? { ...x, goal_duration: secs } : x));
  }

  function manualAdjustActual(id: number) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const input = window.prompt("Enter time to set or add. Prefix + to add. Examples: 25m, +10m, 1:30:00", formatDuration(getDisplayedActualSeconds(task)));
    if (input == null) return;
    const trimmed = input.trim();
    let add = false;
    let value = trimmed;
    if (trimmed.startsWith("+")) { add = true; value = trimmed.slice(1).trim(); }
    const secs = parseDurationToSeconds(value);
    if (secs == null) return;
    setTasks((t) => t.map((x) => {
      if (x.id !== id) return x;
      if (add) return { ...x, actual_duration: x.actual_duration + secs };
      return { ...x, actual_duration: secs };
    }));
  }

  function editPriority(id: number) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const imp = window.prompt("Importance (1-5)", String(task.importance));
    if (imp == null) return;
    const urg = window.prompt("Urgency (1-5)", String(task.urgency));
    if (urg == null) return;
    const due = window.prompt("Due date (ISO or YYYY-MM-DDTHH:MM) optional, empty to clear", task.due_date ?? "");
    if (due == null) return;
    const importance = Math.min(5, Math.max(1, Number(imp) || 3));
    const urgency = Math.min(5, Math.max(1, Number(urg) || 3));
    const dueVal = due.trim() === "" ? null : new Date(due).toISOString();
    const score = computePriorityScore(importance, urgency, dueVal);
    setTasks((t) => t.map((x) => x.id === id ? { ...x, importance, urgency, due_date: dueVal, priority_score: score } : x));
  }

  // Derived sorted tasks by computed priority (recompute dynamically)
  const computedTasks = tasks.map((t) => ({
    ...t,
    priority_score: computePriorityScore(t.importance ?? 3, t.urgency ?? 3, t.due_date ?? null),
  }));

  const sortedTasks = computedTasks.sort((a, b) => b.priority_score - a.priority_score);

  // visual helpers for priority
  const MAX_SCORE = 15; // approx max (5 base + 10 deadline)
  function priorityLabel(score: number) {
    if (score > 8) return "High 🔥";
    if (score >= 4) return "Medium ⚠️";
    return "Low ✅";
  }

  function priorityPercent(score: number) {
    return Math.min(100, Math.round((score / MAX_SCORE) * 100));
  }

  return (
    <div className="flex flex-col flex-1 items-center font-sans">
      <main className="flex flex-col w-full max-w-lg py-12 px-6 gap-6">
        <div>
          <h1 className="text-4xl font-bold">VOODO</h1>
          <span className="text-sm">Tasks with Time Tracking & Prioritization</span>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); addTask(); }}
          className="flex flex-col gap-2"
        >
          <div className="flex gap-3">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="What needs to be done?"
              className="flex-1 rounded-lg border border-white/[.145] bg-white/[.05] px-4 py-3 text-sm outline-none placeholder:text-zinc-500 focus:border-white/30"
            />
            <button type="submit" className="rounded-lg bg-white px-5 py-3 text-sm font-medium text-black transition-colors hover:bg-zinc-200">Add</button>
          </div>

          <div className="flex gap-3 items-center">
            <input
              type="text"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="Goal (e.g., 25m, 1:30)"
              className="rounded-lg border border-white/[.145] bg-white/[.03] px-3 py-2 text-sm outline-none"
            />

            <label className="text-xs">Importance</label>
            <select value={importanceInput} onChange={(e) => setImportanceInput(Number(e.target.value))} className="rounded px-2">
              {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
            </select>

            <label className="text-xs">Urgency</label>
            <select value={urgencyInput} onChange={(e) => setUrgencyInput(Number(e.target.value))} className="rounded px-2">
              {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
            </select>

            <input type="datetime-local" value={dueInput ?? ""} onChange={(e) => setDueInput(e.target.value || null)} className="rounded px-2 py-1" />
          </div>
        </form>

        {sortedTasks.length === 0 ? (
          <p className="text-zinc-500 text-sm">No tasks yet. Add one above.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {sortedTasks.map((task) => {
              const displayed = getDisplayedActualSeconds(task);
              const goal = task.goal_duration ?? 0;
              const percent = goal > 0 ? Math.min(100, Math.round((displayed / goal) * 100)) : 0;
              const overdue = goal > 0 && displayed > goal;
              const pPercent = priorityPercent(task.priority_score);

              return (
                <li key={task.id} className={`relative rounded-lg border border-white/[.08] px-4 py-3 transition-colors hover:border-white/[.15] ${task.done ? "opacity-60" : ""}`}>
                  {/* top gradient bar indicating priority */}
                  <div className="absolute left-0 top-0 h-1 w-full rounded-t overflow-hidden">
                    <div style={{ width: `${pPercent}%`, background: `linear-gradient(90deg, #34d399, #f59e0b, #ef4444)` }} className="h-full" />
                  </div>

                  <div className="flex items-start gap-3">
                    <button onClick={() => toggleDone(task.id)} className={`h-6 w-6 flex-shrink-0 rounded border transition-colors ${task.done ? "border-white bg-white" : "border-zinc-600 hover:border-zinc-400"}`}>
                      {task.done && (
                        <svg viewBox="0 0 20 20" className="text-black"><path fill="currentColor" d="M7.629 14.571l-4.2-4.2 1.414-1.414 2.786 2.786 6.914-6.914 1.414 1.414z" /></svg>
                      )}
                    </button>

                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-medium">{task.text}</div>
                          <div className="text-xs text-zinc-400 mt-1">Actual: {formatDuration(displayed)}{goal > 0 ? ` / Goal: ${formatDuration(goal)}` : ""}</div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-2">
                            <button onClick={() => toggleRunning(task.id)} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${task.is_running ? "bg-emerald-500 text-black" : "bg-white text-black"}`}>{task.is_running ? "Pause" : "Start"}</button>
                            <button onClick={() => editGoal(task.id)} className="text-xs text-zinc-400 hover:text-zinc-200">Edit Goal</button>
                            <button onClick={() => manualAdjustActual(task.id)} className="text-xs text-zinc-400 hover:text-zinc-200">Edit Time</button>
                            <button onClick={() => editPriority(task.id)} className="text-xs text-zinc-400 hover:text-zinc-200">Edit Priority</button>
                            <button onClick={() => removeTask(task.id)} className="text-xs text-zinc-400 hover:text-zinc-200">Remove</button>
                          </div>

                          <div className="text-xs text-zinc-500">{task.is_running ? "Running" : "Idle"}</div>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="h-2 w-full bg-white/[.06] rounded overflow-hidden">
                          <div style={{ width: `${goal > 0 ? (displayed / goal) * 100 : 0}%` }} className={`h-full ${overdue ? "bg-amber-500" : "bg-emerald-400"}`} />
                        </div>
                        {goal > 0 && (
                          <div className="text-xs text-zinc-400 mt-1">{overdue ? `Over by ${formatDuration(displayed - goal)}` : `${percent}% of goal`}</div>
                        )}

                        <div className="mt-2 flex items-center justify-between">
                          <div className="text-xs text-zinc-400">Priority: {priorityLabel(task.priority_score)} ({task.priority_score})</div>
                          <div className="text-xs text-zinc-400">Due: {task.due_date ? new Date(task.due_date).toLocaleString() : "—"}</div>
                        </div>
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
