# Component Library Specification

> **Version:** 1.0.0
> **Last Updated:** 2026-08-08

---

## 1. Metadata & Change Log

*Treat this as the contract version history. Every breaking spec change bumps the minor/major version.*

| Version | Date | Author | Description of Changes | Linked Commit / PR |
| :--- | :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-08-08 | @clarence | Initial specification: searchable component gallery at `/admin/library`. | _uncommitted_ |

---

## 2. Executive Goal & Boundaries

### 2.1 Intent / Objective

Give developers one page that renders every UI element Voodo has, alongside the exact class string to reproduce it. `specs/ui.md` describes the standards in prose; this is the executable counterpart — if a component is not in the library, it does not exist as a sanctioned pattern. A search bar makes the catalogue navigable by the words a developer actually types (`buttons`, `texts`, `input fields`, `dropdown`).

### 2.2 In-Scope

- [x] A real component kit at `app/components/ui` — the elements of `ui.md` §3 as typed React components
- [x] Route at `/admin/library` rendering all catalogued components, grouped by category
- [x] Live previews that render the **actual components**, not re-pasted markup
- [x] A JSX usage snippet per variant, plus the class string it renders, both with copy-to-clipboard
- [x] Search bar filtering at **variant** granularity, matching name, category, keywords, description, and class string
- [x] Plural-tolerant matching, so `buttons` finds `Button` and `input fields` finds `Input field`
- [x] Result count and an empty state
- [x] A typed registry (§3.1) as the single source of truth for library contents
- [x] Per-entry cross-reference back to the governing `ui.md` section
- [x] **Development-only access** — the route 404s in a production build (§4.1)

### 2.3 Explicit Out-of-Scope (Non-Goals)

*Critical: AI agents will aggressively add logical-seeming features unless forbidden here.*

- **NOT** authentication, an admin role check, or a login redirect. The gate is the **environment**, not the user (§4.1). Do **not** add auth, a session lookup, or a `proxy.ts` for this route — and specifically do not redirect to `/login`.
- **NOT** an env var toggle, feature flag, or config switch for enabling it in production. `NODE_ENV` is the only input.
- **NOT** migrating the existing app to the kit. `app/page.tsx`, `app/zen/page.tsx`, and `TaskCard.tsx` keep their inline classes for now; adopting `app/components/ui` there is a separate, tracked piece of work (§7).
- **NOT** URL-synced search state (`?q=`). Search is local component state; no `searchParams`, no shareable filter links.
- **NOT** a props playground, controls panel, or knobs for live-editing variants.
- **NOT** fuzzy or typo-tolerant search. Substring + plural-stripping only; no Levenshtein, no ranking, no search library.
- **NOT** a theme toggle or light-mode preview. Voodo is dark-only per `ui.md` §1.
- **NOT** visual regression testing, snapshot testing, or screenshot capture.
- **NOT** a design-token viewer beyond what the Text and Feedback categories already show.
- **NOT** installing Storybook or any component-explorer dependency. Zero new packages.

---

## 3. Strict Machine-Readable Contracts

### 3.1 Data Structures & Schemas

*Explicit Zod, JSON Schema, or TypeScript interfaces. Do not use plain prose for types.*

```typescript
// app/admin/library/registry.tsx

export type ComponentCategory =
  | "Buttons"
  | "Text"
  | "Inputs"
  | "Dropdowns"
  | "Cards"
  | "Badges"
  | "Feedback";

/** Fixed display order for category sections. */
export const CATEGORY_ORDER: readonly ComponentCategory[];

export interface Variant {
  /** kebab-case; unique within the parent entry. */
  id: string;
  /** Human label, singular. e.g. "Primary" */
  name: string;
  /** One sentence: what it is for, and when to reach for it. */
  description: string;
  /** JSX usage snippet — the primary thing a developer copies. */
  usage: string;
  /**
   * The class string the component renders, shown for reference. Must come
   * from the component's own `*Class()` export, never be retyped. `null`
   * when the component has no single canonical string — absence is written,
   * not omitted, per `ui.md` §5.4.
   */
  className: string | null;
  /** Live preview. Renders the real component from app/components/ui. */
  preview: React.ReactNode;
}

export interface Entry {
  /** kebab-case; unique across the registry. */
  id: string;
  /** Human label, singular. e.g. "Button" */
  name: string;
  category: ComponentCategory;
  /** Import path, relative to the app root. */
  importPath: string;
  /** Governing section of the standards doc, e.g. "ui.md §3.1". */
  specRef: string;
  /**
   * Search synonyms a developer might type. Include plurals and
   * alternate names ("select", "menu", "textbox").
   */
  keywords: string[];
  variants: Variant[];
}

export const REGISTRY: readonly Entry[];
```

### 3.1.1 Component Kit Convention

Every module in `app/components/ui` exports **both** the component and a function returning the exact class string it renders:

```typescript
export function buttonClass(variant?: ButtonVariant, tone?: Tone): string;
export function Button(props: ButtonProps): React.JSX.Element;
```

The component calls its own `*Class()` internally, and the registry calls the same function for `Variant.className`. Documented strings therefore cannot drift from rendered output — invariant §3.2.4 is structural, not a matter of discipline.

Conventions:

- Props extend `ComponentPropsWithoutRef<"element">` so every native attribute passes through.
- A caller-supplied `className` is appended via `cx()`, never replaced.
- Semantic color is chosen with a `tone` prop (`accent` | `secondary` | `danger`, plus `warning` and `neutral` on `Badge`) — never by passing raw classes.
- Size is chosen with a `size` prop where more than one exists (`IconToggle`: `sm` 36px, `lg` 56px), and glow scales with it per `ui.md` §4.4.
- No component holds state or hooks; they stay usable from both Server and Client Components and carry no `"use client"` of their own.
- Zero new dependencies — `cx()` is six lines in `app/components/ui/cx.ts`.

### 3.2 Registry Invariants

1. `Entry.id` is unique across `REGISTRY`; `Variant.id` is unique within its entry.
2. Every `Entry.category` appears in `CATEGORY_ORDER`.
3. Every entry has at least one variant.
4. `Variant.className`, when non-null, is obtained by calling the component's own `*Class()` export (§3.1.1) — never retyped as a literal. This makes it byte-identical to what renders by construction.
5. Every `Entry.specRef` points to a section that exists in `specs/ui.md`.
6. Previews use only tokens from `ui.md` §7. A raw hex or an off-palette utility in the registry is a spec violation.

### 3.3 Search Contract

```typescript
/** Normalize a query or haystack: lowercase, trim, collapse whitespace. */
function normalize(input: string): string;

/**
 * Reduce a token to its singular form for matching purposes.
 * Strips a single trailing "s" when the token is longer than 3 chars.
 * "buttons" -> "button", "fields" -> "field", "texts" -> "text"
 */
function singularize(token: string): string;

/**
 * True when every whitespace-separated token in `query` is found in the
 * variant's haystack. Tokens are ANDed. A token matches if the haystack
 * contains either the token or its singularized form.
 */
function matchesQuery(query: string, entry: Entry, variant: Variant): boolean;
```

**Haystack composition** — per variant, the concatenation of:

`entry.name` + `entry.category` + `entry.keywords` + `variant.name` + `variant.description` + `variant.className`

Including `className` is deliberate: searching `rounded-2xl` or `shadow-glow` must surface every variant using it.

**Filtering semantics**

| Query state | Result |
| :--- | :--- |
| Empty / whitespace only | All entries, all variants |
| Matches an entry broadly (name, category, keyword) | That entry with **all** its variants |
| Matches only some variants | That entry with **only** the matching variants |
| No match | Entry omitted entirely |
| No match anywhere | Empty state, with the query echoed back |

A category section renders only when at least one of its entries survives filtering.

---

## 4. Route & File Layout

```
app/components/ui/            The kit — imported by the library AND by the app
  index.ts                    barrel; the only import path callers should use
  cx.ts                       class joiner
  icons.tsx                   PlayIcon, PauseIcon, CheckIcon, ClockIcon
  Button.tsx                  Button, IconToggle
  Badge.tsx                   Badge
  Checkbox.tsx                Checkbox
  Field.tsx                   Input, Select
  Popover.tsx                 PopoverMenu, PopoverMenuItem
  Card.tsx                    Card
  Feedback.tsx                ProgressBar, PriorityMeter, RunningIndicator
  Text.tsx                    Text, PageTitle, ItemTitle, Timer, AmbientLabel, Caption

app/admin/library/
  page.tsx                    Server Component — environment gate, metadata
  library-browser.tsx         "use client" — search state, filtering, rendering
  registry.tsx                REGISTRY, types, CATEGORY_ORDER — no interactivity
```

- Static route; no dynamic segments, so no async `params`/`searchParams` (Next.js 16 removed synchronous access to those — irrelevant here, but do not reintroduce them).
- `page.tsx` **must stay a Server Component** so the gate is evaluated before any client bundle is reached, and so `metadata` can be exported. `library-browser.tsx` is the client boundary; `registry.tsx` is imported by it and needs no directive of its own.
- No `layout.tsx` under `app/admin/` — the root layout suffices.

### 4.1 Environment Gate

```typescript
// app/admin/library/page.tsx
if (process.env.NODE_ENV === "production") {
  notFound();
}
```

- `notFound()` from `next/navigation` throws `NEXT_HTTP_ERROR_FALLBACK;404`, terminating the segment and injecting `<meta name="robots" content="noindex" />`.
- Because the route is statically prerendered, the branch resolves at **build time**: a production build emits a 404 for `/admin/library` rather than the gallery. There is no runtime cost and no way to flip it without rebuilding.
- `metadata.robots` additionally sets `index: false, follow: false` so the page is never indexed even when served in dev.
- The gate returns **404, not 403 or a redirect** — in production the route should be indistinguishable from one that does not exist.

---

## 5. Acceptance Criteria

1. `/admin/library` renders every entry in `REGISTRY`, grouped under its category heading in `CATEGORY_ORDER` order.
2. Each variant shows: name, description, live preview, and — when `className` is non-null — the class string with a copy button.
3. Typing `buttons` shows the Button entry. So do `button`, `Buttons`, and `BUTTON`.
4. Typing `input fields` shows the Input entry (plural tolerance on the second token).
5. Typing `dropdown` shows both the Select and the Popover menu entries.
6. Typing `texts` shows the Text ramp and Type scale entries.
7. Typing `shadow-glow` shows every variant whose class string contains it.
8. A query with no matches shows an empty state quoting the query, and no category headings.
9. The result count reflects surviving **variants**, not entries.
10. Clearing the search restores the full catalogue.
11. Copying puts the exact `className` on the clipboard and gives visible confirmation.
12. The page itself obeys `ui.md` — it is the library's first customer, so any violation on this page is self-refuting.
13. In `next dev`, `/admin/library` renders normally.
14. In a production build, `/admin/library` returns 404 and neither the gallery markup nor its metadata appears anywhere in the output.
15. The build log shows the route as prerendered; no build error is produced by the gate.
16. Typing `badge` shows the Badge entry with all five tones.
17. Every preview is the real component — deleting a component from `app/components/ui` must break the build, not merely change the page.
18. The library page itself is built from the kit (`Button`, `Input`, `Badge`, `PageTitle`, `Text`, `AmbientLabel`), so it exercises what it documents.

---

## 7. Follow-up Work

Tracked, deliberately not in this iteration:

| Item | Note |
| :--- | :--- |
| Migrate the app to the kit | `page.tsx`, `zen/page.tsx`, `TaskCard.tsx` still carry inline class strings. Mechanical, but touches the whole surface — do it as its own change so the diff is reviewable. |
| Focus states on `Button` | `ui.md` §5.5 requires a focus state on every interactive element, but the §3.1 patterns it also mandates specify hover only. The kit follows §3.1 verbatim rather than silently diverging. Resolving that contradiction is a `ui.md` decision, not a kit decision. |
| `Card` as `<li>` | `TaskCard` renders an `<li>`; `Card` renders a `<div>`. Needs an `as` prop or a `CardListItem` before `TaskCard` can adopt it. |

---

## 6. Constraints

- **Zero new dependencies.** Search, filtering, and copy use the standard library and Web APIs (`navigator.clipboard`).
- Client-side only; no data fetching, no persistence, no `db.ts` involvement.
- `npm run build` must pass and the route must prerender as static (`○`).
- No new lint errors attributable to these files.
