import type { ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";

/**
 * The text ramp (ui.md §2.2) and type scale (ui.md §4). Neutral tone is
 * always white at reduced opacity — never a zinc/neutral gray.
 */

/* ---------------------------------------------------------------- types */

export type TextTone =
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "faint"
  | "ghost";

export interface TextProps extends ComponentPropsWithoutRef<"p"> {
  tone?: TextTone;
}

export interface ItemTitleProps extends ComponentPropsWithoutRef<"p"> {
  done?: boolean;
}

export interface TimerProps extends ComponentPropsWithoutRef<"span"> {
  running?: boolean;
}

/* ------------------------------------------------------------ constants */

export const TEXT_TONE: Record<TextTone, string> = {
  primary: "text-white",
  secondary: "text-white/60",
  tertiary: "text-white/40",
  quaternary: "text-white/30",
  faint: "text-white/20",
  ghost: "text-white/15",
};

const PAGE_TITLE =
  "text-4xl font-bold tracking-tight bg-linear-to-r from-accent-fg to-secondary bg-clip-text text-transparent";

const ITEM_TITLE = "text-sm font-semibold tracking-wide text-white";
const ITEM_TITLE_DONE =
  "text-sm font-semibold tracking-wide line-through text-white/40";

const TIMER_BASE = "font-mono text-xs tracking-wider";
const AMBIENT_LABEL = "text-xs uppercase tracking-[0.2em] text-white/30";
const CAPTION = "text-[10px] tracking-wide uppercase text-white/25";

/* ------------------------------------------------------------ components */

export const textClass = (tone: TextTone = "secondary"): string =>
  TEXT_TONE[tone];

export const Text = ({
  tone = "secondary",
  className,
  children,
  ...rest
}: TextProps) => (
  <p className={cx(textClass(tone), className)} {...rest}>
    {children}
  </p>
);

export const pageTitleClass = (): string => PAGE_TITLE;

export const PageTitle = ({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"h1">) => (
  <h1 className={cx(pageTitleClass(), className)} {...rest}>
    {children}
  </h1>
);

export const itemTitleClass = (done = false): string =>
  done ? ITEM_TITLE_DONE : ITEM_TITLE;

export const ItemTitle = ({
  done = false,
  className,
  children,
  ...rest
}: ItemTitleProps) => (
  <p className={cx(itemTitleClass(done), className)} {...rest}>
    {children}
  </p>
);

export const timerClass = (running = false): string =>
  cx(TIMER_BASE, running ? "text-accent-fg" : "text-white/40");

export const Timer = ({
  running = false,
  className,
  children,
  ...rest
}: TimerProps) => (
  <span className={cx(timerClass(running), className)} {...rest}>
    {children}
  </span>
);

export const ambientLabelClass = (): string => AMBIENT_LABEL;

export const AmbientLabel = ({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"span">) => (
  <span className={cx(ambientLabelClass(), className)} {...rest}>
    {children}
  </span>
);

export const captionClass = (): string => CAPTION;

export const Caption = ({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"span">) => (
  <span className={cx(captionClass(), className)} {...rest}>
    {children}
  </span>
);
