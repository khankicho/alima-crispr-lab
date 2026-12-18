import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { localePrefix, type Locale } from "@/lib/content";
import {
  referenceTopics,
  referenceYears,
  verifiedReferences,
  type Reference,
} from "@/lib/references";

export const topicLabels: Record<string, { en: string; ru: string; kk: string }> = {
  specificity: { en: "Specificity and off-targets", ru: "Специфичность и нецелевые эффекты", kk: "Ерекшелік және нысанадан тыс әсерлер" },
  mechanics: { en: "Cas9 mechanics", ru: "Механика Cas9", kk: "Cas9 механикасы" },
  ml: { en: "Machine learning and prediction", ru: "Машинное обучение и предсказание", kk: "Машиналық оқыту және болжау" },
  repair: { en: "DNA repair", ru: "Репарация ДНК", kk: "ДНҚ репарациясы" },
  origins: { en: "Origins and biology of CRISPR", ru: "Происхождение и биология CRISPR", kk: "CRISPR-дың шығу тегі мен биологиясы" },
  clinical: { en: "Clinical applications", ru: "Клиническое применение", kk: "Клиникалық қолдану" },
  agriculture: { en: "Agriculture", ru: "Сельское хозяйство", kk: "Ауыл шаруашылығы" },
  research: { en: "Research tools", ru: "Исследовательские инструменты", kk: "Зерттеу құралдары" },
  "base-editing": { en: "Base editing", ru: "Редактирование оснований", kk: "Негіздерді редакциялау" },
  "crispri-a": { en: "CRISPRi / CRISPRa", ru: "CRISPRi / CRISPRa", kk: "CRISPRi / CRISPRa" },
  ethics: { en: "Ethics", ru: "Этика", kk: "Этика" },
  "prime-editing": { en: "Prime editing", ru: "Прайм-редактирование", kk: "Прайм-редакциялау" },
  "epigenome-editing": { en: "Epigenome editing", ru: "Эпигеномное редактирование", kk: "Эпигеномды редакциялау" },
};

export function topicLabel(topic: string, locale: Locale) {
  return topicLabels[topic]?.[locale] ?? topic;
}

const text = {
  en: {
    title: "References",
    intro: (n: number) =>
      `${n} references. Only records checked against Crossref (verified) are listed. Filter by topic or by year, or download the whole list.`,
    topics: "Topics",
    years: "Years",
    all: "All references",
    download: "Download",
    topicTitle: (t: string) => `References: ${t}`,
    yearTitle: (y: number) => `References: ${y}`,
    back: "All references",
    count: (n: number) => `${n} reference${n === 1 ? "" : "s"}`,
  },
  ru: {
    title: "Литература",
    intro: (n: number) =>
      `Записей: ${n}. В списке только записи, проверенные через Crossref (verified). Фильтруйте по теме или году либо скачайте весь список.`,
    topics: "Темы",
    years: "Годы",
    all: "Вся литература",
    download: "Скачать",
    topicTitle: (t: string) => `Литература: ${t}`,
    yearTitle: (y: number) => `Литература: ${y}`,
    back: "Вся литература",
    count: (n: number) => `Записей: ${n}`,
  },
  kk: {
    title: "Әдебиет",
    intro: (n: number) =>
      `Жазбалар саны: ${n}. Тізімде тек Crossref арқылы тексерілген (verified) жазбалар бар. Тақырып немесе жыл бойынша сүзіңіз не бүкіл тізімді жүктеп алыңыз.`,
    topics: "Тақырыптар",
    years: "Жылдар",
    all: "Барлық әдебиет",
    download: "Жүктеп алу",
    topicTitle: (t: string) => `Әдебиет: ${t}`,
    yearTitle: (y: number) => `Әдебиет: ${y}`,
    back: "Барлық әдебиет",
    count: (n: number) => `Жазбалар саны: ${n}`,
  },
} as const;

function ReferenceList({ refs, locale }: { refs: Reference[]; locale: Locale }) {
  const prefix = localePrefix(locale);
  return (
    <ol className="mt-4 space-y-5">
      {refs.map((r) => (
        <li key={r.id} id={r.id} className="scroll-mt-4 leading-7">
          <p>
            <span className="font-mono text-sm text-zinc-600">[{r.id}]</span> {r.authors.join(", ")} ({r.year}).{" "}
            {r.title}. {r.journal ? <em>{r.journal}</em> : null}
            {r.volume ? ` ${r.volume}` : ""}
            {r.issue ? `(${r.issue})` : ""}
            {r.pages ? `: ${r.pages}` : ""}.{" "}
            <a href={`https://doi.org/${r.doi}`} className="underline" rel="noopener noreferrer">
              doi:{r.doi}
            </a>
          </p>
          <p className="text-sm text-zinc-600">
            {r.topics.map((tp, i) => (
              <span key={tp}>
                {i > 0 ? ", " : ""}
                <Link href={`${prefix}/references/topic/${tp}/`} className="underline">
                  {topicLabel(tp, locale)}
                </Link>
              </span>
            ))}
          </p>
        </li>
      ))}
    </ol>
  );
}

function Filters({ locale }: { locale: Locale }) {
  const t = text[locale];
  const prefix = localePrefix(locale);
  const refs = verifiedReferences();
  return (
    <div className="mt-6 grid gap-6 sm:grid-cols-2">
      <nav aria-label={t.topics}>
        <h2 className="font-semibold">{t.topics}</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {referenceTopics(refs).map((tp) => (
            <li key={tp}>
              <Link href={`${prefix}/references/topic/${tp}/`} className="underline">
                {topicLabel(tp, locale)}
              </Link>{" "}
              ({refs.filter((r) => r.topics.includes(tp)).length})
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label={t.years}>
        <h2 className="font-semibold">{t.years}</h2>
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {referenceYears(refs).map((y) => (
            <li key={y}>
              <Link href={`${prefix}/references/year/${y}/`} className="underline">
                {y}
              </Link>{" "}
              ({refs.filter((r) => r.year === y).length})
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function ReferencesPage({ locale }: { locale: Locale }) {
  const t = text[locale];
  const refs = verifiedReferences();
  return (
    <SiteShell locale={locale} path="/references/">
      <h1 className="text-3xl font-semibold">{t.title}</h1>
      <p className="mt-3 leading-7 text-zinc-700">{t.intro(refs.length)}</p>
      <p className="mt-3 text-sm">
        {t.download}:{" "}
        <a href="/references.bib" download className="underline">
          BibTeX
        </a>
        {" · "}
        <a href="/references.ris" download className="underline">
          RIS
        </a>
      </p>
      <Filters locale={locale} />
      <h2 className="mt-10 text-2xl font-semibold">{t.all}</h2>
      <ReferenceList refs={refs} locale={locale} />
    </SiteShell>
  );
}

export function ReferencesFilterPage({
  locale,
  kind,
  value,
}: {
  locale: Locale;
  kind: "topic" | "year";
  value: string;
}) {
  const t = text[locale];
  const prefix = localePrefix(locale);
  const refs = verifiedReferences().filter((r) =>
    kind === "topic" ? r.topics.includes(value) : String(r.year) === value,
  );
  const heading = kind === "topic" ? t.topicTitle(topicLabel(value, locale)) : t.yearTitle(Number(value));
  return (
    <SiteShell locale={locale} path={`/references/${kind}/${value}/`}>
      <h1 className="text-3xl font-semibold">{heading}</h1>
      <p className="mt-3">
        {t.count(refs.length)} ·{" "}
        <Link href={`${prefix}/references/`} className="underline">
          {t.back}
        </Link>
      </p>
      <ReferenceList refs={refs} locale={locale} />
      <Filters locale={locale} />
    </SiteShell>
  );
}
