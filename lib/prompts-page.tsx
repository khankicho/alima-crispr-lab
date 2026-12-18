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

const CLAUDE = {
  ru: [
    ["Аудит и анимации", "Посмотри проект в папке CRISPR-AI-Lab: над ним уже работали Grok и ChatGPT, но результат не нравится. Нужны сильные, красивые анимации, и в целом посмотри, что можно улучшить."],
    ["Инструменты", "Установи на компьютер все библиотеки, которые нужны для такого сайта (3D, анимации)."],
    ["Выбор подхода", "Решение автора: 3D (three.js) на главной странице, Canvas 2D в симуляции."],
    ["Сверка с заданием", "Продолжай дизайн. Вот задание экзамена: проверь, чего на сайте не хватает по требованиям."],
    ["Резервная копия", "Сделай полную копию файлов проекта и продолжай работу."],
    ["Иллюстрации и схемы", "Картинки повторяются: нужны свои иллюстрации. Схемы выглядят сыро, добавь графики."],
    ["Авторство и промпты", "Добавь подпись developed by @qoyasal Alima Assylkhan и раздел с использованными промптами."],
    ["Единый стиль", "Главный экран и вкладки оформлены по-разному. Сделай везде один тёмный стиль, как на главной."],
    ["Публикация", "Выложи сайт на GitHub и Vercel под адресом вроде alima-crispr-lab.vercel.app."],
    ["3D-галерея", "Живая 3D-модель только одна. Сделай живыми все 6 слайдов галереи."],
    ["Соответствие теме", "Слайд с томатами не относится к теме 3. Замени его на сцену проверки клеток: on-target и off-target."],
    ["Финальная чистка", "Почини ссылки с ошибкой 404, убери жёлтые плашки (это учебный проект), добавь промпты и ссылку на Google Drive."],
  ],
  en: [
    ["Audit and animation", "Look at the CRISPR-AI-Lab folder: Grok and ChatGPT already worked on it, but I don't like the result. I need strong, beautiful animations; see what else you can improve."],
    ["Tooling", "Install on the computer every library this kind of site needs (3D, animation)."],
    ["Approach", "Author's decision: 3D (three.js) on the home page, Canvas 2D in the simulation."],
    ["Exam check", "Keep going with the design. Here is the exam brief: check what the site still lacks."],
    ["Backup", "Make a full copy of the project files and keep working."],
    ["Images and diagrams", "Images repeat, so make original illustrations. The diagrams look raw; add better graphics."],
    ["Credit and prompts", "Add the credit 'developed by @qoyasal Alima Assylkhan' and a section with the prompts that were used."],
    ["One style", "The home screen and the other tabs look different. Use one dark style everywhere, like the home page."],
    ["Publishing", "Publish the site to GitHub and Vercel under an address like alima-crispr-lab.vercel.app."],
    ["3D gallery", "Only one 3D model is live. Make all 6 gallery slides live."],
    ["Topic fit", "The tomato slide is off topic 3. Replace it with a cell-check scene: on-target vs off-target."],
    ["Final cleanup", "Fix links that return 404, remove the yellow banners (it is a student project), add the prompts and the Google Drive link."],
  ],
} as const;

const TEXT = {
  ru: {
    title: "Промпты и работа с ИИ",
    kicker: "Прозрачность использования ИИ",
    lead: "Здесь собраны запросы, по которым ИИ-инструменты строили этот сайт: основное техническое задание для Grok и ChatGPT, запросы на проверку литературы и запросы к Claude при редизайне. Тексты заданий приведены без изменений.",
    s1: "1. Главный промпт: техническое задание (Grok, ChatGPT)",
    s1note: "Файл TZ.md из проекта. ИИ получил его целиком и работал по ролям: SciWriter, BiblioCheck, SimEngine, ModelAnalyst, UXBuilder, GateKeeper.",
    s2: "2. Уточняющие запросы: проверка литературы",
    s2note: "Файл requests-to-biblio.md: запросы к роли BiblioCheck и итог по каждому. Здесь видно, как исправлялись ошибки ИИ.",
    s3: "3. Запросы к Claude (Anthropic): анимации и дизайн",
    s3note: "Запросы автора в чате по редизайну, по смыслу, в отредактированной формулировке.",
    design: "Принципы составления промптов",
    designList: [
      "Роль и зона ответственности: ИИ работал как набор ролей (автор текстов, проверка библиографии, движок симуляции, аналитик, интерфейс, приёмка), у каждой свой результат.",
      "Приоритеты и запреты прямо в задании: сначала контент и данные, потом симуляция, потом интерфейс; нельзя выдумывать данные, DOI и результаты.",
      "Проверяемый критерий готовности (Definition of Done): что именно должно быть сделано и как это проверить.",
      "Источник истины: каждое утверждение должно ссылаться на запись с подтверждённым DOI, иначе его переписывают или удаляют.",
    ],
    stages: "Этапы правки промптов",
    stagesList: [
      "Исходный запрос: сделать научно-образовательный сайт о CRISPR (первая версия была «обёрткой» без содержания).",
      "Уточнение 1: техническое задание с ролями, структурой сайта, требованиями к литературе и запретами (раздел 1 ниже).",
      "Уточнение 2: адресные запросы к проверке литературы по каждому неподтверждённому утверждению (раздел 2).",
      "Уточнение 3: запросы к Claude по визуальной части, анимациям и сверке с заданием экзамена (раздел 3).",
    ],
    open: "Показать",
    back: "О проекте",
  },
  en: {
    title: "AI prompts",
    kicker: "Disclosure of AI use",
    lead: "The requests that AI tools used to build this site: the main brief given to Grok and ChatGPT, the literature-check requests, and the requests to Claude during the redesign. The briefs are shown verbatim (in Russian, as written).",
    s1: "1. Main prompt: the technical brief (Grok, ChatGPT)",
    s1note: "TZ.md from the project. The AI received it in full and worked in roles: SciWriter, BiblioCheck, SimEngine, ModelAnalyst, UXBuilder, GateKeeper.",
    s2: "2. Follow-up requests: literature check",
    s2note: "requests-to-biblio.md: requests to the BiblioCheck role and how each was resolved. It shows how AI errors were corrected.",
    s3: "3. Requests to Claude (Anthropic): animation and design",
    s3note: "The author's chat requests for the redesign, in edited wording that keeps their meaning.",
    design: "Prompt design principles",
    designList: [
      "Roles and ownership: the AI worked as a set of roles (writer, bibliography check, simulation engine, analyst, interface, acceptance), each with its own output.",
      "Priorities and prohibitions in the brief: content and data first, then simulation, then interface; no invented data, DOIs or results.",
      "A testable Definition of Done: what must be delivered and how to check it.",
      "A source of truth: every claim must cite a record with a verified DOI, otherwise it is rewritten or removed.",
    ],
    stages: "Stages of prompt refinement",
    stagesList: [
      "Initial request: build a scientific and educational CRISPR site (the first version was a shell without content).",
      "Refinement 1: the technical brief with roles, site structure, literature requirements and prohibitions (section 1 below).",
      "Refinement 2: targeted requests to the literature check for each unconfirmed claim (section 2).",
      "Refinement 3: requests to Claude on visuals, animation and checking against the exam brief (section 3).",
    ],
    open: "Show",
    back: "About",
  },
} as const;

export function PromptsPage({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const tz = readPrompt("TZ.md");
  const biblio = readPrompt("requests-to-biblio.md");
  const prefix = localePrefix(locale);
  return (
    <SiteShell locale={locale} path="/prompts/">
      <p className="about-kicker">{t.kicker}</p>
      <h1>{t.title}</h1>
      <p className="about-lead">{t.lead}</p>

      <section className="about-card">
        <h2>{t.design}</h2>
        <ul>
          {t.designList.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
        <h2>{t.stages}</h2>
        <ol>
          {t.stagesList.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ol>
      </section>

      <section className="about-card">
        <h2>{t.s1}</h2>
        <p>{t.s1note}</p>
        {tz.intro && <pre className="prompt-text">{tz.intro}</pre>}
        <div className="prompt-list">
          {tz.sections.map((s, i) => (
            <details key={i} className="prompt-item" open={i === 0}>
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
        <h2>{t.s2}</h2>
        <p>{t.s2note}</p>
        <pre className="prompt-text">{[biblio.intro, ...biblio.sections.map((s) => "## " + s.title + "\n" + s.body)].join("\n\n")}</pre>
      </section>

      <section className="about-card">
        <h2>{t.s3}</h2>
        <p>{t.s3note}</p>
        <ol className="prompt-chat">
          {CLAUDE[locale].map(([k, v], i) => (
            <li key={i}>
              <b>{k}</b>
              <q>{v}</q>
            </li>
          ))}
        </ol>
      </section>
      <p className="about-disclaimer">
        <Link href={prefix + "/about/"}>← {t.back}</Link>
      </p>
    </SiteShell>
  );
}
