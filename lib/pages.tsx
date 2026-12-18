import Link from "next/link";
import { Icon } from "@/components/icons";

function cover(section: Section, slug: string) {
  return "/covers/" + section + "-" + slug.slice(0, 2);
}
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site-shell";
import { listDocs, sectionHref, type Locale, type Section } from "@/lib/content";
import { loadDoc } from "@/lib/load-doc";

const text = {
  en: {
    theory: "Theory",
    applications: "Applications",
    theoryIntro: "Six sections on how CRISPR systems work, how cells repair breaks, and how editing is measured.",
    applicationsIntro:
      "Where genome editing has been used: clinic, agriculture, and research, plus the ethics of heritable editing.",
    empty: "This section has no published pages yet.",
  },
  ru: {
    theory: "Теория",
    applications: "Применение",
    theoryIntro:
      "Шесть разделов о том, как работают системы CRISPR, как клетки чинят разрывы и как оценивают редактирование.",
    applicationsIntro:
      "Где уже применяли редактирование генома: клиника, сельское хозяйство и исследования, а также этика наследуемого редактирования.",
    empty: "В этом разделе пока нет опубликованных страниц.",
  },
  kk: {
    theory: "Теория",
    applications: "Қолданылуы",
    theoryIntro:
      "CRISPR жүйелері қалай жұмыс істейтіні, жасушалар үзілістерді қалай қалпына келтіретіні және редакциялау қалай бағаланатыны туралы алты бөлім.",
    applicationsIntro:
      "Геномды редакциялау қайда қолданылды: клиника, ауыл шаруашылығы және зерттеулер, сондай-ақ тұқым қуалайтын редакциялау этикасы.",
    empty: "Бұл бөлімде әзірге жарияланған беттер жоқ.",
  },
} as const;

export function SectionIndex({ section, locale }: { section: Section; locale: Locale }) {
  const docs = listDocs(section, locale);
  const t = text[locale];
  return (
    <SiteShell locale={locale} path={`/${section}/`}>
      <h1 className="text-3xl font-semibold">{t[section]}</h1>
      <p className="mt-3 text-zinc-700">{section === "theory" ? t.theoryIntro : t.applicationsIntro}</p>
      {docs.length === 0 ? (
        <p className="mt-6">{t.empty}</p>
      ) : (
        <ol className="chapters">
          {docs.map((doc, i) => (
            <li key={doc.slug}>
              <Link href={sectionHref(section, locale, doc.slug)}>
                <picture>
                  <img
                    src={cover(section, doc.slug) + "-sm.webp"}
                    width="720"
                    height="480"
                    alt=""
                    loading="lazy"
                  />
                </picture>
                <div>
                  <small>
                    {t[section]} · {String(i + 1).padStart(2, "0")}
                  </small>
                  <h2>{doc.title}</h2>
                  {doc.summary && <p>{doc.summary}</p>}
                </div>
                <Icon name="upRight" />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </SiteShell>
  );
}

export function docParams(section: Section, locale: Locale) {
  const slugs = listDocs(section, locale).map((d) => ({ slug: d.slug }));
  // Static export requires at least one param; a missing slug renders not-found and is never linked.
  return slugs.length > 0 ? slugs : [{ slug: "__none__" }];
}

export async function DocPage({ section, locale, slug }: { section: Section; locale: Locale; slug: string }) {
  const docs = listDocs(section, locale);
  const index = docs.findIndex((d) => d.slug === slug);
  if (index < 0) notFound();
  const { Content, data } = await loadDoc(section, locale, slug);
  const title = typeof data.title === "string" ? data.title : docTitle(section, locale, slug);
  const prev = docs[index - 1];
  const next = docs[index + 1];
  const back = locale === "en" ? "All" : locale === "kk" ? "Барлық бөлімдер" : "Все разделы";
  return (
    <SiteShell locale={locale} path={`/${section}/${slug}/`}>
      <article className="[&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_p]:mt-4 [&_p]:leading-7 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mt-1 [&_a]:underline [&_table]:mt-4 [&_table]:w-full [&_th]:border [&_th]:border-zinc-300 [&_th]:p-2 [&_td]:border [&_td]:border-zinc-300 [&_td]:p-2 [&_blockquote]:mt-4 [&_blockquote]:border-l-4 [&_blockquote]:border-zinc-300 [&_blockquote]:pl-4">
        <h1>{title}</h1>
        <picture className="article-art">
          <img alt="" src={cover(section, slug) + ".webp"} width="1536" height="1024" />
        </picture>
        <Content />
      </article>
      <nav className="mt-10 flex flex-wrap justify-between gap-4 border-t border-zinc-200 pt-4 text-sm">
        {prev ? <Link href={sectionHref(section, locale, prev.slug)}>← {prev.title}</Link> : <span />}
        <Link href={sectionHref(section, locale)}>
          {back}: {text[locale][section]}
        </Link>
        {next ? <Link href={sectionHref(section, locale, next.slug)}>{next.title} →</Link> : <span />}
      </nav>
    </SiteShell>
  );
}

export function docTitle(section: Section, locale: Locale, slug: string) {
  return listDocs(section, locale).find((d) => d.slug === slug)?.title ?? "CRISPR AI Lab";
}
