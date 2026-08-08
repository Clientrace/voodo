import type { ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";

/* ---------------------------------------------------------------- types */

/** Governed by specs/ui.md §3.2. */
export type FieldVariant = "default" | "compact";

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
  variant?: FieldVariant;
}

/* ------------------------------------------------------------ constants */

const INPUT_DEFAULT =
  "rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm outline-none placeholder:text-white/20 focus:border-accent-fg/40 focus:shadow-glow-sm backdrop-blur-sm transition-all duration-300";

const INPUT_COMPACT =
  "rounded-lg bg-white/[0.06] border border-white/[0.08] px-2 py-1 text-sm outline-none";

const SELECT = INPUT_COMPACT;

/* ------------------------------------------------------------ components */

export const inputClass = (variant: FieldVariant = "default"): string =>
  variant === "compact" ? INPUT_COMPACT : INPUT_DEFAULT;

export const Input = ({
  variant = "default",
  className,
  ...rest
}: InputProps) => <input className={cx(inputClass(variant), className)} {...rest} />;

export const selectClass = (): string => SELECT;

export const Select = ({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"select">) => (
  <select className={cx(selectClass(), className)} {...rest}>
    {children}
  </select>
);
