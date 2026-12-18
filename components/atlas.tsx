import Link from "next/link";
import { SiteShell } from "./site-shell";
import { Gallery } from "./gallery";
import { Icon } from "./icons";
import { listDocs, localePrefix, sectionHref, type Locale } from "@/lib/content";
import references from "@/data/references.json";

const features = [
  {
    art: "cell",
    section: "theory",
    slug: "01-origins",
    ru: ["История", "Откуда взялся CRISPR"],
    en: ["Origins", "The origins of CRISPR"],
  },
  {
    art: "protein",
    section: "theory",
    slug: "02-cas9-mechanics",
    ru: ["Механика", "Как устроен белок Cas9"],
    en: ["Mechanics", "Inside the Cas9 protein"],
  },
  {
    art: "blood",
    section: "applications",
    slug: "01-casgevy-exa-cel",
    ru: ["Медицина", "Генная терапия болезней крови"],
    en: ["Medicine", "Gene therapy for blood disorders"],
  },
  {
    art: "leaf",
    section: "applications",
    slug: "07-gaba-tomato-sicilian-rouge",
    ru: ["Агробиология", "Новый сорт томатов в Японии"],
    en: ["Agriculture", "A new tomato variety in Japan"],
  },
] as const;

export function Atlas({ locale }: { locale: Locale }) {
  const ru = locale === "ru";
  const prefix = localePrefix(locale);
  const stats = [
    [listDocs("theory", locale).length, ru ? "глав теории" : "chapters", "theory"],
    [listDocs("applications", locale).length, ru ? "примеров" : "case studies", "applications"],
    [references.length, ru ? "источник" : "references", "references"],
  ] as const;
  return (
    <SiteShell locale={locale} path="/">
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap stage">
          <div className="hero-copy">
            <div className="kicker">
              <i />
              {ru ? "Интерактивный атлас генетики" : "Interactive genetics atlas"}
            </div>
            <h1 id="hero-title">
              CRISPR <span>AI Lab</span>
            </h1>
            <p>
              {ru
                ? "Как работает редактирование генома? Проследите путь от клетки до молекулы ДНК и узнайте, где уже применяют CRISPR."
                : "How does genome editing work? Zoom in from a cell to a strand of DNA and discover where CRISPR is already in use."}
            </p>
            <div className="start">
              <Link className="go" href={prefix + "/simulation/"}>
                <Icon name="play" size={17} />
                {ru ? "Запустить симуляцию" : "Start simulation"}
              </Link>
              <Link href={prefix + "/theory/"}>
                <Icon name="book" size={19} />
                {ru ? "Изучить теорию" : "Explore the theory"}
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
          <h2>{ru ? "Избранные материалы" : "Featured reading"}</h2>
          <Link href={prefix + "/search/"}>
            {ru ? "Все материалы" : "All materials"} <Icon name="arrow" size={19} />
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
