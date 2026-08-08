# Voodo UI Standards

The single source of truth for colors, elements, and styling conventions. Read this before writing any UI code.

Stack: **Tailwind CSS v4.3.3** (already installed — `@import "tailwindcss"` in `app/globals.css`, `@tailwindcss/postcss` in `postcss.config.mjs`). No `tailwind.config.js` — v4 is CSS-first, tokens live in the `@theme` block in `globals.css`. The palette in §7 is **implemented**; every utility named in this document resolves to a real class.

---

## 1. Foundation

Voodo is **dark-only**. There is no light mode and we are not building one. Do not add `dark:` variants or `prefers-color-scheme` blocks — they are dead weight here.

The aesthetic is **neon-on-black glassmorphism**: near-black surfaces, translucent white glass, cyan→violet neon accents, and glow (not shadow) for elevation.

---

## 2. Color

### 2.1 Surfaces

| Role | Value | Utility |
|---|---|---|
| Page background | `#0a0a0a` | `bg-background` |
| Elevated / popover | `#141414` | `bg-surface-raised` |
| Glass panel (gradient) | `white 6% → 2%` | `bg-glass` |
| Glass fill (subtle) | `white @ 4%` | `bg-white/[0.04]` |
| Glass fill (default) | `white @ 6%` | `bg-white/[0.06]` |
| Glass fill (hover) | `white @ 10%` | `bg-white/10` |
| Border (default) | `white @ 8%` | `border-white/[0.08]` |
| Border (emphasis) | `white @ 20%` | `border-white/20` |

Glass panels use a **135° gradient from 6% → 2% white**, not a flat fill. That top-left-lit falloff is the house look, and it has a utility — `bg-glass`. The opaque variant for an active card interior is `bg-glass-solid` (`#0a0a0a` 95% → 90%).

### 2.2 Text ramp

Text is white at varying opacity — never a gray from the `zinc`/`neutral` scales. Use these six steps only:

| Token | Utility | Use for |
|---|---|---|
| Primary | `text-white` | Task titles, active values, headings |
| Secondary | `text-white/60` | Body copy, menu items |
| Tertiary | `text-white/40` | Timers at rest, completed titles, muted labels |
| Quaternary | `text-white/30` | Metadata, section labels, inactive action buttons |
| Faint | `text-white/20` | Separators, placeholders, due dates |
| Ghost | `text-white/15` | Footnotes, ambient counts |

### 2.3 Accents

Four semantic accents. Each has a `-fg` rung (the 400, for text and icons) and a base rung (the 500, for fills and gradients).

| Role | Color | `-fg` (400) | base (500) | Means |
|---|---|---|---|---|
| **accent** | Cyan | `#22d3ee` | `#06b6d4` | Interactive, focus, running/active, progress |
| **secondary** | Violet | `#a78bfa` | `#8b5cf6` | Priority, focus mode, gradient terminus |
| **warning** | Amber | `#fbbf24` | `#f59e0b` | Overdue, overtime |
| **danger** | Red | `#f87171` | `#ef4444` | Destructive actions, overdue terminus |

> **Cyan is the primary accent, not violet.** Violet only ever appears as the *end* of a gradient or as the Focus-mode/Priority marker. Do not lead with violet on a solitary element.

Accent tints, for backgrounds and borders on accented elements. Tints use the `-fg` rung:

- `bg-{role}-fg/10` — hover wash on ghost buttons
- `bg-{role}-fg/20` — active/toggled-on fill
- `border-accent-fg/40` — focused input border
- `border-accent-fg/60` — hover border

### 2.4 The signature gradient

One gradient defines the brand. Always left-to-right, always accent → secondary:

```jsx
bg-linear-to-r from-accent-fg to-secondary
```

Angled and multi-stop variants are utilities, so no component needs inline `style` for a gradient. These are the only ones:

| Context | Utility | Gradient |
|---|---|---|
| Brand / primary button / progress | `bg-linear-to-r from-accent-fg to-secondary` | `to-r`, accent-fg → secondary |
| Overdue progress | `bg-linear-to-r from-warning to-danger` | `to-r`, warning → danger |
| Card gradient border | `bg-brand-border` | `135deg`, accent → secondary |
| Active card border (animated) | `bg-brand-border-active` | `135deg`, accent → secondary → accent at `200%`; pair with `animate-[shimmer_3s_ease_infinite]` |
| Priority bar (3-stop) | `bg-priority` | `90deg`, accent → secondary → danger |
| Zen ambient aura | `bg-zen-aura` | radial, accent 12% → secondary 6% → transparent |

**Use `bg-linear-to-r`, not `bg-gradient-to-r`.** Tailwind v4 renamed the utility; `bg-gradient-*` survives only as a deprecated alias.

For SVG gradient stops, reference the CSS variables directly — `stopColor="var(--color-accent)"`.

### 2.5 Glow, not shadow

Elevation is communicated with colored glow. Glow radius scales with the element: `xs` for a 20px checkbox, `xl` for a 56px control. A neutral drop shadow is used **only** for popovers.

| Purpose | Utility | Value |
|---|---|---|
| Small active element | `shadow-glow-xs` | `0 0 8px` accent 50% |
| Input focus | `shadow-glow-sm` | `0 0 12px` accent 15% |
| Toggled control | `shadow-glow-md` | `0 0 16px` accent 30% |
| Button hover | `shadow-glow-lg` | `0 0 20px` accent 40% |
| Large control hover | `shadow-glow-xl` | `0 0 30px` accent 50% |
| Popover (neutral) | `shadow-popover` | `0 8px 30px` black 50% |
| SVG / filter glow | `drop-shadow-glow` | `0 0 30px` accent 15% |

To change a glow's **color or alpha** without changing its radius, add a shadow-color utility: `shadow-glow-xs shadow-warning/40` gives an 8px amber glow. This is how a size token serves both a soft hover hint and a strong active state — `hover:shadow-glow-xs hover:shadow-accent/20`.

---

## 3. Elements

### 3.1 Buttons

Five variants. Do not invent a sixth without adding it here first.

**Primary** — the single highest-intent action on a view (currently only "Add").

```jsx
className="rounded-xl bg-linear-to-r from-accent-fg to-secondary px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:shadow-glow-lg hover:brightness-110"
```

Hover brightens (`brightness-110`) and glows. It never changes color.

**Icon toggle** — square, state-driven. Off is glass; on is accent tint with glow.

```jsx
// 36px (in-card) — use h-14 w-14 rounded-2xl for the 56px zen variant
className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
  active
    ? "bg-accent-fg/20 text-accent-fg shadow-glow-md"
    : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80"
}`}
```

**Secondary** — glass pill for neutral actions ("End Session").

```jsx
className="h-14 px-6 rounded-2xl bg-white/5 text-white/40 text-sm font-medium hover:bg-white/10 hover:text-white/70 transition-all duration-300"
```

**Ghost / inline action** — tiny text buttons that reveal their color on hover. This is where semantic accent selection happens: pick the accent by *meaning*.

```jsx
className="px-2 py-1 rounded-lg text-[11px] text-white/30 hover:text-{role}-fg hover:bg-{role}-fg/10 transition-all duration-200"
```

| Action | Role |
|---|---|
| Goal, Time, and other neutral edits | `accent` |
| Priority, Focus mode | `secondary` |
| Remove, Delete | `danger` |

**Text link** — bare label, accent on hover, no background.

```jsx
className="mt-2 text-[11px] text-white/25 hover:text-accent-fg transition-colors duration-200"
```

**Checkbox** is a button, not an `<input>`: `h-5 w-5 rounded-md border`, filled `border-accent-fg bg-accent-fg shadow-glow-xs` with a `text-black` check glyph when on.

### 3.2 Inputs

```jsx
className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm outline-none placeholder:text-white/20 focus:border-accent-fg/40 focus:shadow-glow-sm backdrop-blur-sm transition-all duration-300"
```

Rules: always `outline-none` with an accent border+glow replacing the native ring. Never leave a focus state unstyled. Compact inputs and `<select>` drop to `rounded-lg px-2 py-1` with `bg-white/[0.06]`.

### 3.3 Cards

The gradient-border technique: an absolutely-positioned gradient layer, with an inset glass panel over it. The border reveals on hover (`opacity-0 group-hover:opacity-60`) and stays lit while active (`opacity-100` + `shimmer`).

```jsx
<div className="group relative rounded-2xl p-px">
  <div className="absolute inset-0 rounded-2xl bg-brand-border opacity-0 transition-opacity duration-500 group-hover:opacity-60" />
  <div className="relative rounded-2xl bg-glass px-5 py-4 backdrop-blur-xl" />
</div>
```

While running, swap the border to `bg-brand-border-active animate-[shimmer_3s_ease_infinite] opacity-100` and the interior to `bg-glass-solid`.

Cards are `rounded-2xl px-5 py-4 backdrop-blur-xl`. Completed cards drop to `opacity-50`.

### 3.4 Popovers

`rounded-xl border border-white/[0.08] bg-surface-raised p-1 shadow-popover animate-[fadeIn_150ms_ease-out]`. Items are `rounded-lg px-3 py-2 text-[12px] text-white/60 hover:bg-white/[0.06] hover:text-white`, each with a 10px accent-colored icon.

### 3.5 Badges

Small status chip. The tint is a `-fg/10` wash behind the `-fg` rung, per §2.3, so a badge never introduces a color of its own.

```jsx
className="inline-flex items-center rounded-lg px-2 py-1 text-[10px] uppercase tracking-wider bg-{role}-fg/10 text-{role}-fg"
```

| Tone | Utility | Means |
|---|---|---|
| Neutral | `bg-white/[0.06] text-white/40` | Metadata carrying no signal |
| Accent | `bg-accent-fg/10 text-accent-fg` | Active, running, currently selected |
| Secondary | `bg-secondary-fg/10 text-secondary-fg` | Priority and focus-mode markers |
| Warning | `bg-warning-fg/10 text-warning-fg` | Overdue, overtime, environment notices |
| Danger | `bg-danger-fg/10 text-danger-fg` | Blocked or failed states |

Badge text is always uppercase, so it always carries `tracking-wider` (§4).

---

## 4. Geometry, type, motion

**Radius** — scales with element size. `rounded-md` checkbox → `rounded-lg` compact/menu-item → `rounded-xl` input, button, popover → `rounded-2xl` card, large control → `rounded-full` bars and dots. Never `rounded-none`, never `rounded-3xl`.

**Type** — `font-sans` is Geist, `font-mono` is Geist Mono. Timers and numerics are **always** `font-mono`.

| Size | Use |
|---|---|
| `text-4xl font-bold tracking-tight` | Page title (gradient clipped to text) |
| `text-sm font-semibold` | Task titles, button labels |
| `text-xs` | Timers, secondary meta |
| `text-[12px]` | Menu items |
| `text-[11px]` | Action buttons, labels, footnotes |
| `text-[10px]` | Progress captions |

Uppercase labels always carry wide tracking: `uppercase tracking-[0.2em]` for ambient labels, `tracking-wider` for inline ones. Never uppercase without added tracking.

**Motion** — `duration-200` for color-only transitions, `duration-300` for the default (all properties), `duration-500` for progress bars and border reveals. Keyframes live in `globals.css`: `shimmer` (3s, active card), `fadeIn` (150–200ms, popovers/reveals), `zenPulse`, `zenMarquee`. Prefer `transition-colors` when only color changes; reach for `transition-all` only when several properties move.

**Spacing** — page `max-w-lg py-12 px-6`, `gap-6` between sections, `gap-3` between list items, `gap-2`/`gap-1` within a control cluster.

---

## 5. Code conventions

§1–§4 govern what the UI looks like. This section governs how the code that produces it is written. It applies to every `.ts`/`.tsx` file in the repo, not just `app/components/ui`.

### 5.1 TypeScript, everywhere

The project is TypeScript-only. There are no `.js` or `.jsx` source files and none may be added — a new file is `.ts`, or `.tsx` if it contains JSX. `strict` is on in `tsconfig.json`; do not weaken it per-file.

Type the boundaries and let inference do the interior:

- **Always annotate** exported function return types, props, and any object crossing a module boundary.
- **Never annotate** what inference already gets right — `const secs = 0`, not `const secs: number = 0`.
- `any` is a bug. Where a type is genuinely unknown, write `unknown` and narrow. Where it's a DOM or React type, import it — `ComponentPropsWithoutRef<"button">`, `ReactNode`.
- Prefer union literals over `string` for closed sets: `type ButtonVariant = "primary" | "secondary" | "ghost" | "link"`. A `Record<Tone, string>` lookup then fails to compile when a tone is added and a case is missed — that's the point.

### 5.2 Arrow functions

Every function is an arrow function assigned to a `const`. No `function` keyword — not for helpers, not for components, not for default exports.

```tsx
// yes
export const buttonClass = (
  variant: ButtonVariant = "primary",
  tone: Tone = "accent",
): string => { ... };

export const Button = ({ variant = "primary", className, ...rest }: ButtonProps) => ( ... );

// no
export function buttonClass(variant, tone) { ... }
```

Default exports bind first, then export, so the component keeps a real name in stack traces and React DevTools:

```tsx
const Page = () => ( ... );
export default Page;
```

Expression bodies for one-liners, block bodies the moment there's a statement. Don't wrap a returned JSX block in `{ return ( ... ) }` when `( ... )` will do.

### 5.3 Interfaces first

**The first section of every module, right after imports, is its types.** Props, unions, and any shape the module exports are declared together at the top so a reader learns the module's vocabulary before its behavior. Do not declare an interface immediately above the component that consumes it.

Module order:

1. `import`s (`import type` for type-only imports)
2. **Types and interfaces** — every `type` / `interface` in the file
3. Module constants — class strings, lookup tables
4. Functions and components

```tsx
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "./cx";

/* ---------------------------------------------------------------- types */

/** Governed by specs/ui.md §3.1. */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "link";
export type Tone = "accent" | "secondary" | "danger";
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
const PRIMARY = "...";
```

Props interfaces are named `<Component>Props` and extend the underlying element's props (`ComponentPropsWithoutRef<"button">`) so `className`, `onClick`, and `aria-*` pass through without being re-declared. Use `interface` for object shapes, `type` for unions and aliases.

### 5.4 `null` over `undefined`

`null` is the value we write when something is deliberately absent. `undefined` is what the language hands us when something was never set — it is never authored.

- A field that can be empty is typed `T | null` and initialized to `null`: `goal_duration: number | null`, `last_started_at: number | null`.
- Never write `= undefined`, `: T | undefined`, or `return undefined`. If you are reaching for it, the value is deliberately absent and belongs as `null`.
- Optional props (`variant?: ButtonVariant`) are the one place `undefined` legitimately appears — it arrives naturally from an omitted prop and is consumed immediately by a default in the destructure. It never travels further than that line.
- Clear state back to `null`, not `undefined`: `setDueInput(null)`.
- Compare with `==`/`!=` against `null` when you mean "either" (`if (input == null) return;`) and `===` everywhere else. This is the sole sanctioned use of loose equality.

### 5.5 `const` only — no `let`

Bindings do not change. There is no `let` in this codebase and no `var`. A value that looked like it needed reassignment is a value that wasn't finished being computed.

Reach for these, in order:

**A ternary or expression**, when the branch is simple:

```ts
// no
let add = false;
let value = trimmed;
if (trimmed.startsWith("+")) {
  add = true;
  value = trimmed.slice(1).trim();
}

// yes
const add = trimmed.startsWith("+");
const value = add ? trimmed.slice(1).trim() : trimmed;
```

**An expression-bodied arrow**, when a helper only accumulated in order to return:

```ts
// no
const getDisplayedActualSeconds = (task: Task): number => {
  let secs = task.actual_duration;
  if (task.is_running && task.last_started_at) {
    secs += Math.floor((Date.now() - task.last_started_at) / 1000);
  }
  return secs;
};

// yes
const getDisplayedActualSeconds = (task: Task): number =>
  task.is_running && task.last_started_at
    ? task.actual_duration +
      Math.floor((Date.now() - task.last_started_at) / 1000)
    : task.actual_duration;
```

**An IIFE**, when the computation genuinely needs several statements or branches. It keeps the result `const` and scopes the intermediate work so it can't leak:

```ts
const tone: Tone = (() => {
  if (task.done) return "secondary";
  if (isOverdue) return "danger";
  return "accent";
})();
```

**`map` / `filter` / `reduce`**, never a loop with a mutable accumulator. Building an array with `push` into a `let`-free `const` array is still mutation dressed up — express it as a transform.

Object and array updates are the same rule at one level down: spread into a new value (`{ ...task, is_running: false }`), never mutate in place. This is already how state is written; it's the same instinct.

---

## 6. How to code UI here

0. **Reach for the component first.** `app/components/ui` implements every element in §3 — `Button`, `IconToggle`, `Checkbox`, `Input`, `Select`, `PopoverMenu`, `Card`, `Badge`, `ProgressBar`, `PriorityMeter`, `RunningIndicator`, `Text` and the type-scale set. Compose those instead of pasting class strings. Each also exports a `*Class()` function when you need the raw string. Browse them at `/admin/library` (dev only).
1. **Tokens over literals.** Write `bg-accent`, never `bg-cyan-500` and never `#06b6d4`. A rebrand should be one line in `@theme`. The raw hex values in this document are documentation of the palette, not a license to paste them into a component.
2. **No inline `style` for color.** All six gradients have utilities (§2.4). Inline `style` is reserved for **computed** values only — e.g. `width: ${percent}%` on a progress bar, or a pixel size derived from a constant.
3. **Opacity notation:** prefer `white/[0.06]` over `white/5` when you need an exact value, and be consistent within a file. Write `[0.08]`, not `[.08]`. Never `rgba(255,255,255,0.06)` where `bg-white/[0.06]` works.
4. **Accent by meaning**, per §3.1. `accent` for interaction and progress, `secondary` for priority/focus, `warning` for overdue, `danger` for destructive.
5. **Every interactive element needs a hover *and* a focus state.** `outline-none` without a replacement focus style is a bug.
6. **Glow for emphasis, opacity for de-emphasis.** Do not use neutral drop shadows outside popovers, and do not dim by swapping to a darker gray — lower the white alpha.
7. **No new colors.** If a state needs a color outside the four accents, it is a signal the state should reuse an existing accent — or that this spec needs amending first.

---

## 7. Token block

Implemented in `app/globals.css`. This is the authority — every token below generates real utilities, verified against the compiled CSS.

```css
/* Literal values, so no `inline`: each token is emitted as a CSS variable
   AND generates utilities. The var() form is what SVG stops reference. */
@theme {
  --color-surface-raised: #141414;

  --color-accent: #06b6d4;        /* cyan-500   — fills, gradients */
  --color-accent-fg: #22d3ee;     /* cyan-400   — text, icons      */
  --color-secondary: #8b5cf6;     /* violet-500 */
  --color-secondary-fg: #a78bfa;  /* violet-400 */
  --color-warning: #f59e0b;       /* amber-500  */
  --color-warning-fg: #fbbf24;    /* amber-400  */
  --color-danger: #ef4444;        /* red-500    */
  --color-danger-fg: #f87171;     /* red-400    */

  --shadow-glow-xs: 0 0 8px  rgb(6 182 212 / 0.5);
  --shadow-glow-sm: 0 0 12px rgb(6 182 212 / 0.15);
  --shadow-glow-md: 0 0 16px rgb(6 182 212 / 0.3);
  --shadow-glow-lg: 0 0 20px rgb(6 182 212 / 0.4);
  --shadow-glow-xl: 0 0 30px rgb(6 182 212 / 0.5);
  --shadow-popover: 0 8px 30px rgb(0 0 0 / 0.5);

  --drop-shadow-glow: 0 0 30px rgb(6 182 212 / 0.15);
}
```

Plus six `@utility` gradients — `bg-glass`, `bg-glass-solid`, `bg-brand-border`, `bg-brand-border-active`, `bg-priority`, `bg-zen-aura` — defined below the `@theme` block in the same file.

Generated utilities follow Tailwind's normal namespaces, and opacity modifiers work on all of them:

| Token | Utilities |
|---|---|
| `--color-*` | `bg-accent` `text-accent-fg` `border-danger-fg` `from-accent-fg` `to-secondary` `shadow-warning/40` … |
| `--shadow-glow-*` | `shadow-glow-xs` … `shadow-glow-xl` |
| `--shadow-popover` | `shadow-popover` |
| `--drop-shadow-glow` | `drop-shadow-glow` |

---

## 8. Audit findings — drift to fix

The v1 audit found the following. All are now resolved; the table is kept as a record of what the standard corrected.

| Status | Issue | Resolution |
|---|---|---|
| ✅ | Deprecated gradient utility (4 sites) | `bg-gradient-to-r` → `bg-linear-to-r` |
| ✅ | Off-palette gray `text-zinc-500` | → `text-white/40` |
| ✅ | Body font overrode Geist with Arial | `globals.css` now uses `var(--font-sans)` |
| ✅ | Inconsistent alpha notation (13 sites) | standardized on `white/[0.0x]` |
| ✅ | Hardcoded brand hex in inline gradients (6 sites) | → `bg-glass` `bg-glass-solid` `bg-brand-border{,-active}` `bg-priority` `bg-zen-aura` |
| ✅ | Arbitrary glow shadows (11 sites) | → `shadow-glow-*` / `shadow-popover` / `drop-shadow-glow` |
| ✅ | Raw `cyan`/`violet`/`amber`/`red` utilities (33 sites) | → semantic `accent` / `secondary` / `warning` / `danger` tokens |
| ✅ | SVG gradient stops hardcoded | → `stopColor="var(--color-accent)"` etc. |
| ☐ | Text ramp has 11 opacity steps | collapse to the six in §2.2 — **still open**, cosmetic only |
| ☐ | `--color-foreground` (`#ededed`) vs `text-white` | pick one — **still open** |

The §5 conventions were written after the code. The conformance pass is complete — every `.ts`/`.tsx` file under `app/` now follows them.

| Status | Issue | Resolution |
|---|---|---|
| ✅ | Project is TypeScript-only | no `.js`/`.jsx` sources; `allowJs` now `false`, so one cannot be added silently |
| ✅ | ~30 `function` declarations across `app/` | → `const` arrow functions; default exports bind then export (§5.2) |
| ✅ | Interfaces interleaved with components (7 `ui/` modules) | hoisted into a leading types block, then constants, then components (§5.3) |
| ✅ | 3 `let` bindings in `app/page.tsx` | → ternary and expression-bodied arrow (§5.5) |
| ✅ | `parseDurationToSeconds` reassigned its parameter | → a `const` local (§5.5) |
| ✅ | `filterRegistry` / `byCategory` built results by `push` into a loop | → `flatMap` / `Map` from a transform (§5.5) |
| ✅ | `computedTasks.sort()` sorted in place | → `[...computedTasks].sort()` (§5.5) |
| ✅ | `todayEnd` was a `const` mutated by `setHours` | → an `endOfToday()` helper returning a finished value (§5.5) |
| ✅ | `Task` fields typed `T?: number \| null` (i.e. `\| undefined`) | → `T \| null`, required (§5.4) |
| ✅ | `Variant.className?: string` in the library registry | → `string \| null` (§5.4); all 31 variants already supplied it |
| ✅ | `TaskCard.tsx` re-declared `Task` locally | imports the one in `app/lib/db.ts` |
| ✅ | Inline prop types (`icons.tsx`, library browser, registry) | → named `*Props` interfaces in the types block (§5.3) |

The one sanctioned `undefined` in the codebase is `cx()`'s parameter type — it receives what an omitted optional `className` prop hands it, and the file says so.

Two pre-existing lint errors in `app/zen/page.tsx` are **out of scope** for §5 and remain open: `useRef(Date.now())` (`react-hooks/purity`) and a synchronous `setIsRunning` inside an effect (`react-hooks/set-state-in-effect`). Both are React correctness issues, not style, and predate this pass.
