import type { ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";

/** Governed by specs/ui.md §3.2. */
export type FieldVariant = "default" | "compact";

const INPUT_DEFAULT =
  "rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm outline-none placeholder:text-white/20 focus:border-accent-fg/40 focus:shadow-glow-sm backdrop-blur-sm transition-all duration-300";

const INPUT_COMPACT =
  "rounded-lg bg-white/[0.06] border border-white/[0.08] px-2 py-1 text-sm outline-none";

export function inputClass(variant: FieldVariant = "default"): string {
  return variant === "compact" ? INPUT_COMPACT : INPUT_DEFAULT;
}

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
  variant?: FieldVariant;
}

export function Input({ variant = "default", className, ...rest }: InputProps) {
  return <input className={cx(inputClass(variant), className)} {...rest} />;
}

/* --------------------------------------------------------------- select */

const SELECT = INPUT_COMPACT;

export function selectClass(): string {
  return SELECT;
}

export function Select({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"select">) {
  return (
    <select className={cx(selectClass(), className)} {...rest}>
      {children}
    </select>
  );
}
