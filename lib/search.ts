import fs from "node:fs";
import matter from "gray-matter";
import { docPath, listDocs, localePrefix, sections, sectionHref, type Locale } from "@/lib/content";
import { glossaryEntries } from "@/lib/glossary";

export type SearchEntry = {
  title: string;
  href: string;
  kind: "theory" | "applications" | "glossary" | "page";
  text: string;
};

const pages: Record<Locale, { title: string; route: string; text: string }[]> = {
  en: [
    { title: "Simulation", route: "simulation", text: "Step-by-step illustrative walkthrough of CRISPR editing." },
    { title: "Analysis", route: "analysis", text: "Methods used to assess editing efficiency and safety." },
    { title: "References", route: "references", text: "Bibliography with DOI links, filters by topic and year." },
    { title: "About", route: "about", text: "Methodology, sources, disclaimers, and license." },
  ],
  ru: [
    { title: "Симуляция", route: "simulation", text: "Пошаговый иллюстративный разбор редактирования CRISPR." },
    { title: "Анализ", route: "analysis", text: "Методы оценки эффективности и безопасности редактирования." },
    { title: "Литература", route: "references", text: "Библиография со ссылками на DOI, фильтры по теме и году." },
    { title: "О проекте", route: "about", text: "Методология, источники, дисклеймеры и лицензия." },
  ],
  kk: [
    { title: "Симуляция", route: "simulation", text: "CRISPR редакциялауының қадамдық иллюстративтік талдауы." },
    { title: "Талдау", route: "analysis", text: "Редакциялаудың тиімділігі мен қауіпсіздігін бағалау әдістері." },
    { title: "Әдебиет", route: "references", text: "DOI сілтемелері бар библиография, тақырып және жыл бойынша сүзгілер." },
    { title: "Жоба туралы", route: "about", text: "Әдістеме, дереккөздер, ескертулер және лицензия." },
  ],
};

function plainText(mdx: string) {
  return mdx
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/^\[\^[^\]]+\]:.*$/gm, " ")
    .replace(/\[\^[^\]]+\]/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildSearchIndex(locale: Locale): SearchEntry[] {
  const prefix = localePrefix(locale);
  const entries: SearchEntry[] = [];
  for (const section of sections) {
    for (const doc of listDocs(section, locale)) {
      const file = docPath(section, locale, doc.slug);
      const body = matter(fs.readFileSync(file, "utf8")).content;
      entries.push({
        title: doc.title,
        href: sectionHref(section, locale, doc.slug),
        kind: section,
        text: [doc.summary ?? "", plainText(body)].join(" ").trim(),
      });
    }
  }
  for (const g of glossaryEntries) {
    entries.push({
      title: g.term[locale],
      href: `${prefix}/glossary/#${g.id}`,
      kind: "glossary",
      text: g.definition[locale],
    });
  }
  for (const p of pages[locale]) {
    entries.push({ title: p.title, href: `${prefix}/${p.route}/`, kind: "page", text: p.text });
  }
  return entries;
}
