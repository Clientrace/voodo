import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "./cx";

/* ---------------------------------------------------------------- types */

/** Governed by specs/ui.md §3.1. */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "link";

/** Semantic accent, chosen by meaning — see ui.md §3.1. */
export type Tone = "accent" | "secondary" | "danger";

/** `sm` is the 36px in-card control; `lg` is the 56px zen control. */
export type IconToggleSize = "sm" | "lg";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  /** Only meaningful for `variant="ghost"`. */
  tone?: Tone;
}

export interface IconToggleProps extends ComponentPropsWithoutRef<"button"> {
  active?: boolean;
  size?: IconToggleSize;
  children: ReactNode;
}

/* ------------------------------------------------------------ constants */

const PRIMARY =
  "rounded-xl bg-linear-to-r from-accent-fg to-secondary px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:shadow-glow-lg hover:brightness-110";

const SECONDARY =
  "h-14 px-6 rounded-2xl bg-white/5 text-white/40 text-sm font-medium hover:bg-white/10 hover:text-white/70 transition-all duration-300";

const GHOST_BASE =
  "px-2 py-1 rounded-lg text-[11px] text-white/30 transition-all duration-200";

const GHOST_TONE: Record<Tone, string> = {
  accent: "hover:text-accent-fg hover:bg-accent-fg/10",
  secondary: "hover:text-secondary-fg hover:bg-secondary-fg/10",
  danger: "hover:text-danger-fg hover:bg-danger-fg/10",
};

const LINK =
  "text-[11px] text-white/25 hover:text-accent-fg transition-colors duration-200";

const ICON_BASE =
  "flex items-center justify-center transition-all duration-300";

const ICON_SIZE: Record<IconToggleSize, string> = {
  sm: "h-9 w-9 rounded-xl",
  lg: "h-14 w-14 rounded-2xl",
};

const ICON_IDLE =
  "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80";

/** Glow scales with the control, per ui.md §4.4. */
const ICON_ACTIVE: Record<IconToggleSize, string> = {
  sm: "bg-accent-fg/20 text-accent-fg shadow-glow-md",
  lg: "bg-accent-fg/20 text-accent-fg shadow-glow-lg shadow-accent/30 hover:shadow-glow-xl hover:shadow-accent/50",
};

/* ------------------------------------------------------------ components */

/** The canonical class string for a button. Used by the component and documented by the library. */
export const buttonClass = (
  variant: ButtonVariant = "primary",
  tone: Tone = "accent",
): string => {
  switch (variant) {
    case "primary":
      return PRIMARY;
    case "secondary":
      return SECONDARY;
    case "ghost":
      return cx(GHOST_BASE, GHOST_TONE[tone]);
    case "link":
      return LINK;
  }
};

export const Button = ({
  variant = "primary",
  tone = "accent",
  className,
  children,
  ...rest
}: ButtonProps) => (
  <button className={cx(buttonClass(variant, tone), className)} {...rest}>
    {children}
  </button>
);

export const iconToggleClass = (
  active = false,
  size: IconToggleSize = "sm",
): string =>
  cx(ICON_BASE, ICON_SIZE[size], active ? ICON_ACTIVE[size] : ICON_IDLE);

export const IconToggle = ({
  active = false,
  size = "sm",
  className,
  children,
  ...rest
}: IconToggleProps) => (
  <button
    aria-pressed={active}
    className={cx(iconToggleClass(active, size), className)}
    {...rest}
  >
    {children}
  </button>
);
