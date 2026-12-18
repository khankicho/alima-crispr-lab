import { AUTHOR, PORTFOLIO_URL } from "@/lib/author";
import Link from "next/link";
import { localePrefix, type Locale } from "@/lib/content";
import { Breadcrumbs } from "./breadcrumbs";
import { Header } from "./header";
import { Motion } from "./motion";
import { Wordmark } from "./icons";

export function SiteShell({
  locale,
  path,
  children,
}: {
  locale: Locale;
  path: string;
  children: React.ReactNode;
}) {
  const ru = locale === "ru";
  const prefix = localePrefix(locale);
  const home = path === "/";
  return (
    <div className={home ? "site home" : "site inner"}>
      <a href="#content" className="skip">
        {ru ? "К содержанию" : "Skip to content"}
      </a>
      <Motion />
      <Header locale={locale} path={path} />
      <main id="content" className={home ? "landing" : "wrap reading"} data-section={path.split("/")[1]}>
        {!home && <Breadcrumbs locale={locale} path={path} />}
        {children}
      </main>
      <footer className="foot">
        <div className="wrap">
          <div className="foot-row">
            <Link href={prefix + "/"}>
              <Wordmark />
            </Link>
            <div className="foot-links">
              <Link href={prefix + "/references/"}>{ru ? "Литература" : "References"}</Link>
              <Link href={prefix + "/glossary/"}>{ru ? "Глоссарий" : "Glossary"}</Link>
              <Link href={prefix + "/prompts/"}>{ru ? "Промпты" : "Prompts"}</Link>
              <Link href={prefix + "/about/"}>{ru ? "О проекте" : "About"}</Link>
            </div>
          </div>
          <p className="foot-credit">
            developed by{" "}
            <a href={AUTHOR.telegram} target="_blank" rel="noopener">
              {AUTHOR.handle}
            </a>{" "}
            {PORTFOLIO_URL ? (
              <a href={PORTFOLIO_URL} target="_blank" rel="noopener">
                {AUTHOR.name.en}
              </a>
            ) : (
              <Link href={prefix + "/about/#team"}>{AUTHOR.name.en}</Link>
            )}
          </p>
          <p>
            {ru
              ? "Материалы предназначены для обучения. Иллюстрации условны. Результаты симуляции нельзя использовать как медицинскую рекомендацию или научный прогноз."
              : "For education only. Images are illustrative. Simulation results are neither medical advice nor validated scientific predictions."}
          </p>
        </div>
      </footer>
    </div>
  );
}
