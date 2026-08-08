/**
 * Join class names, dropping falsy entries. Keeps us off a clsx dependency.
 *
 * `undefined` is accepted here — not authored, per ui.md §5.4, but received:
 * an omitted optional `className` prop arrives as `undefined` and lands here.
 */
export const cx = (
  ...parts: Array<string | false | null | undefined>
): string => parts.filter(Boolean).join(" ");
