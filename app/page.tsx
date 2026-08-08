"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import TaskCard from "./components/TaskCard";
import {
  getAllTasks,
  migrateFromLocalStorage,
  saveTasks,
  type Task,
} from "./lib/db";

/* ------------------------------------------------------------ constants */

/** Approximate maximum priority score: 5 base + 10 deadline. */
const MAX_SCORE = 15;

/* -------------------------------------------------------------- helpers */

const parseDurationToSeconds = (input: string): number | null => {
  if (!input) return null;
  const text = input.trim().toLowerCase();

  // hh:mm(:ss)?
  if (/^(\d{1,2}):(\d{1,2})(:(\d{1,2}))?$/.test(text)) {
    const parts = text.split(":").map(Number);
    if (parts.length === 2) return parts[0] * 3600 + parts[1] * 60;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  const m = text.match(/(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+)s)?/);
  if (m && (m[1] || m[2] || m[3])) {
    const h = Number(m[1] || 0);
    const mm = Number(m[2] || 0);
    const s = Number(m[3] || 0);
    return h * 3600 + mm * 60 + s;
  }

  if (/^\d+$/.test(text)) return Number(text) * 60; // minutes
  return null;
};

const formatDuration = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0)
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
};

const computePriorityScore = (
  importance: number,
  urgency: number,
  due_date: string | null,
): number => {
  const base = 0.6 * importance + 0.4 * urgency;
  if (!due_date) return Math.round(base * 100) / 100;
  const now = Date.now();
  const due = new Date(due_date).getTime();
  const daysRemaining = Math.max(0, (due - now) / (1000 * 60 * 60 * 24));
  const deadlineFactor = 10 / (daysRemaining + 1);
  const total = base + deadlineFactor;
  return Math.round(total * 100) / 100;
};

/** Accumulated time plus, when running, the time since the current start. */
const getDisplayedActualSeconds = (task: Task): number =>
  task.is_running && task.last_started_at
    ? task.actual_duration +
      Math.floor((Date.now() - task.last_started_at) / 1000)
    : task.actual_duration;

const priorityLabel = (score: number): string => {
  if (score > 8) return "High 🔥";
  if (score >= 4) return "Medium ⚠️";
  return "Low ✅";
};

const priorityPercent = (score: number): number =>
  Math.min(100, Math.round((score / MAX_SCORE) * 100));

/** End of the current day, as a fresh value rather than a mutated binding. */
const endOfToday = (): Date => {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
};

/* ------------------------------------------------------------ components */

const Home = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [textInput, setTextInput] = useState("");
  const [goalInput, setGoalInput] = useState("");
  const [importanceInput, setImportanceInput] = useState<number>(3);
  const [urgencyInput, setUrgencyInput] = useState<number>(3);
  const [dueInput, setDueInput] = useState<string | null>(null);

  const [, tick] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const loadedRef = useRef(false);

  // Load from IndexedDB on mount (migrate from localStorage if needed)
  useEffect(() => {
    const load = async () => {
      const migrated = await migrateFromLocalStorage();
      if (migrated && migrated.length > 0) {
        setTasks(migrated);
      } else {
        const stored = await getAllTasks();
        if (stored.length > 0) setTasks(stored);
      }
      loadedRef.current = true;
    };
    load();
  }, []);

  // Persist to IndexedDB whenever tasks change
  const persist = useCallback((t: Task[]) => {
    if (!loadedRef.current) return;
    saveTasks(t).catch(console.error);
  }, []);

  useEffect(() => {
    persist(tasks);
  }, [tasks, persist]);

  useEffect(() => {
    intervalRef.current = window.setInterval(() => tick((t) => t + 1), 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, []);

  // Add task with priority and time-tracking defaults
  const addTask = () => {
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
  };

  const toggleDone = (id: number) => {
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  };

  const removeTask = (id: number) => {
    setTasks((t) => t.filter((x) => x.id !== id));
  };

  const pauseTask = (id: number) => {
    const now = Date.now();
    setTasks((t) =>
      t.map((task) => {
        if (task.id !== id) return task;
        if (!task.is_running || !task.last_started_at)
          return { ...task, is_running: false, last_started_at: null };
        const elapsed = Math.floor((now - task.last_started_at) / 1000);
        return {
          ...task,
          is_running: false,
          last_started_at: null,
          actual_duration: task.actual_duration + elapsed,
        };
      }),
    );
  };

  const startTask = (id: number) => {
    const now = Date.now();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === id) {
          if (task.is_running) return task;
          return { ...task, is_running: true, last_started_at: now };
        }
        if (task.is_running && task.last_started_at) {
          const elapsed = Math.floor((now - task.last_started_at) / 1000);
          return {
            ...task,
            is_running: false,
            last_started_at: null,
            actual_duration: task.actual_duration + elapsed,
          };
        }
        return task;
      }),
    );
  };

  const toggleRunning = (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    if (task.is_running) pauseTask(id);
    else startTask(id);
  };

  const editGoal = (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const current = task.goal_duration
      ? `${Math.floor(task.goal_duration / 60)}m`
      : "";
    const input = window.prompt("Set goal time (25m, 1h 30m, 0:25)", current);
    if (input == null) return;
    const secs = parseDurationToSeconds(input);
    setTasks((t) =>
      t.map((x) => (x.id === id ? { ...x, goal_duration: secs } : x)),
    );
  };

  const manualAdjustActual = (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const input = window.prompt(
      "Enter time to set or add. Prefix + to add. Examples: 25m, +10m, 1:30:00",
      formatDuration(getDisplayedActualSeconds(task)),
    );
    if (input == null) return;
    const trimmed = input.trim();
    const add = trimmed.startsWith("+");
    const value = add ? trimmed.slice(1).trim() : trimmed;
    const secs = parseDurationToSeconds(value);
    if (secs == null) return;
    setTasks((t) =>
      t.map((x) => {
        if (x.id !== id) return x;
        if (add) return { ...x, actual_duration: x.actual_duration + secs };
        return { ...x, actual_duration: secs };
      }),
    );
  };

  const editPriority = (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const imp = window.prompt("Importance (1-5)", String(task.importance));
    if (imp == null) return;
    const urg = window.prompt("Urgency (1-5)", String(task.urgency));
    if (urg == null) return;
    const due = window.prompt(
      "Due date (ISO or YYYY-MM-DDTHH:MM) optional, empty to clear",
      task.due_date ?? "",
    );
    if (due == null) return;
    const importance = Math.min(5, Math.max(1, Number(imp) || 3));
    const urgency = Math.min(5, Math.max(1, Number(urg) || 3));
    const dueVal = due.trim() === "" ? null : new Date(due).toISOString();
    const score = computePriorityScore(importance, urgency, dueVal);
    setTasks((t) =>
      t.map((x) =>
        x.id === id
          ? {
              ...x,
              importance,
              urgency,
              due_date: dueVal,
              priority_score: score,
            }
          : x,
      ),
    );
  };

  // Filter to today's tasks: incomplete, and due today/overdue or no due date
  const todayEnd = endOfToday();

  const todayTasks = tasks.filter((t) => {
    if (t.done) return false;
    if (!t.due_date) return true;
    return new Date(t.due_date).getTime() <= todayEnd.getTime();
  });

  const completedCount = tasks.filter((t) => t.done).length;

  // Derived sorted tasks by computed priority (recompute dynamically)
  const computedTasks = todayTasks.map((t) => ({
    ...t,
    priority_score: computePriorityScore(
      t.importance ?? 3,
      t.urgency ?? 3,
      t.due_date ?? null,
    ),
  }));

  const sortedTasks = [...computedTasks].sort(
    (a, b) => b.priority_score - a.priority_score,
  );

  return (
    <div className="flex flex-1 flex-col items-center font-sans">
      <main className="flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-linear-to-r from-accent-fg to-secondary bg-clip-text text-transparent">
            VOODO.
          </h1>
          <span className="text-xs uppercase tracking-[0.2em] text-white/30">
            Today
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTask();
          }}
          className="flex flex-col gap-2"
        >
          <div className="flex w-full gap-3">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="What needs to be done?"
              className="flex-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm outline-none placeholder:text-white/20 focus:border-accent-fg/40 focus:shadow-glow-sm backdrop-blur-sm transition-all duration-300"
            />
            <button
              type="submit"
              className="rounded-xl bg-linear-to-r from-accent-fg to-secondary px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:shadow-glow-lg hover:brightness-110"
            >
              Add
            </button>
          </div>

          <div className="flex gap-3 items-center flex-wrap">
            <input
              type="text"
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="Goal (e.g., 25m, 1:30)"
              className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-sm outline-none focus:border-accent-fg/40 transition-all duration-300"
            />

            <label className="text-[11px] uppercase tracking-wider text-white/30">
              Importance
            </label>
            <select
              value={importanceInput}
              onChange={(e) => setImportanceInput(Number(e.target.value))}
              className="rounded-lg bg-white/[0.06] border border-white/[0.08] px-2 py-1 text-sm outline-none"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>

            <label className="text-[11px] uppercase tracking-wider text-white/30">
              Urgency
            </label>
            <select
              value={urgencyInput}
              onChange={(e) => setUrgencyInput(Number(e.target.value))}
              className="rounded-lg bg-white/[0.06] border border-white/[0.08] px-2 py-1 text-sm outline-none"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>

            <input
              type="datetime-local"
              value={dueInput ?? ""}
              onChange={(e) => setDueInput(e.target.value || null)}
              className="rounded-lg bg-white/[0.06] border border-white/[0.08] px-2 py-1 text-sm outline-none"
            />
          </div>
        </form>

        {sortedTasks.length === 0 ? (
          <p className="text-white/40 text-sm">
            {completedCount > 0
              ? `All done for today. ${completedCount} task${completedCount === 1 ? "" : "s"} completed.`
              : "No tasks yet. Add one above."}
          </p>
        ) : (
          <>
            <ul className="flex flex-col gap-3">
              {sortedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  displayedSeconds={getDisplayedActualSeconds(task)}
                  priorityPercent={priorityPercent(task.priority_score)}
                  priorityLabel={priorityLabel(task.priority_score)}
                  onToggleDone={toggleDone}
                  onToggleRunning={toggleRunning}
                  onEditGoal={editGoal}
                  onEditTime={manualAdjustActual}
                  onEditPriority={editPriority}
                  onRemove={removeTask}
                  formatDuration={formatDuration}
                />
              ))}
            </ul>
            {completedCount > 0 && (
              <p className="text-[11px] text-white/15 text-center uppercase tracking-[0.15em]">
                {completedCount} completed today
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Home;
