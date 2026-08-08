import type { ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";

/**
 * Small status chip. Tints follow ui.md §2.3 — a `-fg/10` wash behind the
 * `-fg` rung — so a badge never introduces a color of its own.
 */

export type BadgeTone =
  | "neutral"
  | "accent"
  | "secondary"
  | "warning"
  | "danger";

const BASE =
  "inline-flex items-center rounded-lg px-2 py-1 text-[10px] uppercase tracking-wider";

const TONE: Record<BadgeTone, string> = {
  neutral: "bg-white/[0.06] text-white/40",
  accent: "bg-accent-fg/10 text-accent-fg",
  secondary: "bg-secondary-fg/10 text-secondary-fg",
  warning: "bg-warning-fg/10 text-warning-fg",
  danger: "bg-danger-fg/10 text-danger-fg",
};

export function badgeClass(tone: BadgeTone = "neutral"): string {
  return cx(BASE, TONE[tone]);
}

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  tone?: BadgeTone;
}

export function Badge({
  tone = "neutral",
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span className={cx(badgeClass(tone), className)} {...rest}>
      {children}
    </span>
  );
}
