"use client";

import { useMemo, useState } from "react";
import {
  AmbientLabel,
  Badge,
  Button,
  Input,
  PageTitle,
  Text,
} from "../../components/ui";
import {
  CATEGORY_ORDER,
  REGISTRY,
  type ComponentCategory,
  type Entry,
  type Variant,
} from "./registry";

/* ----------------------------------------------------------------- search */

/** Lowercase, trim, collapse whitespace. Spec §3.3. */
function normalize(input: string): string {
  return input.toLowerCase().trim().replace(/\s+/g, " ");
}

/** Strip a single trailing "s" on tokens longer than 3 chars. Spec §3.3. */
function singularize(token: string): string {
  return token.length > 3 && token.endsWith("s") ? token.slice(0, -1) : token;
}

function hasToken(haystack: string, token: string): boolean {
  return haystack.includes(token) || haystack.includes(singularize(token));
}

function entryHaystack(entry: Entry): string {
  return normalize([entry.name, entry.category, ...entry.keywords].join(" "));
}

function variantHaystack(entry: Entry, variant: Variant): string {
  return normalize(
    [
      entry.name,
      entry.category,
      ...entry.keywords,
      variant.name,
      variant.description,
      variant.usage,
      variant.className ?? "",
    ].join(" "),
  );
}

/**
 * Filter the registry. An entry matched broadly keeps all its variants;
 * otherwise only the matching variants survive. Spec §3.3.
 */
function filterRegistry(query: string): Entry[] {
  const tokens = normalize(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return [...REGISTRY];

  const out: Entry[] = [];
  for (const entry of REGISTRY) {
    const entryHay = entryHaystack(entry);
    if (tokens.every((t) => hasToken(entryHay, t))) {
      out.push(entry);
      continue;
    }
    const variants = entry.variants.filter((v) =>
      tokens.every((t) => hasToken(variantHaystack(entry, v), t)),
    );
    if (variants.length > 0) out.push({ ...entry, variants });
  }
  return out;
}

/* --------------------------------------------------------------------- ui */

function CodeBlock({
  value,
  label,
  muted = false,
}: {
  value: string;
  label: string;
  muted?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable (insecure context / denied permission) — the
      // string stays selectable, so this is a non-event.
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wider text-white/20">
        {label}
      </span>
      <div className="flex items-start gap-2">
        <code
          className={`min-w-0 flex-1 overflow-x-auto rounded-lg bg-white/[0.06] px-3 py-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words ${
            muted ? "text-white/30" : "text-white/60"
          }`}
        >
          {value}
        </code>
        <Button variant="ghost" onClick={copy} className="flex-shrink-0">
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}

function VariantRow({ variant }: { variant: Variant }) {
  return (
    <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-5 first:border-t-0 first:pt-0">
      <div>
        <p className="text-sm font-semibold tracking-wide text-white">
          {variant.name}
        </p>
        <Text tone="quaternary" className="mt-1 text-[11px]">
          {variant.description}
        </Text>
      </div>

      {/* Preview well */}
      <div className="flex min-h-[72px] flex-wrap items-center gap-4 rounded-xl border border-white/[0.08] bg-white/[0.04] px-5 py-4">
        {variant.preview}
      </div>

      <CodeBlock label="Usage" value={variant.usage} />
      {variant.className ? (
        <CodeBlock label="Renders as" value={variant.className} muted />
      ) : null}
    </div>
  );
}

function EntryCard({ entry }: { entry: Entry }) {
  return (
    <div className="group relative rounded-2xl p-px">
      <div className="absolute inset-0 rounded-2xl bg-brand-border opacity-0 transition-opacity duration-500 group-hover:opacity-60" />
      <div className="relative rounded-2xl bg-glass px-5 py-4 backdrop-blur-xl">
        <div className="mb-1 flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold tracking-wide text-white">
            {entry.name}
          </h3>
          <span className="font-mono text-[11px] tracking-wider text-white/20">
            {entry.specRef}
          </span>
        </div>
        <code className="mb-5 block font-mono text-[11px] text-white/25">
          import from {entry.importPath}
        </code>
        <div className="flex flex-col gap-5">
          {entry.variants.map((v) => (
            <VariantRow key={v.id} variant={v} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LibraryBrowser() {
  const [query, setQuery] = useState("");

  const results = useMemo(() => filterRegistry(query), [query]);

  const variantCount = useMemo(
    () => results.reduce((n, e) => n + e.variants.length, 0),
    [results],
  );

  const byCategory = useMemo(() => {
    const map = new Map<ComponentCategory, Entry[]>();
    for (const entry of results) {
      const list = map.get(entry.category);
      if (list) list.push(entry);
      else map.set(entry.category, [entry]);
    }
    return map;
  }, [results]);

  return (
    <div className="flex flex-1 flex-col items-center font-sans">
      <main className="flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3">
            <PageTitle>LIBRARY</PageTitle>
            <Badge tone="warning">Dev only</Badge>
          </div>
          <AmbientLabel>Components</AmbientLabel>
          <Text tone="tertiary" className="mt-3 max-w-xl text-[12px]">
            Every sanctioned UI pattern, rendered from the real components in{" "}
            <span className="font-mono text-white/60">app/components/ui</span>.
            Standards live in{" "}
            <span className="font-mono text-white/60">specs/ui.md</span>; if a
            pattern is not here, it is not sanctioned.
          </Text>
        </div>

        {/* Search */}
        <div className="flex flex-col gap-2">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search components — buttons, texts, input fields, dropdown"
            aria-label="Search components"
            className="w-full"
          />
          <Text tone="faint" className="text-[11px]">
            {variantCount} variant{variantCount === 1 ? "" : "s"} across{" "}
            {results.length} component{results.length === 1 ? "" : "s"}
            {query.trim() ? " matching your search" : ""}
          </Text>
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] px-5 py-10 text-center">
            <Text tone="tertiary" className="text-sm">
              Nothing matches{" "}
              <span className="font-mono text-white/60">
                &ldquo;{query.trim()}&rdquo;
              </span>
            </Text>
            <Text tone="faint" className="mt-2 text-[11px]">
              Try a category — buttons, texts, input fields, dropdown — or a
              utility like <span className="font-mono">shadow-glow</span>.
            </Text>
          </div>
        ) : (
          CATEGORY_ORDER.filter((c) => byCategory.has(c)).map((category) => (
            <section key={category} className="flex flex-col gap-4">
              <h2 className="text-xs uppercase tracking-[0.2em] text-white/30">
                {category}
              </h2>
              {byCategory.get(category)!.map((entry) => (
                <EntryCard key={entry.id} entry={entry} />
              ))}
            </section>
          ))
        )}
      </main>
    </div>
  );
}
