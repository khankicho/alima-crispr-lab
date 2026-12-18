import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { localePrefix, type Locale } from "@/lib/content";

type Section = { title: string; body: string };

function readPrompt(file: string): { intro: string; sections: Section[] } {
  let raw = "";
  try {
    raw = fs.readFileSync(path.join(process.cwd(), file), "utf8");
  } catch {
    return { intro: "", sections: [] };
  }
  const parts = raw.split(/^## /m);
  const intro = parts.shift()?.trim() ?? "";
  return {
    intro,
    sections: parts.map((p) => {
      const nl = p.indexOf("\n");
      return { title: p.slice(0, nl).trim(), body: p.slice(nl + 1).trim() };
    }),
  };
}

/** The visual prompt given to ChatGPT (shown in its original Russian wording). */
const CHATGPT_PROMPT = `Сделай визуальную часть научно-образовательного сайта CRISPR AI Lab.

Стиль: тёмный «научный» интерфейс, чистая типографика, акцентные цвета бирюзовый и фиолетовый, без мультяшности.
Иллюстрации: эукариотическая клетка с ядром; хроматин и двойная спираль ДНК с подписанными 5'- и 3'-концами; направляющая РНК (спейсер и каркас) и PAM 5'-NGG-3'; Cas9 с доменами HNH и RuvC; R-петля; двуцепочечный разрыв; пути репарации NHEJ, MMEJ и HDR; итоговые аллели в пуле клеток.
Требования: каждая схема должна совпадать с описанием механизма в источниках (ориентация цепей, положение PAM и места разреза); подписи на русском и английском; изображения не повторяются между страницами; всё читается на экране телефона.`;

/** The animation prompt given to Claude (edited wording, same meaning). */
const CLAUDE_PROMPT = {
  ru: "Посмотри проект в папке CRISPR-AI-Lab: над ним уже работали Grok и ChatGPT, но результат не нравится. Нужны сильные, красивые анимации: 3D-модель на главной (three.js) и пошаговая анимация в симуляции (Canvas 2D), где видно, как Cas9 находит мишень, режет ДНК и как клетка чинит разрыв. Анимация должна совпадать с текстом шага и источниками, а при prefers-reduced-motion отключаться.",
  en: "Look at the CRISPR-AI-Lab folder: Grok and ChatGPT already worked on it, but I don't like the result. I need strong, beautiful animations: a 3D model on the home page (three.js) and a step-by-step animation in the simulation (Canvas 2D) showing how Cas9 finds its target, cuts DNA and how the cell repairs the break. The animation must match each step's text and sources, and switch off under prefers-reduced-motion.",
  kk: "CRISPR-AI-Lab қалтасындағы жобаны қара: онымен Grok және ChatGPT жұмыс істеді, бірақ нәтиже ұнамайды. Күшті, әдемі анимациялар керек: басты бетте 3D модель (three.js) және симуляцияда қадамдық анимация (Canvas 2D), онда Cas9 нысананы қалай табатыны, ДНҚ-ны қалай кесетіні және жасуша үзілісті қалай қалпына келтіретіні көрінсін. Анимация әр қадамның мәтінімен және дереккөздерімен сәйкес келуі, prefers-reduced-motion кезінде өшуі керек.",
} as const;

const TEXT = {
  ru: {
    title: "Промпты",
    kicker: "Прозрачность использования ИИ",
    lead: "Сайт построен тремя ИИ-инструментами, у каждого своя задача. Ниже по одному основному промпту на каждый.",
    grok: "Техническое задание",
    grokNote: "Файл TZ.md из проекта: структура сайта, роли, требования к литературе и запреты. Текст приведён без изменений.",
    chatgpt: "Визуальная часть",
    chatgptNote: "Промпт на иллюстрации и оформление.",
    claude: "Анимации",
    claudeNote: "Промпт на анимационную систему, в отредактированной формулировке.",
    original: "Текст промпта приведён на языке оригинала (русский).",
    back: "О проекте",
  },
  en: {
    title: "AI prompts",
    kicker: "Disclosure of AI use",
    lead: "Three AI tools built this site, each with its own job. Below is one main prompt for each.",
    grok: "Technical brief",
    grokNote: "TZ.md from the project: site structure, roles, literature requirements and prohibitions. Shown verbatim.",
    chatgpt: "Visuals",
    chatgptNote: "The prompt for illustrations and styling.",
    claude: "Animation",
    claudeNote: "The prompt for the animation system, in edited wording.",
    original: "The prompt is shown in its original language (Russian).",
    back: "About",
  },
  kk: {
    title: "Промпттар",
    kicker: "ЖИ пайдаланудың ашықтығы",
    lead: "Сайтты үш ЖИ құралы жасады, әрқайсысының өз міндеті бар. Төменде әрқайсысына бір негізгі промпт берілген.",
    grok: "Техникалық тапсырма",
    grokNote: "Жобадағы TZ.md файлы: сайт құрылымы, рөлдер, әдебиетке қойылатын талаптар және тыйымдар. Мәтін өзгеріссіз берілген.",
    chatgpt: "Визуалды бөлім",
    chatgptNote: "Иллюстрациялар мен безендіруге арналған промпт.",
    claude: "Анимациялар",
    claudeNote: "Анимациялық жүйеге арналған промпт, өңделген тұжырыммен.",
    original: "Промпт мәтіні түпнұсқа тілінде (орыс тілінде) берілген.",
    back: "Жоба туралы",
  },
} as const;

export function PromptsPage({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const tz = readPrompt("TZ.md");
  const prefix = localePrefix(locale);
  return (
    <SiteShell locale={locale} path="/prompts/">
      <p className="about-kicker">{t.kicker}</p>
      <h1>{t.title}</h1>
      <p className="about-lead">{t.lead}</p>

      <section className="about-card">
        <h2>1. Grok · {t.grok}</h2>
        <p>{t.grokNote}</p>
        {tz.intro && <pre className="prompt-text">{tz.intro}</pre>}
        <div className="prompt-list">
          {tz.sections.map((s, i) => (
            <details key={i} className="prompt-item">
              <summary>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </summary>
              <pre className="prompt-text">{s.body}</pre>
            </details>
          ))}
        </div>
      </section>

      <section className="about-card">
        <h2>2. ChatGPT · {t.chatgpt}</h2>
        <p>
          {t.chatgptNote}
          {locale !== "ru" ? " " + t.original : ""}
        </p>
        <pre className="prompt-text">{CHATGPT_PROMPT}</pre>
      </section>

      <section className="about-card">
        <h2>3. Claude · {t.claude}</h2>
        <p>{t.claudeNote}</p>
        <pre className="prompt-text">{CLAUDE_PROMPT[locale]}</pre>
      </section>

      <p className="about-disclaimer">
        <Link href={prefix + "/about/"}>← {t.back}</Link>
      </p>
    </SiteShell>
  );
}
