import type { ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";
import { CheckIcon } from "./icons";

/**
 * A button, not an <input> — see specs/ui.md §3.1. `role`/`aria-checked`
 * carry the semantics the native element would have given us.
 */

/* ---------------------------------------------------------------- types */

export interface CheckboxProps
  extends Omit<ComponentPropsWithoutRef<"button">, "role" | "aria-checked"> {
  checked?: boolean;
}

/* ------------------------------------------------------------ constants */

const BASE =
  "relative h-5 w-5 flex-shrink-0 rounded-md border transition-all duration-300";

const OFF =
  "border-white/20 hover:border-accent-fg/60 hover:shadow-glow-xs hover:shadow-accent/20";

const ON = "border-accent-fg bg-accent-fg shadow-glow-xs";

/* ------------------------------------------------------------ components */

export const checkboxClass = (checked = false): string =>
  cx(BASE, checked ? ON : OFF);

export const Checkbox = ({
  checked = false,
  className,
  ...rest
}: CheckboxProps) => (
  <button
    role="checkbox"
    aria-checked={checked}
    className={cx(checkboxClass(checked), className)}
    {...rest}
  >
    {checked ? <CheckIcon /> : null}
  </button>
);
