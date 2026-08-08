import { cx } from "./cx";

/** Progress, priority, and status affordances. See specs/ui.md §2.4. */

function clamp(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/* --------------------------------------------------------- progress bar */

const PROGRESS_TRACK =
  "h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden";

const PROGRESS_FILL =
  "h-full rounded-full bg-linear-to-r from-accent-fg to-secondary shadow-glow-xs shadow-accent/30";

const PROGRESS_FILL_OVERDUE =
  "h-full rounded-full bg-linear-to-r from-warning to-danger shadow-glow-xs shadow-warning/40";

export function progressTrackClass(): string {
  return PROGRESS_TRACK;
}

export function progressFillClass(overdue = false): string {
  return overdue ? PROGRESS_FILL_OVERDUE : PROGRESS_FILL;
}

export interface ProgressBarProps {
  /** Percentage, 0–100. Values outside the range are clamped. */
  value: number;
  overdue?: boolean;
  className?: string;
}

export function ProgressBar({ value, overdue = false, className }: ProgressBarProps) {
  return (
    <div className={cx(progressTrackClass(), className)}>
      <div
        className={progressFillClass(overdue)}
        style={{ width: `${clamp(value)}%` }}
      />
    </div>
  );
}

/* ------------------------------------------------------- priority meter */

const PRIORITY_TRACK = "h-0.5 w-full rounded-full overflow-hidden";
const PRIORITY_FILL = "h-full rounded-full bg-priority";

export function priorityTrackClass(): string {
  return PRIORITY_TRACK;
}

export function priorityFillClass(): string {
  return PRIORITY_FILL;
}

export interface PriorityMeterProps {
  /** Percentage of the maximum priority score, 0–100. */
  value: number;
  className?: string;
}

export function PriorityMeter({ value, className }: PriorityMeterProps) {
  return (
    <div className={cx(priorityTrackClass(), className)}>
      <div className={priorityFillClass()} style={{ width: `${clamp(value)}%` }} />
    </div>
  );
}

/* ---------------------------------------------------- running indicator */

const PULSE_DOT = "relative h-2 w-2 rounded-full bg-accent-fg";
const PULSE_HALO = "absolute inset-0 rounded-full bg-accent-fg animate-ping opacity-75";

export function runningIndicatorClass(): string {
  return PULSE_DOT;
}

export function RunningIndicator({ className }: { className?: string }) {
  return (
    <div className={cx(runningIndicatorClass(), className)}>
      <div className={PULSE_HALO} />
    </div>
  );
}
