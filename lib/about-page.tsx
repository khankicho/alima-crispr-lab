import { AUTHOR, PORTFOLIO_URL } from "./author";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { listDocs, localePrefix, type Locale } from "@/lib/content";
import { verifiedReferences } from "@/lib/references";

type Block = { id: string; title: string; body?: string[]; list?: string[]; todo?: string[]; listFirst?: boolean };

const TEXT = {
  ru: {
    title: "О проекте",
    kicker: "Экзаменационный проект · Клеточная биология и клеточные технологии · 2026–2027",
    topic: "Оценка эффективности и безопасности редактирования генома CRISPR/Cas9 на клеточном уровне с помощью технологий искусственного интеллекта",
    lead: "Интерактивный атлас, симуляция и панель анализа: как Cas9 находит мишень, режет ДНК, как клетка чинит разрыв и чем измеряют эффективность и безопасность правки. Каждое фактическое утверждение опирается на рецензируемый источник с проверенным DOI.",
    stats: ["источников с проверенным DOI", "из них 2021–2026", "глав теории", "кейсов применения", "шагов симуляции"],
    todo: "Заполняет команда",
    contents: "Содержание",
    disclaimer:
      "Модели в симуляции и анализе иллюстративные: это прозрачные эвристики по опубликованным работам, а не валидированный предиктор. Материалы только для обучения и не являются медицинской рекомендацией.",
    blocks: [
      {
        id: "relevance",
        title: "1. Научное обоснование",
        body: [
          "Актуальность. CRISPR/Cas9 перешёл из лаборатории в клинику: в 2024 году опубликованы результаты фазы 3 exa-cel при серповидноклеточной анемии и β-талассемии, идут испытания in vivo редактирования (NTLA-2001). При этом эффективность правки сильно зависит от последовательности гида, а безопасность определяется нецелевыми разрезами, крупными делециями и ответом клетки на двуцепочечный разрыв (p53). Для оценки этих рисков всё шире применяют модели машинного обучения.",
          "Исследуемый процесс: узнавание мишени комплексом Cas9–gRNA (PAM, seed, R-петля), двуцепочечный разрыв ДНК и его репарация путями NHEJ, MMEJ и HDR в клетке.",
          "Научная проблема: результаты редактирования трудно предсказать, а инструменты ИИ для оценки эффективности и off-target плохо переносятся между клеточными линиями. Студентам и исследователям не хватает наглядной модели, которая связывает молекулярный механизм с показателями эффективности и безопасности.",
        ],
      },
      {
        id: "aim",
        title: "Цель и задачи",
        body: [
          "Цель: создать интерактивный научно-образовательный ресурс, который визуализирует механизм CRISPR/Cas9 на клеточном и молекулярном уровнях и показывает, как опубликованные модели оценивают эффективность и безопасность правки. Визуализации создаются с помощью генеративного ИИ и проверяются по рецензируемым источникам.",
        ],
        list: [
          "проанализировать литературу о механизме Cas9, репарации разрывов, off-target и ИИ-моделях оценки редактирования;",
          "построить пошаговую интерактивную симуляцию из 8 этапов: клетка, ДНК, gRNA и PAM, связывание, разрез, репарация, результат, анализ;",
          "реализовать прозрачные расчёты по опубликованным эвристикам (Rule Set 2, CFD, модели исходов репарации) с объяснением каждого числа;",
          "проверить научную точность визуализаций и текстов, сверяя их с источниками, все DOI проверить через Crossref;",
          "описать опыт работы с инструментами ИИ: промпты, ошибки, исправления, ограничения.",
        ],
      },
      {
        id: "questions",
        title: "Исследовательские вопросы и гипотеза",
        listFirst: true,
        list: [
          "Какие клеточные и молекулярные факторы определяют эффективность и безопасность разреза Cas9?",
          "Насколько точно генеративный ИИ визуализирует механизм CRISPR/Cas9 и какие ошибки он допускает?",
          "Какие ИИ-модели используются для оценки эффективности и off-target и где проходят границы их применимости?",
        ],
        body: [
          "Гипотеза (рабочая формулировка): если визуализации, созданные генеративным ИИ, систематически сверять с рецензируемыми источниками и связать с опубликованными моделями оценки, интерактивная модель будет научно корректно отражать ключевые этапы редактирования и факторы его эффективности и безопасности. Без такой проверки ИИ воспроизводит характерные ошибки: неверную ориентацию цепей, сочинённые факты и источники без подтверждения.",
          "Новизна: модель объединяет визуализацию механизма, расчёт показателей по опубликованным эвристикам с раскрытой формулой и журнал проверки источников в одном открытом ресурсе на русском и английском языках.",
          "Практическая значимость: ресурс можно использовать на занятиях по клеточной биологии и генной инженерии, для самостоятельной подготовки и как пример проверки результатов генеративного ИИ.",
        ],
      },
      {
        id: "literature",
        title: "2. Поиск и анализ литературы",
        list: [
          "Проверка источников: метаданные каждого DOI сверены через Crossref API, клинические исследования через ClinicalTrials.gov. Основные журналы библиографии: Nature, Science, Nature Biotechnology, Cell, NEJM, Nature Medicine.",
          "Ключевые слова по темам библиографии: CRISPR-Cas9 mechanism, PAM recognition, R-loop, HNH RuvC cleavage, DSB repair NHEJ MMEJ HDR, off-target detection GUIDE-seq CIRCLE-seq, high-fidelity Cas9, sgRNA on-target efficiency prediction, deep learning CRISPR, base editing, prime editing, exa-cel, NTLA-2001.",
          "Критерии включения: рецензируемые статьи и обзоры, первичные публикации методов и клинических результатов, DOI подтверждается в Crossref, метаданные совпадают.",
          "Критерии исключения: источники без DOI или с несовпадающими метаданными, пресс-релизы и новости без первичных данных, утверждения, которые не удалось подтвердить.",
          "Тематические группы: механика Cas9, репарация, специфичность и off-target, ИИ/ML, клиника, сельское хозяйство, исследования, этика.",
        ],
        body: [
          "Сравнение и противоречия: модели эффективности гидов, обученные на одной клеточной линии, теряют точность на других; методы детекции off-target (GUIDE-seq, CIRCLE-seq, DISCOVER-seq) дают разные наборы сайтов. Высокоточные варианты Cas9 снижают off-target, но часть ранних вариантов теряла целевую активность при доставке RNP. Открытые вопросы: крупные делеции и хромосомные перестройки, которые плохо видны при коротком секвенировании, и перенос моделей на первичные клетки.",
        ],
        todo: ["в каких базах вы искали (PubMed, Scopus, Web of Science, Google Scholar…) и ваши точные поисковые запросы."],
      },
      {
        id: "methods",
        title: "3. Методы: ИИ-моделирование и визуализация (п. 3.1)",
        list: [
          "Платформа: Next.js и TypeScript, статический экспорт; анимации на Canvas 2D и WebGL (three.js); тексты в MDX со сносками на DOI.",
          "Этапы: техническое задание → литература и проверка DOI → тексты теории и кейсов → движок симуляции → панель анализа → визуальная доработка и анимации → проверка.",
          "Проверка научной точности: каждое утверждение со сноской на запись с verified: true; DOI сверяются с Crossref (название, авторы, журнал, год); автоматические тесты конечного автомата симуляции и расчётов; ручная сверка кадров анимации с описаниями в источниках.",
          "Исправление ошибок: утверждения без подтверждённого источника переписываются или удаляются, а не помечаются; ошибки визуализации исправляются в коде и повторно проверяются.",
          "Критерии выбора итоговой модели: соответствие источникам, читаемость на экране и на телефоне, работа без JavaScript для текстов, отключение анимации при prefers-reduced-motion.",
        ],
      },
      {
        id: "ai",
        title: "4. Опыт использования инструментов ИИ",
        list: [
          "Grok и ChatGPT (OpenAI): первая версия сайта, черновики текстов теории и кейсов, структура проекта.",
          "Claude (Anthropic): аудит проекта, новая анимационная система симуляции (Canvas 2D), 3D-модель ДНК на главной (three.js), анимации интерфейса, страница проекта.",
          "Цели: систематизация идей, формулировка поисковых запросов, визуализация молекулярных механизмов, моделирование процессов, разработка алгоритмов, редактирование текста.",
        ],
        body: [
          "Найденные ошибки ИИ и исправления. В журнале проверки литературы зафиксированы утверждения, которые ИИ сформулировал без подтверждённого источника: даты одобрения FDA для Casgevy и решение FDA по скоту PRLR-SLICK. Их переписали по проверенным публикациям или удалили. В старой схеме симуляции скаффолд gRNA был нарисован на стороне спейсера, удалённой от PAM, хотя 3′-конец спейсера и скаффолд находятся у PAM. В новой анимации это исправлено, а сканирование показывает, что спаривание идёт от PAM через seed.",
          "Преимущества: скорость прототипирования, генерация вариантов визуализации, помощь в поиске литературы и структурировании текста. Ограничения: ИИ уверенно выдаёт неподтверждённые факты и может придумать источник, путает ориентацию цепей и детали механизма, поэтому каждый результат требует сверки с первичными статьями.",
          "Академическая честность: использование ИИ раскрыто полностью; данные и DOI не выдумываются; тексты ИИ не публикуются без проверки; модели в симуляции названы иллюстративными, а не предсказательными.",
        ],
        todo: ["пример удачного и неудачного результата ИИ (скриншоты для отчёта и презентации)."],
      },
      {
        id: "team",
        title: "Авторы и материалы",
        list: ["Группа M1505-15, тема № 3. Магистранты: А. Асан, Б. Дайрабек, А. Асылхан, Т. Мырзатай."],
        todo: ["научный руководитель;", "ссылки на отчёт (DOCX) и презентацию в папке Google Drive."],
      },
    ] as Block[],
  },
  en: {
    title: "About the project",
    kicker: "Exam project · Cell Biology and Cell Technologies · 2026–2027",
    topic: "Cell-level assessment of the efficiency and safety of CRISPR/Cas9 genome editing using artificial intelligence technologies",
    lead: "An interactive atlas, simulation and analysis panel: how Cas9 finds its target, cuts DNA, how the cell repairs the break, and how editing efficiency and safety are measured. Every factual claim rests on a peer-reviewed source with a verified DOI.",
    stats: ["references with a verified DOI", "published 2021–2026", "theory chapters", "case studies", "simulation steps"],
    todo: "To be completed by the team",
    contents: "Contents",
    disclaimer:
      "The simulation and analysis models are illustrative: transparent heuristics based on published work, not a validated predictor. Educational use only; not medical advice.",
    blocks: [
      {
        id: "relevance",
        title: "1. Scientific rationale",
        body: [
          "Relevance. CRISPR/Cas9 has moved from the bench to the clinic: phase 3 results for exa-cel in sickle cell disease and β-thalassaemia were published in 2024, and in vivo editing (NTLA-2001) is in trials. Editing efficiency depends strongly on the guide sequence, and safety depends on off-target cuts, large deletions and the cell's response to a double-strand break (p53). Machine-learning models are increasingly used to assess these risks.",
          "Process studied: target recognition by the Cas9–gRNA complex (PAM, seed, R-loop), the DNA double-strand break and its repair by NHEJ, MMEJ and HDR in the cell.",
          "Scientific problem: editing outcomes are hard to predict, and AI tools for efficiency and off-target assessment transfer poorly between cell lines. Students and researchers lack a clear model linking the molecular mechanism to efficiency and safety measures.",
        ],
      },
      {
        id: "aim",
        title: "Aim and objectives",
        body: [
          "Aim: build an interactive scientific and educational resource that visualises the CRISPR/Cas9 mechanism at the cellular and molecular level and shows how published models assess editing efficiency and safety. Visualisations are created with generative AI and verified against peer-reviewed sources.",
        ],
        list: [
          "review the literature on the Cas9 mechanism, break repair, off-target effects and AI models for editing assessment;",
          "build an 8-step interactive simulation: cell, DNA, gRNA and PAM, binding, cut, repair, outcome, analysis;",
          "implement transparent calculations based on published heuristics (Rule Set 2, CFD, repair-outcome models) with every number explained;",
          "verify the scientific accuracy of visuals and texts against sources, checking every DOI via Crossref;",
          "document the experience with AI tools: prompts, errors, corrections, limitations.",
        ],
      },
      {
        id: "questions",
        title: "Research questions and hypothesis",
        listFirst: true,
        list: [
          "Which cellular and molecular factors determine the efficiency and safety of a Cas9 cut?",
          "How accurately does generative AI visualise the CRISPR/Cas9 mechanism, and what errors does it make?",
          "Which AI models are used to assess efficiency and off-target activity, and where are their limits?",
        ],
        body: [
          "Hypothesis (working wording): if visuals made with generative AI are systematically checked against peer-reviewed sources and linked to published assessment models, the interactive model will correctly represent the key editing steps and the factors behind efficiency and safety. Without such checks AI reproduces typical errors: wrong strand orientation, invented facts and unsupported sources.",
          "Novelty: one open resource in English and Russian combines a visualisation of the mechanism, scores from published heuristics with their formulas shown, and a source-verification log.",
          "Practical significance: the resource can be used in cell biology and genetic engineering classes, for self-study, and as a worked example of checking generative-AI output.",
        ],
      },
      {
        id: "literature",
        title: "2. Literature search and analysis",
        list: [
          "Source checks: metadata for every DOI matched via the Crossref API, clinical trials via ClinicalTrials.gov. Main journals in the bibliography: Nature, Science, Nature Biotechnology, Cell, NEJM, Nature Medicine.",
          "Keywords by bibliography topic: CRISPR-Cas9 mechanism, PAM recognition, R-loop, HNH RuvC cleavage, DSB repair NHEJ MMEJ HDR, off-target detection GUIDE-seq CIRCLE-seq, high-fidelity Cas9, sgRNA on-target efficiency prediction, deep learning CRISPR, base editing, prime editing, exa-cel, NTLA-2001.",
          "Inclusion: peer-reviewed articles and reviews, primary method and clinical reports, DOI confirmed in Crossref with matching metadata.",
          "Exclusion: sources without a DOI or with mismatching metadata, press releases and news without primary data, claims that could not be confirmed.",
          "Thematic groups: Cas9 mechanics, repair, specificity and off-target, AI/ML, clinic, agriculture, research, ethics.",
        ],
        body: [
          "Comparison and contradictions: guide-efficiency models trained on one cell line lose accuracy on others; off-target detection methods (GUIDE-seq, CIRCLE-seq, DISCOVER-seq) return different site sets. High-fidelity Cas9 variants reduce off-target cutting, but some early variants lost on-target activity when delivered as RNP. Open questions: large deletions and chromosomal rearrangements that short-read sequencing misses, and transferring models to primary cells.",
        ],
        todo: ["which search databases you used (PubMed, Scopus, Web of Science, Google Scholar…) and your exact search queries."],
      },
      {
        id: "methods",
        title: "3. Methods: AI-assisted modelling and visualisation (3.1)",
        list: [
          "Platform: Next.js and TypeScript with static export; animations in Canvas 2D and WebGL (three.js); texts in MDX with DOI footnotes.",
          "Stages: brief → literature and DOI checks → theory and case texts → simulation engine → analysis panel → visual design and animation → verification.",
          "Accuracy checks: every claim footnoted to a record with verified: true; DOIs matched against Crossref (title, authors, journal, year); automated tests for the simulation state machine and scoring; manual comparison of animation frames with descriptions in the sources.",
          "Error correction: claims without a confirmed source are rewritten or removed, not flagged; visual errors are fixed in code and checked again.",
          "Final-model criteria: agreement with sources, legibility on desktop and phone, texts readable without JavaScript, animation off under prefers-reduced-motion.",
        ],
      },
      {
        id: "ai",
        title: "4. Experience in using AI tools",
        list: [
          "Grok and ChatGPT (OpenAI): first version of the site, drafts of theory and case texts, project structure.",
          "Claude (Anthropic): project audit, new simulation animation system (Canvas 2D), 3D DNA model on the home page (three.js), interface animation, this project page.",
          "Purposes: organising ideas, writing search queries, visualising molecular mechanisms, modelling processes, building algorithms, editing text.",
        ],
        body: [
          "AI errors found and fixed. The literature-check log records claims that AI wrote without a confirmed source: FDA approval dates for Casgevy and an FDA decision on PRLR-SLICK cattle. They were rewritten from verified publications or removed. The old simulation diagram drew the gRNA scaffold on the PAM-distal side of the spacer, although the spacer's 3′ end and the scaffold sit next to the PAM. The new animation fixes this, and the scan shows pairing growing from the PAM through the seed.",
          "Advantages: fast prototyping, many visual variants, help with literature search and text structure. Limitations: AI states unconfirmed facts with confidence and can invent sources, confuses strand orientation and mechanistic details, so every result needs checking against primary papers.",
          "Academic integrity: AI use is fully disclosed; no data or DOIs are invented; AI text is not published unchecked; the simulation models are labelled illustrative, not predictive.",
        ],
        todo: ["one successful and one unsuccessful AI result (screenshots for the report and slides)."],
      },
      {
        id: "team",
        title: "Authors and materials",
        list: ["Group M1505-15, topic 3. Master's students: A. Asan, B. Dairabek, A. Asylkhan, T. Myrzatai."],
        todo: ["supervisor;", "links to the report (DOCX) and slides in the Google Drive folder."],
      },
    ] as Block[],
  },
} as const;

export function AuthorCard({ locale }: { locale: Locale }) {
  return (
    <div className="author-card">
      <div className="author-avatar" aria-hidden="true">
        {AUTHOR.name[locale]
          .split(" ")
          .map((w) => w[0])
          .join("")}
      </div>
      <div>
        <p className="author-kicker">{locale === "ru" ? "Разработка сайта" : "Developed by"}</p>
        <p className="author-name">
          {AUTHOR.name[locale]}{" "}
          <a className="author-tg" href={AUTHOR.telegram} target="_blank" rel="noopener">
            {AUTHOR.handle}
          </a>
        </p>
        <p className="author-role">{AUTHOR.role[locale]}</p>
        <p className="author-links">
          <a href={"mailto:" + AUTHOR.email}>{AUTHOR.email}</a>
          <a href={AUTHOR.telegram} target="_blank" rel="noopener">
            Telegram
          </a>
          {PORTFOLIO_URL && (
            <a href={PORTFOLIO_URL} target="_blank" rel="noopener">
              {locale === "ru" ? "Портфолио" : "Portfolio"}
            </a>
          )}
        </p>
      </div>
    </div>
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  const t = TEXT[locale];
  const refs = verifiedReferences();
  const recent = refs.filter((r) => r.year >= 2021).length;
  const stats = [refs.length, recent, listDocs("theory", locale).length, listDocs("applications", locale).length, 8];
  const prefix = localePrefix(locale);
  return (
    <SiteShell locale={locale} path="/about/">
      <p className="about-kicker">{t.kicker}</p>
      <h1>{t.title}</h1>
      <p className="about-topic">{t.topic}</p>
      <p className="about-lead">{t.lead}</p>
      <section className="about-stats" aria-label={t.title}>
        {stats.map((n, i) => (
          <div key={i} className="about-stat">
            <strong data-count={n}>{n}</strong>
            <span>{t.stats[i]}</span>
          </div>
        ))}
      </section>
      <nav className="about-toc" aria-label={t.contents}>
        {t.blocks.map((b) => (
          <a key={b.id} href={"#" + b.id}>
            {b.title}
          </a>
        ))}
      </nav>
      {t.blocks.map((b) => (
        <section key={b.id} id={b.id} className="about-card">
          <h2>{b.title}</h2>
          {!b.listFirst && b.body?.map((p, i) => <p key={i}>{p}</p>)}
          {b.list && (
            <ul>
              {b.list.map((li, i) => (
                <li key={i}>{li}</li>
              ))}
            </ul>
          )}
          {b.listFirst && b.body?.map((p, i) => <p key={i}>{p}</p>)}
          {b.id === "ai" && (
            <p>
              <Link className="about-cta" href={prefix + "/prompts/"}>
                {locale === "ru" ? "Все промпты, которые использовались в проекте →" : "Every prompt used in the project →"}
              </Link>
            </p>
          )}
          {b.id === "team" && <AuthorCard locale={locale} />}
          {b.todo && (
            <div className="about-todo">
              <b>{t.todo}</b>
              <ul>
                {b.todo.map((li, i) => (
                  <li key={i}>{li}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ))}
      <p className="about-disclaimer">
        {t.disclaimer}{" "}
        <Link href={prefix + "/references/"}>{locale === "ru" ? "Литература →" : "References →"}</Link>
      </p>
    </SiteShell>
  );
}
