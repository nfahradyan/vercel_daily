"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { Category } from "@/lib/articles";

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 400;

// Inputs shorter than MIN_QUERY_LENGTH are treated as empty.
const effectiveQuery = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length >= MIN_QUERY_LENGTH ? trimmed : "";
};

type Props = {
  /** Query currently applied in the URL. */
  query: string;
  /** Category currently applied in the URL ("" = all). */
  category: string;
  categories: Category[];
};

// The URL (?q=&category=) is the source of truth, the server renders results.
export function SearchForm({ query, category, categories }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [input, setInput] = useState(query);
  const [syncedQuery, setSyncedQuery] = useState(query);

  // Sync input on back/forward, but don't overwrite what the user is typing.
  if (query !== syncedQuery) {
    setSyncedQuery(query);
    if (query !== effectiveQuery(input)) setInput(query);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function navigate(next: { q?: string; category?: string }) {
    const q = next.q ?? query;
    const cat = next.category ?? category;
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (cat) params.set("category", cat);
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function handleChange(value: string) {
    setInput(value);
    // restart debounce
    clearTimeout(timer.current);

    const next = effectiveQuery(value);
    if (next === "") {
      // empty or too short: clear results right away
      if (query !== "") navigate({ q: "" });
      return;
    }
    if (next === query) return;
    timer.current = setTimeout(() => navigate({ q: next }), DEBOUNCE_MS);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearTimeout(timer.current);
    const next = input.trim();
    if (next !== query) navigate({ q: next });
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row"
    >
      <div className="relative flex-1">
        <label htmlFor="search-q" className="sr-only">
          Search articles
        </label>
        <input
          id="search-q"
          name="q"
          type="search"
          value={input}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Search articles (min. 3 characters)"
          autoComplete="off"
          maxLength={100}
          className="h-11 w-full border-2 border-foreground bg-background px-4 pr-10 text-base outline-offset-0 placeholder:text-muted"
        />
        {isPending && (
          <span
            aria-hidden
            className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-border border-t-foreground"
          />
        )}
      </div>

      <div>
        <label htmlFor="search-category" className="sr-only">
          Filter by category
        </label>
        <select
          id="search-category"
          name="category"
          value={category}
          onChange={(e) => {
            clearTimeout(timer.current);
            navigate({ category: e.target.value, q: effectiveQuery(input) });
          }}
          className="h-11 w-full border-2 border-foreground bg-background px-3 text-base sm:w-52"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="h-11 bg-accent px-6 text-xs font-bold uppercase tracking-widest text-accent-foreground hover:opacity-90"
      >
        Search
      </button>

      <p role="status" aria-live="polite" className="sr-only">
        {isPending ? "Searching..." : ""}
      </p>
    </form>
  );
}
