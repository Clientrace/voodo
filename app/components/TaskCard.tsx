"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Task {
  id: number;
  text: string;
  done: boolean;
  goal_duration?: number | null;
  actual_duration: number;
  is_running: boolean;
  last_started_at?: number | null;
  importance: number;
  urgency: number;
  due_date?: string | null;
  priority_score: number;
}

interface TaskCardProps {
  task: Task;
  displayedSeconds: number;
  priorityPercent: number;
  priorityLabel: string;
  onToggleDone: (id: number) => void;
  onToggleRunning: (id: number) => void;
  onEditGoal: (id: number) => void;
  onEditTime: (id: number) => void;
  onEditPriority: (id: number) => void;
  onRemove: (id: number) => void;
  formatDuration: (seconds: number) => string;
}

export default function TaskCard({
  task,
  displayedSeconds,
  priorityPercent,
  priorityLabel,
  onToggleDone,
  onToggleRunning,
  onEditGoal,
  onEditTime,
  onEditPriority,
  onRemove,
  formatDuration,
}: TaskCardProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [showPlayMenu, setShowPlayMenu] = useState(false);
  const goal = task.goal_duration ?? 0;
  const percent =
    goal > 0 ? Math.min(100, Math.round((displayedSeconds / goal) * 100)) : 0;
  const overdue = goal > 0 && displayedSeconds > goal;
  const progressWidth =
    goal > 0 ? Math.min((displayedSeconds / goal) * 100, 100) : 0;

  return (
    <li className="group relative rounded-2xl p-px transition-all duration-300">
      {/* Animated gradient border */}
      <div
        className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${
          task.is_running ? "opacity-100" : "opacity-0 group-hover:opacity-60"
        }`}
        style={{
          background: task.is_running
            ? "linear-gradient(135deg, #06b6d4, #8b5cf6, #06b6d4)"
            : "linear-gradient(135deg, #06b6d4, #8b5cf6)",
          backgroundSize: task.is_running ? "200% 200%" : "100% 100%",
          animation: task.is_running ? "shimmer 3s ease infinite" : "none",
        }}
      />

      {/* Glass interior */}
      <div
        className={`relative rounded-2xl px-5 py-4 backdrop-blur-xl transition-all duration-300 ${
          task.done ? "opacity-50" : ""
        }`}
        style={{
          background: task.is_running
            ? "linear-gradient(135deg, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.9) 100%)"
            : "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
        }}
      >
        {/* Priority gradient bar at top */}
        <div className="absolute left-2 right-2 top-0 h-0.5 rounded-full overflow-hidden">
          <div
            style={{
              width: `${priorityPercent}%`,
              background: "linear-gradient(90deg, #06b6d4, #8b5cf6, #ef4444)",
            }}
            className="h-full rounded-full"
          />
        </div>

        <div className="flex items-start gap-4 mt-1">
          {/* Checkbox */}
          <button
            onClick={() => onToggleDone(task.id)}
            className={`relative mt-0.5 h-5 w-5 flex-shrink-0 rounded-md border transition-all duration-300 ${
              task.done
                ? "border-cyan-400 bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                : "border-white/20 hover:border-cyan-400/60 hover:shadow-[0_0_8px_rgba(6,182,212,0.2)]"
            }`}
          >
            {task.done && (
              <svg viewBox="0 0 20 20" className="text-black">
                <path
                  fill="currentColor"
                  d="M7.629 14.571l-4.2-4.2 1.414-1.414 2.786 2.786 6.914-6.914 1.414 1.414z"
                />
              </svg>
            )}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold tracking-wide transition-all duration-300 ${
                    task.done ? "line-through text-white/40" : "text-white"
                  }`}
                >
                  {task.text}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span
                    className={`font-mono text-xs tracking-wider ${
                      task.is_running ? "text-cyan-400" : "text-white/40"
                    }`}
                  >
                    {formatDuration(displayedSeconds)}
                  </span>
                  {goal > 0 && (
                    <>
                      <span className="text-white/20">/</span>
                      <span className="font-mono text-xs tracking-wider text-white/30">
                        {formatDuration(goal)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Timer toggle */}
              <div className="relative flex-shrink-0">
                <button
                  onClick={() => {
                    if (task.is_running) {
                      onToggleRunning(task.id);
                    } else {
                      setShowPlayMenu((v) => !v);
                    }
                  }}
                  onBlur={() => setTimeout(() => setShowPlayMenu(false), 150)}
                  className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
                    task.is_running
                      ? "bg-cyan-400/20 text-cyan-400 shadow-[0_0_16px_rgba(6,182,212,0.3)]"
                      : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80"
                  }`}
                >
                  {task.is_running ? (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                      <rect x="1" y="0.5" width="4.5" height="13" rx="1.5" />
                      <rect x="8.5" y="0.5" width="4.5" height="13" rx="1.5" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                      <path d="M2.5 0.5L13 7L2.5 13.5V0.5Z" />
                    </svg>
                  )}
                </button>

                {/* Play menu dropdown */}
                {showPlayMenu && !task.is_running && (
                  <div className="absolute right-0 top-11 z-50 min-w-[140px] rounded-xl border border-white/[.08] bg-[#141414] p-1 shadow-[0_8px_30px_rgba(0,0,0,0.5)] animate-[fadeIn_150ms_ease-out]">
                    <button
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => { setShowPlayMenu(false); onToggleRunning(task.id); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-white/60 hover:bg-white/[.06] hover:text-white transition-colors"
                    >
                      <svg width="10" height="10" viewBox="0 0 14 14" fill="currentColor" className="text-cyan-400">
                        <path d="M2.5 0.5L13 7L2.5 13.5V0.5Z" />
                      </svg>
                      Start here
                    </button>
                    <button
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => { setShowPlayMenu(false); router.push(`/zen?taskId=${task.id}`); }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-white/60 hover:bg-white/[.06] hover:text-white transition-colors"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      Focus mode
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* View Task toggle */}
            <button
              onClick={() => setExpanded((v) => !v)}
              className="mt-2 text-[11px] text-white/25 hover:text-cyan-400 transition-colors duration-200"
            >
              {expanded ? "Hide details" : "View task"}
            </button>

            {/* Expanded details */}
            {expanded && (
              <div className="mt-3 flex flex-col gap-3 animate-[fadeIn_200ms_ease-out]">
                {/* Time progress bar */}
                {goal > 0 && (
                  <div>
                    <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          overdue
                            ? "bg-gradient-to-r from-amber-500 to-red-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                            : "bg-gradient-to-r from-cyan-400 to-violet-500 shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                        }`}
                        style={{ width: `${progressWidth}%` }}
                      />
                    </div>
                    <p
                      className={`text-[10px] mt-1.5 tracking-wide uppercase ${
                        overdue ? "text-amber-400/70" : "text-white/25"
                      }`}
                    >
                      {overdue
                        ? `Over by ${formatDuration(displayedSeconds - goal)}`
                        : `${percent}% complete`}
                    </p>
                  </div>
                )}

                {/* Priority & due date info */}
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-white/30">
                    {priorityLabel}{" "}
                    <span className="text-white/15">
                      ({task.priority_score})
                    </span>
                  </span>
                  <span className="text-[11px] text-white/20">
                    {task.due_date
                      ? new Date(task.due_date).toLocaleString()
                      : "No due date"}
                  </span>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 -ml-1.5">
                  <button
                    onClick={() => onEditGoal(task.id)}
                    className="px-2 py-1 rounded-lg text-[11px] text-white/30 hover:text-cyan-400 hover:bg-cyan-400/10 transition-all duration-200"
                  >
                    Goal
                  </button>
                  <button
                    onClick={() => onEditTime(task.id)}
                    className="px-2 py-1 rounded-lg text-[11px] text-white/30 hover:text-cyan-400 hover:bg-cyan-400/10 transition-all duration-200"
                  >
                    Time
                  </button>
                  <button
                    onClick={() => onEditPriority(task.id)}
                    className="px-2 py-1 rounded-lg text-[11px] text-white/30 hover:text-violet-400 hover:bg-violet-400/10 transition-all duration-200"
                  >
                    Priority
                  </button>
                  <button
                    onClick={() => onRemove(task.id)}
                    className="px-2 py-1 rounded-lg text-[11px] text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Running indicator pulse */}
        {task.is_running && (
          <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-cyan-400">
            <div className="absolute inset-0 rounded-full bg-cyan-400 animate-ping opacity-75" />
          </div>
        )}
      </div>
    </li>
  );
}
