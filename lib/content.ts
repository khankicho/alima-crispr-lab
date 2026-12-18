import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export const locales = ["en", "ru", "kk"] as const;
export type Locale = (typeof locales)[number];

export const sections = ["theory", "applications"] as const;
export type Section = (typeof sections)[number];

export type DocMeta = {
  slug: string;
  title: string;
  summary?: string;
  order: number;
  locale: Locale;
  section: Section;
};

const root = path.join(process.cwd(), "content");

function dirFor(section: Section, locale: Locale) {
  return path.join(root, section, locale);
}

export function listDocs(section: Section, locale: Locale): DocMeta[] {
  const dir = dirFor(section, locale);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const slug = file.replace(/\.mdx$/, "");
      const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
      return {
        slug,
        title: typeof data.title === "string" ? data.title : slug,
        summary: typeof data.summary === "string" ? data.summary : undefined,
        order: typeof data.order === "number" ? data.order : 999,
        locale,
        section,
      };
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export function docPath(section: Section, locale: Locale, slug: string) {
  return path.join(dirFor(section, locale), `${slug}.mdx`);
}

export function localePrefix(locale: Locale) {
  return locale === "en" ? "" : `/${locale}`;
}

export function sectionHref(section: Section, locale: Locale, slug?: string) {
  const base = `${localePrefix(locale)}/${section}`;
  return slug ? `${base}/${slug}/` : `${base}/`;
}
