"use client";

import Link from "next/link";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/content";
import type { SearchEntry } from "@/lib/search";

const text = {
  en: {
    label: "Search the site",
    placeholder: "Search theory, cases, glossary…",
    button: "Search",
    results: (n: number, q: string) => `${n} result${n === 1 ? "" : "s"} for “${q}”`,
    none: (q: string) => `No pages match “${q}”. The full list of pages is below.`,
    kinds: { theory: "Theory", applications: "Applications", glossary: "Glossary", page: "Page" },
  },
  ru: {
    label: "Поиск по сайту",
    placeholder: "Поиск по теории, кейсам, глоссарию…",
    button: "Найти",
    results: (n: number, q: string) => `Найдено: ${n} по запросу «${q}»`,
    none: (q: string) => `По запросу «${q}» ничего не найдено. Полный список страниц ниже.`,
    kinds: { theory: "Теория", applications: "Применение", glossary: "Глоссарий", page: "Страница" },
  },
  kk: {
    label: "Сайт бойынша іздеу",
    placeholder: "Теория, кейстер, глоссарий бойынша іздеу…",
    button: "Іздеу",
    results: (n: number, q: string) => `«${q}» сұрауы бойынша табылғаны: ${n}`,
    none: (q: string) => `«${q}» сұрауы бойынша ештеңе табылмады. Барлық беттер тізімі төменде.`,
    kinds: { theory: "Теория", applications: "Қолданылуы", glossary: "Глоссарий", page: "Бет" },
  },
} as const;

function norm(s: string) {
  return s.toLocaleLowerCase().replace(/ё/g, "е");
}

export function SearchBox({
  locale,
  entries,
  compact = false,
}: {
  locale: Locale;
  entries: SearchEntry[];
  compact?: boolean;
}) {
  const t = text[locale];
  const id = useId();
  // null until the visitor types; before that the query comes from ?q= in the URL.
  const [typed, setTyped] = useState<string | null>(null);
  const urlQuery = useSyncExternalStore(
    () => () => {},
    () => (compact ? "" : (new URLSearchParams(window.location.search).get("q") ?? "")),
    () => "",
  );
  const query = typed ?? urlQuery;
  const setQuery = setTyped;
  const prefix = locale === "en" ? "" : "/ru";

  const q = norm(query.trim());
  const matches = useMemo(() => {
    if (!q) return [];
    const words = q.split(/\s+/);
    return entries
      .map((e) => {
        const title = norm(e.title);
        const body = norm(e.text);
        const ok = words.every((w) => title.includes(w) || body.includes(w));
        const score = words.reduce((s, w) => s + (title.includes(w) ? 3 : 0) + (body.split(w).length - 1), 0);
        return { e, ok, score };
      })
      .filter((m) => m.ok)
      .sort((a, b) => b.score - a.score)
      .map((m) => m.e);
  }, [entries, q]);

  return (
    <form
      role="search"
      action={`${prefix}/search/`}
      method="get"
      onSubmit={(ev) => {
        if (!compact) ev.preventDefault();
      }}
      className={compact ? "text-sm" : ""}
    >
      <label htmlFor={id} className={compact ? "sr-only" : "block font-medium"}>
        {t.label}
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={id}
          type="search"
          name="q"
          value={query}
          onChange={(ev) => setQuery(ev.target.value)}
          placeholder={t.placeholder}
          className="w-full rounded border border-zinc-400 px-3 py-1.5"
        />
        <button type="submit" className="rounded border border-zinc-400 px-3 py-1.5">
          {t.button}
        </button>
      </div>
      {!compact && q ? (
        <div className="mt-6" aria-live="polite">
          {matches.length === 0 ? (
            <p>{t.none(query.trim())}</p>
          ) : (
            <>
              <p className="font-medium">{t.results(matches.length, query.trim())}</p>
              <ul className="mt-3 space-y-3">
                {matches.map((m) => (
                  <li key={m.href}>
                    <Link href={m.href} className="font-medium underline">
                      {m.title}
                    </Link>
                    <span className="ml-2 text-sm text-zinc-600">{t.kinds[m.kind]}</span>
                    <p className="text-sm text-zinc-700">{snippet(m.text, q)}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : null}
    </form>
  );
}

function snippet(body: string, q: string) {
  const first = q.split(/\s+/)[0];
  const i = norm(body).indexOf(first);
  if (i < 0) return body.slice(0, 160);
  const start = Math.max(0, i - 60);
  return `${start > 0 ? "…" : ""}${body.slice(start, start + 200)}${start + 200 < body.length ? "…" : ""}`;
}
