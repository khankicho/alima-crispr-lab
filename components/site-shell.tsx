import { AUTHOR, PORTFOLIO_URL } from "@/lib/author";
import Link from "next/link";
import { localePrefix, type Locale } from "@/lib/content";
import { Breadcrumbs } from "./breadcrumbs";
import { Header } from "./header";
import { Motion } from "./motion";
import { Wordmark } from "./icons";
import { pick } from "@/lib/i18n";

export function SiteShell({
  locale,
  path,
  children,
}: {
  locale: Locale;
  path: string;
  children: React.ReactNode;
}) {
  const T = (en: string, ru: string, kk: string) => pick(locale, { en, ru, kk });
  const prefix = localePrefix(locale);
  const home = path === "/";
  return (
    <div className={home ? "site home" : "site inner"}>
      <a href="#content" className="skip">
        {T("Skip to content", "К содержанию", "Мазмұнға өту")}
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
              <Link href={prefix + "/references/"}>{T("References", "Литература", "Әдебиет")}</Link>
              <Link href={prefix + "/glossary/"}>{T("Glossary", "Глоссарий", "Глоссарий")}</Link>
              <Link href={prefix + "/prompts/"}>{T("Prompts", "Промпты", "Промпттар")}</Link>
              <Link href={prefix + "/about/"}>{T("About", "О проекте", "Жоба туралы")}</Link>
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
            {T(
              "Student project. Images are illustrative. Simulation results are neither medical advice nor validated scientific predictions.",
              "Учебный проект. Иллюстрации условны. Результаты симуляции нельзя использовать как медицинскую рекомендацию или научный прогноз.",
              "Оқу жобасы. Иллюстрациялар шартты. Симуляция нәтижелерін медициналық ұсыныс немесе ғылыми болжам ретінде пайдалануға болмайды.",
            )}
          </p>
        </div>
      </footer>
    </div>
  );
}
