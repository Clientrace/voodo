import { cx } from "./cx";

/** Progress, priority, and status affordances. See specs/ui.md §2.4. */

/* ---------------------------------------------------------------- types */

export interface ProgressBarProps {
  /** Percentage, 0–100. Values outside the range are clamped. */
  value: number;
  overdue?: boolean;
  className?: string;
}

export interface PriorityMeterProps {
  /** Percentage of the maximum priority score, 0–100. */
  value: number;
  className?: string;
}

export interface RunningIndicatorProps {
  className?: string;
}

/* ------------------------------------------------------------ constants */

const PROGRESS_TRACK =
  "h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden";

const PROGRESS_FILL =
  "h-full rounded-full bg-linear-to-r from-accent-fg to-secondary shadow-glow-xs shadow-accent/30";

const PROGRESS_FILL_OVERDUE =
  "h-full rounded-full bg-linear-to-r from-warning to-danger shadow-glow-xs shadow-warning/40";

const PRIORITY_TRACK = "h-0.5 w-full rounded-full overflow-hidden";
const PRIORITY_FILL = "h-full rounded-full bg-priority";

const PULSE_DOT = "relative h-2 w-2 rounded-full bg-accent-fg";
const PULSE_HALO =
  "absolute inset-0 rounded-full bg-accent-fg animate-ping opacity-75";

/* ------------------------------------------------------------ components */

const clamp = (value: number): number => Math.max(0, Math.min(100, value));

export const progressTrackClass = (): string => PROGRESS_TRACK;

export const progressFillClass = (overdue = false): string =>
  overdue ? PROGRESS_FILL_OVERDUE : PROGRESS_FILL;

export const ProgressBar = ({
  value,
  overdue = false,
  className,
}: ProgressBarProps) => (
  <div className={cx(progressTrackClass(), className)}>
    <div
      className={progressFillClass(overdue)}
      style={{ width: `${clamp(value)}%` }}
    />
  </div>
);

export const priorityTrackClass = (): string => PRIORITY_TRACK;

export const priorityFillClass = (): string => PRIORITY_FILL;

export const PriorityMeter = ({ value, className }: PriorityMeterProps) => (
  <div className={cx(priorityTrackClass(), className)}>
    <div className={priorityFillClass()} style={{ width: `${clamp(value)}%` }} />
  </div>
);

export const runningIndicatorClass = (): string => PULSE_DOT;

export const RunningIndicator = ({ className }: RunningIndicatorProps) => (
  <div className={cx(runningIndicatorClass(), className)}>
    <div className={PULSE_HALO} />
  </div>
);
