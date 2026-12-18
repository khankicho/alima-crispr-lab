import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { SearchBox } from "@/components/search-box";
import { buildSearchIndex } from "@/lib/search";
import type { Locale } from "@/lib/content";

const text = {
  en: {
    title: "Search",
    intro: "Find a chapter, case study or glossary term.",
    all: "All pages",
    kinds: { theory: "Theory", applications: "Applications", glossary: "Glossary", page: "Page" },
  },
  ru: {
    title: "Поиск",
    intro: "Ищите статьи, примеры применения и термины из глоссария.",
    all: "Все страницы",
    kinds: { theory: "Теория", applications: "Применение", glossary: "Глоссарий", page: "Страница" },
  },
  kk: {
    title: "Іздеу",
    intro: "Мақалаларды, қолдану мысалдарын және глоссарий терминдерін іздеңіз.",
    all: "Барлық беттер",
    kinds: { theory: "Теория", applications: "Қолданылуы", glossary: "Глоссарий", page: "Бет" },
  },
} as const;

export function SearchPage({ locale }: { locale: Locale }) {
  const t = text[locale];
  const entries = buildSearchIndex(locale);
  const listed = entries.filter((e) => e.kind !== "glossary");
  return (
    <SiteShell locale={locale} path="/search/">
      <h1 className="text-3xl font-semibold">{t.title}</h1>
      <p className="mt-3 leading-7 text-zinc-700">{t.intro}</p>
      <div className="mt-6">
        <SearchBox locale={locale} entries={entries} />
      </div>
      <h2 className="mt-10 text-2xl font-semibold">{t.all}</h2>
      <ul className="mt-4 space-y-2">
        {listed.map((e) => (
          <li key={e.href}>
            <Link href={e.href} className="underline">
              {e.title}
            </Link>
            <span className="ml-2 text-sm text-zinc-600">{t.kinds[e.kind]}</span>
          </li>
        ))}
      </ul>
    </SiteShell>
  );
}
