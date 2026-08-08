import type { ComponentPropsWithoutRef } from "react";
import { cx } from "./cx";

/**
 * The text ramp (ui.md §2.2) and type scale (ui.md §4). Neutral tone is
 * always white at reduced opacity — never a zinc/neutral gray.
 */

export type TextTone =
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "faint"
  | "ghost";

export const TEXT_TONE: Record<TextTone, string> = {
  primary: "text-white",
  secondary: "text-white/60",
  tertiary: "text-white/40",
  quaternary: "text-white/30",
  faint: "text-white/20",
  ghost: "text-white/15",
};

export function textClass(tone: TextTone = "secondary"): string {
  return TEXT_TONE[tone];
}

export interface TextProps extends ComponentPropsWithoutRef<"p"> {
  tone?: TextTone;
}

export function Text({ tone = "secondary", className, children, ...rest }: TextProps) {
  return (
    <p className={cx(textClass(tone), className)} {...rest}>
      {children}
    </p>
  );
}

/* ----------------------------------------------------------- type scale */

const PAGE_TITLE =
  "text-4xl font-bold tracking-tight bg-linear-to-r from-accent-fg to-secondary bg-clip-text text-transparent";

const ITEM_TITLE = "text-sm font-semibold tracking-wide text-white";
const ITEM_TITLE_DONE = "text-sm font-semibold tracking-wide line-through text-white/40";

const TIMER_BASE = "font-mono text-xs tracking-wider";
const AMBIENT_LABEL = "text-xs uppercase tracking-[0.2em] text-white/30";
const CAPTION = "text-[10px] tracking-wide uppercase text-white/25";

export function pageTitleClass(): string {
  return PAGE_TITLE;
}

export function itemTitleClass(done = false): string {
  return done ? ITEM_TITLE_DONE : ITEM_TITLE;
}

export function timerClass(running = false): string {
  return cx(TIMER_BASE, running ? "text-accent-fg" : "text-white/40");
}

export function ambientLabelClass(): string {
  return AMBIENT_LABEL;
}

export function captionClass(): string {
  return CAPTION;
}

export function PageTitle({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"h1">) {
  return (
    <h1 className={cx(pageTitleClass(), className)} {...rest}>
      {children}
    </h1>
  );
}

export interface ItemTitleProps extends ComponentPropsWithoutRef<"p"> {
  done?: boolean;
}

export function ItemTitle({ done = false, className, children, ...rest }: ItemTitleProps) {
  return (
    <p className={cx(itemTitleClass(done), className)} {...rest}>
      {children}
    </p>
  );
}

export interface TimerProps extends ComponentPropsWithoutRef<"span"> {
  running?: boolean;
}

export function Timer({ running = false, className, children, ...rest }: TimerProps) {
  return (
    <span className={cx(timerClass(running), className)} {...rest}>
      {children}
    </span>
  );
}

export function AmbientLabel({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"span">) {
  return (
    <span className={cx(ambientLabelClass(), className)} {...rest}>
      {children}
    </span>
  );
}

export function Caption({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"span">) {
  return (
    <span className={cx(captionClass(), className)} {...rest}>
      {children}
    </span>
  );
}
