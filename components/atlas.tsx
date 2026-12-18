import Link from "next/link";
import { SiteShell } from "./site-shell";
import { Gallery } from "./gallery";
import { Icon } from "./icons";
import { listDocs, localePrefix, sectionHref, type Locale } from "@/lib/content";
import references from "@/data/references.json";
import { pick } from "@/lib/i18n";

const features = [
  {
    art: "cell",
    section: "theory",
    slug: "01-origins",
    ru: ["История", "Откуда взялся CRISPR"],
    kk: ["Тарих", "CRISPR қайдан пайда болды"],
    en: ["Origins", "The origins of CRISPR"],
  },
  {
    art: "protein",
    section: "theory",
    slug: "02-cas9-mechanics",
    ru: ["Механика", "Как устроен белок Cas9"],
    kk: ["Механика", "Cas9 ақуызы қалай құрылған"],
    en: ["Mechanics", "Inside the Cas9 protein"],
  },
  {
    art: "blood",
    section: "applications",
    slug: "01-casgevy-exa-cel",
    ru: ["Медицина", "Генная терапия болезней крови"],
    kk: ["Медицина", "Қан ауруларының гендік терапиясы"],
    en: ["Medicine", "Gene therapy for blood disorders"],
  },
  {
    art: "leaf",
    section: "applications",
    slug: "07-gaba-tomato-sicilian-rouge",
    ru: ["Агробиология", "Новый сорт томатов в Японии"],
    kk: ["Агробиология", "Жапониядағы қызанақтың жаңа сорты"],
    en: ["Agriculture", "A new tomato variety in Japan"],
  },
] as const;

export function Atlas({ locale }: { locale: Locale }) {
  const T = (en: string, ru: string, kk: string) => pick(locale, { en, ru, kk });
  const prefix = localePrefix(locale);
  const stats = [
    [listDocs("theory", locale).length, T("chapters", "глав теории", "теория тарауы"), "theory"],
    [listDocs("applications", locale).length, T("case studies", "примеров", "мысал"), "applications"],
    [references.length, T("references", "источник", "дереккөз"), "references"],
  ] as const;
  return (
    <SiteShell locale={locale} path="/">
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap stage">
          <div className="hero-copy">
            <div className="kicker">
              <i />
              {T("Interactive genetics atlas", "Интерактивный атлас генетики", "Генетиканың интерактивті атласы")}
            </div>
            <h1 id="hero-title">
              CRISPR <span>AI Lab</span>
            </h1>
            <p>
              {T(
                "How does genome editing work? Zoom in from a cell to a strand of DNA and discover where CRISPR is already in use.",
                "Как работает редактирование генома? Проследите путь от клетки до молекулы ДНК и узнайте, где уже применяют CRISPR.",
                "Геномды редакциялау қалай жұмыс істейді? Жасушадан ДНҚ молекуласына дейінгі жолды бақылап, CRISPR қайда қолданылып жүргенін біліңіз.",
              )}
            </p>
            <div className="start">
              <Link className="go" href={prefix + "/simulation/"}>
                <Icon name="play" size={17} />
                {T("Start simulation", "Запустить симуляцию", "Симуляцияны іске қосу")}
              </Link>
              <Link href={prefix + "/theory/"}>
                <Icon name="book" size={19} />
                {T("Explore the theory", "Изучить теорию", "Теорияны зерттеу")}
              </Link>
            </div>
            <div className="metrics">
              {stats.map(([count, label, href]) => (
                <Link key={href} href={prefix + "/" + href + "/"}>
                  <strong>{count}</strong> {label}
                </Link>
              ))}
            </div>
          </div>
          <Gallery locale={locale} />
        </div>
      </section>
      <section className="wrap featured">
        <div className="section-top">
          <h2>{T("Featured reading", "Избранные материалы", "Таңдаулы материалдар")}</h2>
          <Link href={prefix + "/search/"}>
            {T("All materials", "Все материалы", "Барлық материалдар")} <Icon name="arrow" size={19} />
          </Link>
        </div>
        <div className="stories">
          {features.map((f) => (
            <Link key={f.art} className={"story " + f.art} href={sectionHref(f.section, locale, f.slug)}>
              <picture>
                <img width="720" height="480" loading="lazy" src={"/covers/" + f.section + "-" + f.slug.slice(0, 2) + "-sm.webp"} alt="" />
              </picture>
              <div className="story-meta">
                <span>{f[locale][0]}</span>
                <Icon name="upRight" size={19} />
              </div>
              <h3>{f[locale][1]}</h3>
            </Link>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
