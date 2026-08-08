# Voodo UI Standards

The single source of truth for colors, elements, and styling conventions. Read this before writing any UI code.

Stack: **Tailwind CSS v4.3.3** (already installed — `@import "tailwindcss"` in `app/globals.css`, `@tailwindcss/postcss` in `postcss.config.mjs`). No `tailwind.config.js` — v4 is CSS-first, tokens live in the `@theme` block in `globals.css`.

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
| Glass fill (subtle) | `white @ 4%` | `bg-white/[0.04]` |
| Glass fill (default) | `white @ 6%` | `bg-white/[0.06]` |
| Glass fill (hover) | `white @ 10%` | `bg-white/10` |
| Border (default) | `white @ 8%` | `border-white/[0.08]` |
| Border (emphasis) | `white @ 20%` | `border-white/20` |

Glass panels use a **135° gradient from 6% → 2% white**, not a flat fill. That top-left-lit falloff is the house look:

```css
background: linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%);
```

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

Four semantic accents. Each has a `400` (foreground/text) and `500` (fill/gradient) rung.

| Role | Color | 400 | 500 | Means |
|---|---|---|---|---|
| **Primary** | Cyan | `#22d3ee` | `#06b6d4` | Interactive, focus, running/active, progress |
| **Secondary** | Violet | `#a78bfa` | `#8b5cf6` | Priority, focus mode, gradient terminus |
| **Warning** | Amber | `#fbbf24` | `#f59e0b` | Overdue, overtime |
| **Danger** | Red | `#f87171` | `#ef4444` | Destructive actions, overdue terminus |

> **Cyan is the primary accent, not violet.** Violet only ever appears as the *end* of a gradient or as the Focus-mode/Priority marker. Do not lead with violet on a solitary element.

Accent tints, for backgrounds and borders on accented elements:

- `bg-{accent}-400/10` — hover wash on ghost buttons
- `bg-{accent}-400/20` — active/toggled-on fill
- `border-{accent}-400/40` — focused input border
- `border-{accent}-400/60` — hover border

### 2.4 The signature gradient

One gradient defines the brand. Always left-to-right, always cyan-400 → violet-500:

```jsx
bg-linear-to-r from-cyan-400 to-violet-500
```

Variants, and only these:

| Context | Gradient |
|---|---|
| Brand / primary button / progress | `135deg` or `to-r`, `#06b6d4 → #8b5cf6` |
| Overdue progress | `to-r`, `from-amber-500 to-red-500` |
| Priority bar (3-stop) | `90deg, #06b6d4, #8b5cf6, #ef4444` |
| Active card border (animated) | `135deg, #06b6d4, #8b5cf6, #06b6d4` + `shimmer` |

**Use `bg-linear-to-r`, not `bg-gradient-to-r`.** Tailwind v4 renamed the utility; `bg-gradient-*` survives only as a deprecated alias. The existing four usages in `page.tsx` and `TaskCard.tsx` still use the old name and should be migrated.

### 2.5 Glow, not shadow

Elevation is communicated with colored glow. Box-shadows are cyan at graduated alpha; a neutral drop shadow is used **only** for popovers.

| Purpose | Shadow |
|---|---|
| Input focus | `shadow-[0_0_12px_rgba(6,182,212,0.15)]` |
| Small active element | `shadow-[0_0_8px_rgba(6,182,212,0.5)]` |
| Toggled control | `shadow-[0_0_16px_rgba(6,182,212,0.3)]` |
| Button hover | `shadow-[0_0_20px_rgba(6,182,212,0.4)]` |
| Large control hover | `shadow-[0_0_30px_rgba(6,182,212,0.5)]` |
| Popover (neutral) | `shadow-[0_8px_30px_rgba(0,0,0,0.5)]` |

Glow radius scales with the element: `8px` for a checkbox, `30px` for a 56px control.

---

## 3. Elements

### 3.1 Buttons

Five variants. Do not invent a sixth without adding it here first.

**Primary** — the single highest-intent action on a view (currently only "Add").

```jsx
className="rounded-xl bg-linear-to-r from-cyan-400 to-violet-500 px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:brightness-110"
```

Hover brightens (`brightness-110`) and glows. It never changes color.

**Icon toggle** — square, state-driven. Off is glass; on is cyan tint with glow.

```jsx
// 36px (in-card) — use h-14 w-14 rounded-2xl for the 56px zen variant
className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all duration-300 ${
  active
    ? "bg-cyan-400/20 text-cyan-400 shadow-[0_0_16px_rgba(6,182,212,0.3)]"
    : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80"
}`}
```

**Secondary** — glass pill for neutral actions ("End Session").

```jsx
className="h-14 px-6 rounded-2xl bg-white/5 text-white/40 text-sm font-medium hover:bg-white/10 hover:text-white/70 transition-all duration-300"
```

**Ghost / inline action** — tiny text buttons that reveal their color on hover. This is where semantic accent selection happens: pick the accent by *meaning*.

```jsx
className="px-2 py-1 rounded-lg text-[11px] text-white/30 hover:text-{accent}-400 hover:bg-{accent}-400/10 transition-all duration-200"
```

| Action | Accent |
|---|---|
| Goal, Time, and other neutral edits | `cyan` |
| Priority, Focus mode | `violet` |
| Remove, Delete | `red` |

**Text link** — bare label, cyan on hover, no background.

```jsx
className="mt-2 text-[11px] text-white/25 hover:text-cyan-400 transition-colors duration-200"
```

**Checkbox** is a button, not an `<input>`: `h-5 w-5 rounded-md border`, filled `bg-cyan-400` with a `text-black` check glyph when on.

### 3.2 Inputs

```jsx
className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm outline-none placeholder:text-white/20 focus:border-cyan-400/40 focus:shadow-[0_0_12px_rgba(6,182,212,0.15)] backdrop-blur-sm transition-all duration-300"
```

Rules: always `outline-none` with a cyan border+glow replacing the native ring. Never leave a focus state unstyled. Compact inputs and `<select>` drop to `rounded-lg px-2 py-1` with `bg-white/[0.06]`.

### 3.3 Cards

The gradient-border technique: an absolutely-positioned gradient layer, with an inset glass panel over it. The border reveals on hover (`opacity-0 group-hover:opacity-60`) and stays lit while active (`opacity-100` + `shimmer`).

```jsx
<div className="group relative">
  <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-60 transition-opacity duration-500"
       style={{ background: "linear-gradient(135deg, #06b6d4, #8b5cf6)" }} />
  <div className="relative rounded-2xl px-5 py-4 backdrop-blur-xl"
       style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)" }} />
</div>
```

Cards are `rounded-2xl px-5 py-4 backdrop-blur-xl`. Completed cards drop to `opacity-50`.

### 3.4 Popovers

`rounded-xl border border-white/[0.08] bg-surface-raised p-1` + neutral drop shadow + `animate-[fadeIn_150ms_ease-out]`. Items are `rounded-lg px-3 py-2 text-[12px] text-white/60 hover:bg-white/[0.06] hover:text-white`, each with a 10px accent-colored icon.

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

## 5. How to code UI here

1. **Tokens over literals.** Use the `@theme` tokens and Tailwind utilities. The raw hex values in this document are documentation of the palette, not a license to paste `#06b6d4` into a component.
2. **Inline `style` is for gradients only.** Multi-stop gradients, animated gradient positions, and gradient-border layers may use `style`. Everything else — color, spacing, radius, shadow — is a utility class.
3. **Opacity notation:** prefer `white/[0.06]` over `white/5` when you need an exact value, and be consistent within a file. Do not write `rgba(255,255,255,0.06)` where `bg-white/[0.06]` works.
4. **Accent by meaning**, per §3.1. Cyan for interaction and progress, violet for priority/focus, amber for overdue, red for destructive.
5. **Every interactive element needs a hover *and* a focus state.** `outline-none` without a replacement focus style is a bug.
6. **Glow for emphasis, opacity for de-emphasis.** Do not use neutral drop shadows outside popovers, and do not dim by swapping to a darker gray — lower the white alpha.
7. **No new colors.** If a state needs a color outside the four accents, it is a signal the state should reuse an existing accent — or that this spec needs amending first.

---

## 6. Token block

Add to `app/globals.css` to make the palette addressable as utilities (`bg-accent`, `text-accent-fg`, `bg-surface-raised`, …):

```css
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);

  --color-surface-raised: #141414;

  --color-accent: #06b6d4;        /* cyan-500  — fills, gradients */
  --color-accent-fg: #22d3ee;     /* cyan-400  — text, icons      */
  --color-secondary: #8b5cf6;     /* violet-500 */
  --color-secondary-fg: #a78bfa;  /* violet-400 */
  --color-warning: #f59e0b;       /* amber-500  */
  --color-warning-fg: #fbbf24;    /* amber-400  */
  --color-danger: #ef4444;        /* red-500    */
  --color-danger-fg: #f87171;     /* red-400    */
}
```

---

## 7. Audit findings — drift to fix

Found in the current codebase; fix opportunistically when touching these files.

| Issue | Where | Fix |
|---|---|---|
| Deprecated gradient utility | `page.tsx:250,268`, `TaskCard.tsx:221,222` | `bg-gradient-to-r` → `bg-linear-to-r` |
| Off-palette gray | `page.tsx:295` `text-zinc-500` | → `text-white/40` |
| Body font overrides Geist | `globals.css:18` `font-family: Arial, Helvetica, sans-serif` | → `var(--font-geist-sans)`; the layout loads Geist but body reverts to Arial |
| Inconsistent alpha notation | `bg-white/5` vs `bg-white/[.06]` vs `rgba(255,255,255,0.06)` | Standardize on `white/[0.0x]` |
| Text ramp has 11 steps | across all files | Collapse to the six in §2.2 |
| Unused `--color-foreground` | `globals.css` | `#ededed` is defined but components use `text-white`; pick one |
| `.08`-style decimals | throughout | Write `[0.08]`, not `[.08]` |
