import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "./cx";

/**
 * Raised surface — the only place a neutral drop shadow is allowed.
 * See specs/ui.md §3.4.
 */

/* ---------------------------------------------------------------- types */

export interface PopoverMenuProps extends ComponentPropsWithoutRef<"div"> {
  /** Play the enter animation. Off for static previews. */
  animated?: boolean;
}

export interface PopoverMenuItemProps
  extends ComponentPropsWithoutRef<"button"> {
  /** 10px accent-colored glyph. Wrap in the tone you need. */
  icon?: ReactNode;
}

/* ------------------------------------------------------------ constants */

const MENU =
  "min-w-[140px] rounded-xl border border-white/[0.08] bg-surface-raised p-1 shadow-popover";

const MENU_ENTER = "animate-[fadeIn_150ms_ease-out]";

const ITEM =
  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-white/60 hover:bg-white/[0.06] hover:text-white transition-colors";

/* ------------------------------------------------------------ components */

export const popoverMenuClass = (animated = true): string =>
  cx(MENU, animated && MENU_ENTER);

export const popoverItemClass = (): string => ITEM;

export const PopoverMenu = ({
  animated = true,
  className,
  children,
  ...rest
}: PopoverMenuProps) => (
  <div
    role="menu"
    className={cx(popoverMenuClass(animated), className)}
    {...rest}
  >
    {children}
  </div>
);

export const PopoverMenuItem = ({
  icon,
  className,
  children,
  ...rest
}: PopoverMenuItemProps) => (
  <button role="menuitem" className={cx(popoverItemClass(), className)} {...rest}>
    {icon}
    {children}
  </button>
);
