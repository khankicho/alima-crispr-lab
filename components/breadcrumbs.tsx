import Link from "next/link";
import { listDocs, localePrefix, type Locale } from "@/lib/content";
import { topicLabel } from "@/lib/references-page";

const names = {
  en: {
    home: "Home",
    simulation: "Simulation",
    theory: "Theory",
    applications: "Applications",
    analysis: "Analysis",
    references: "References",
    glossary: "Glossary",
    about: "About",
    prompts: "AI prompts",
    search: "Search",
    topic: "Topic",
    year: "Year",
    label: "Breadcrumb",
  },
  ru: {
    home: "Главная",
    simulation: "Симуляция",
    theory: "Теория",
    applications: "Применение",
    analysis: "Анализ",
    references: "Литература",
    glossary: "Глоссарий",
    about: "О проекте",
    prompts: "Промпты",
    search: "Поиск",
    topic: "Тема",
    year: "Год",
    label: "Хлебные крошки",
  },
  kk: {
    home: "Басты бет",
    simulation: "Симуляция",
    theory: "Теория",
    applications: "Қолданылуы",
    analysis: "Талдау",
    references: "Әдебиет",
    glossary: "Глоссарий",
    about: "Жоба туралы",
    prompts: "Промпттар",
    search: "Іздеу",
    topic: "Тақырып",
    year: "Жыл",
    label: "Навигация жолы",
  },
} as const;

type NameKey = keyof (typeof names)["en"];

function isNameKey(value: string): value is NameKey {
  return value in names.en;
}

/** Breadcrumb trail derived from the locale-relative path, e.g. "/theory/01-origins/". */
export function Breadcrumbs({ locale, path }: { locale: Locale; path: string }) {
  const t = names[locale];
  const prefix = localePrefix(locale);
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 0) return null;

  const crumbs: { href: string; label: string }[] = [{ href: `${prefix}/`, label: t.home }];
  let acc = "";
  parts.forEach((part, i) => {
    acc += `/${part}`;
    // /references/topic/ and /references/year/ are not pages; the breadcrumb jumps over them.
    const skip = parts[0] === "references" && i === 1 && (part === "topic" || part === "year");
    let label: string = part;
    if (parts[0] === "references" && parts[1] === "topic" && i === 2) label = topicLabel(part, locale);
    if (isNameKey(part)) {
      label = t[part];
    } else if ((parts[0] === "theory" || parts[0] === "applications") && i === 1) {
      label = listDocs(parts[0], locale).find((d) => d.slug === part)?.title ?? part;
    } else if (parts[0] === "references" && i === 1) {
      label = part === "topic" ? t.topic : part === "year" ? t.year : part;
    }
    if (!skip) crumbs.push({ href: `${prefix}${acc}/`, label });
  });

  return (
    <nav aria-label={t.label} className="mb-6 text-sm text-zinc-600">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={c.href} className="flex gap-x-2">
              {last ? (
                <span aria-current="page" className="text-zinc-900 dark:text-zinc-300">
                  {c.label}
                </span>
              ) : (
                <Link href={c.href} className="underline">
                  {c.label}
                </Link>
              )}
              {last ? null : <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
