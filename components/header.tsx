"use client";

import Link from "next/link";
import { useRef, useEffect } from "react";
import { Icon, Wordmark } from "./icons";
import type { Locale } from "@/lib/content";

const names = {
  ru: {
    home: "Главная",
    simulation: "Симуляция",
    theory: "Теория",
    applications: "Применение",
    analysis: "Анализ",
    library: "Библиотека",
    glossary: "Глоссарий",
    references: "Литература",
    about: "О проекте",
    prompts: "Промпты",
    search: "Поиск",
    nav: "Навигация",
    menu: "Меню",
    language: "Язык",
  },
  kk: {
    home: "Басты бет",
    simulation: "Симуляция",
    theory: "Теория",
    applications: "Қолданылуы",
    analysis: "Талдау",
    library: "Кітапхана",
    glossary: "Глоссарий",
    references: "Әдебиет",
    about: "Жоба туралы",
    prompts: "Промпттар",
    search: "Іздеу",
    nav: "Навигация",
    menu: "Мәзір",
    language: "Тіл",
  },
  en: {
    home: "Home",
    simulation: "Simulation",
    theory: "Theory",
    applications: "Applications",
    analysis: "Analysis",
    library: "Library",
    glossary: "Glossary",
    references: "References",
    about: "About",
    prompts: "AI prompts",
    search: "Search",
    nav: "Navigation",
    menu: "Menu",
    language: "Language",
  },
};
const primary = ["home", "simulation", "theory", "applications", "analysis"] as const;
const more = ["references", "glossary", "prompts", "about"] as const;
export function Header({ locale, path }: { locale: Locale; path: string }) {
  const host = useRef<HTMLElement>(null);
  const t = names[locale];
  const prefix = locale === "en" ? "" : "/" + locale;
  const section = path.split("/")[1] || "home";
  useEffect(() => {
    const el = host.current!;
    function dismiss(e: Event) {
      for (const item of el.querySelectorAll<HTMLDetailsElement>("details[open]")) {
        if (e.type === "keydown") {
          if ((e as KeyboardEvent).key !== "Escape") return;
          item.querySelector("summary")?.focus();
        } else if (item.contains(e.target as Node)) continue;
        item.open = false;
      }
    }
    const events = ["keydown", "pointerdown", "focusin"];
    events.forEach((k) => document.addEventListener(k, dismiss));
    return () => events.forEach((k) => document.removeEventListener(k, dismiss));
  }, []);
  function link(r: (typeof primary)[number] | (typeof more)[number]) {
    return (
      <Link
        key={r}
        href={prefix + (r === "home" ? "/" : "/" + r + "/")}
        aria-current={section === r ? "page" : undefined}
      >
        {t[r]}
      </Link>
    );
  }
  return (
    <header ref={host} className="mast">
      <div className="wrap mast-row">
        <Link href={prefix + "/"} aria-label={"CRISPR AI Lab · " + t.home}>
          <Wordmark />
        </Link>
        <nav className="mast-links" aria-label={t.nav}>
          {primary.map(link)}
          <details>
            <summary className={more.some((r) => section === r) ? "selected" : ""}>
              {t.library}
              <Icon name="down" size={14} />
            </summary>
            <div className="drop">{more.map(link)}</div>
          </details>
        </nav>
        <div className="tools">
          <Link className="tool" href={prefix + "/search/"} aria-label={t.search} title={t.search}>
            <Icon name="search" size={21} />
          </Link>
          <span className="divide" />
          <details>
            <summary aria-label={t.language}>
              <Icon name="globe" size={18} />
              {locale.toUpperCase()}
              <Icon name="down" size={14} />
            </summary>
            <div className="drop">
              <Link href={"/kk" + path} hrefLang="kk" lang="kk" aria-current={locale === "kk" ? "true" : undefined}>
                Қазақша
              </Link>
              <Link href={"/ru" + path} hrefLang="ru" lang="ru" aria-current={locale === "ru" ? "true" : undefined}>
                Русский
              </Link>
              <Link href={path} hrefLang="en" lang="en" aria-current={locale === "en" ? "true" : undefined}>
                English
              </Link>
            </div>
          </details>
          <details className="mobile-nav">
            <summary aria-label={t.menu}>
              <Icon name="menu" size={23} />
            </summary>
            <nav className="drop" aria-label={t.nav}>
              {primary.map(link)}
              {more.map(link)}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
