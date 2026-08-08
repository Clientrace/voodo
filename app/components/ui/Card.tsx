import type { ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";

/**
 * Two-layer gradient-border card — see specs/ui.md §3.3. The outer layer is
 * the gradient; the inner glass panel sits over it, leaving a 1px rim.
 */

const SHELL = "group relative rounded-2xl p-px";

const BORDER =
  "absolute inset-0 rounded-2xl bg-brand-border opacity-0 transition-opacity duration-500 group-hover:opacity-60";

const BORDER_ACTIVE =
  "absolute inset-0 rounded-2xl bg-brand-border-active animate-[shimmer_3s_ease_infinite] opacity-100";

const INTERIOR =
  "relative rounded-2xl bg-glass px-5 py-4 backdrop-blur-xl transition-all duration-300";

const INTERIOR_ACTIVE =
  "relative rounded-2xl bg-glass-solid px-5 py-4 backdrop-blur-xl transition-all duration-300";

export function cardShellClass(): string {
  return SHELL;
}

export function cardBorderClass(active = false): string {
  return active ? BORDER_ACTIVE : BORDER;
}

export function cardInteriorClass(active = false, done = false): string {
  return cx(active ? INTERIOR_ACTIVE : INTERIOR, done && "opacity-50");
}

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  /** Running/selected: border animates and the interior goes opaque. */
  active?: boolean;
  /** Completed: the whole card dims. */
  done?: boolean;
}

export function Card({
  active = false,
  done = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div className={cx(cardShellClass(), className)} {...rest}>
      <div className={cardBorderClass(active)} />
      <div className={cardInteriorClass(active, done)}>{children}</div>
    </div>
  );
}
