import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { localePrefix, sectionHref, type Locale, type Section } from "@/lib/content";
import { glossaryById, glossaryEntries } from "@/lib/glossary";
import { verifiedReferences } from "@/lib/references";

const text = {
  en: {
    title: "Glossary",
    intro:
      "Terms from the theory, cases, and simulation. Each definition quotes a sourced sentence from the page where the term is explained, and links to the verified references behind that sentence.",
    quoted: "Quoted from",
    sources: "Sources",
    see: "See also",
    jump: "Terms",
  },
  ru: {
    title: "Глоссарий",
    intro:
      "Термины из теории, кейсов и симуляции. Каждое определение цитирует предложение со сноской со страницы, где термин объясняется, и ссылается на проверенные источники этого предложения.",
    quoted: "Цитата из",
    sources: "Источники",
    see: "См. также",
    jump: "Термины",
  },
  kk: {
    title: "Глоссарий",
    intro:
      "Теориядан, кейстерден және симуляциядан алынған терминдер. Әр анықтама термин түсіндірілетін беттегі сілтемесі бар сөйлемді келтіреді және сол сөйлемнің тексерілген дереккөздеріне сілтейді.",
    quoted: "Дәйексөз көзі",
    sources: "Дереккөздер",
    see: "Сондай-ақ қараңыз",
    jump: "Терминдер",
  },
} as const;

export function GlossaryPage({ locale }: { locale: Locale }) {
  const t = text[locale];
  const prefix = localePrefix(locale);
  const refs = new Map(verifiedReferences().map((r) => [r.id, r]));
  const entries = glossaryEntries
    .slice()
    .sort((a, b) => a.term[locale].localeCompare(b.term[locale], locale));

  return (
    <SiteShell locale={locale} path="/glossary/">
      <h1 className="text-3xl font-semibold">{t.title}</h1>
      <p className="mt-3 leading-7 text-zinc-700">{t.intro}</p>
      <nav aria-label={t.jump} className="mt-6">
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {entries.map((g) => (
            <li key={g.id}>
              <a href={`#${g.id}`} className="underline">
                {g.term[locale]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <dl className="mt-8 space-y-8">
        {entries.map((g) => {
          const [section, slug] = g.source.split("/") as [Section, string];
          const cites = g.citations[locale].filter((c) => refs.has(c.id));
          const see = g.seeAlso.map(glossaryById).filter((x): x is NonNullable<typeof x> => Boolean(x));
          return (
            <div key={g.id} id={g.id} className="scroll-mt-4 border-t border-zinc-200 pt-4">
              <dt className="text-xl font-semibold">{g.term[locale]}</dt>
              <dd className="mt-2 leading-7">
                <blockquote className="border-l-4 border-zinc-300 pl-4">{g.definition[locale]}</blockquote>
                <p className="mt-2 text-sm">
                  {t.quoted}:{" "}
                  <Link href={sectionHref(section, locale, slug)} className="underline">
                    {section === "theory"
                      ? locale === "en"
                        ? "Theory"
                        : "Теория"
                      : locale === "en"
                        ? "Applications"
                        : locale === "kk"
                          ? "Қолданылуы"
                          : "Применение"}
                    , {slug}
                  </Link>
                </p>
                {cites.length > 0 ? (
                  <p className="mt-1 text-sm">
                    {t.sources}:{" "}
                    {cites.map((c, i) => (
                      <span key={c.id}>
                        {i > 0 ? "; " : ""}
                        <Link href={`${prefix}/references/#${c.id}`} className="underline">
                          {c.id}
                        </Link>
                      </span>
                    ))}
                  </p>
                ) : null}
                {see.length > 0 ? (
                  <p className="mt-1 text-sm">
                    {t.see}:{" "}
                    {see.map((s, i) => (
                      <span key={s.id}>
                        {i > 0 ? ", " : ""}
                        <a href={`#${s.id}`} className="underline">
                          {s.term[locale]}
                        </a>
                      </span>
                    ))}
                  </p>
                ) : null}
              </dd>
            </div>
          );
        })}
      </dl>
    </SiteShell>
  );
}
