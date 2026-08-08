/** Join class names, dropping falsy entries. Keeps us off a clsx dependency. */
export function cx(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}
