# CRISPR AI Lab

Developed by [@qoyasaI](https://t.me/qoyasaI) Alima Assylkhan — магистрант по биологии (Cell Biology and Cell Technologies, 2026–2027).

Научно-образовательный ресурс о редактировании генома CRISPR/Cas9: теория, кейсы применения, иллюстративная симуляция и панель анализа. Техническое задание — в `TZ.md`.

Стек: Next.js (App Router) + TypeScript + Tailwind CSS. Контент — MDX, все страницы статически пререндерятся (`output: "export"`, результат в `out/`). Контент есть в HTML и читается без JavaScript.

Английская версия живёт в корне (`/theory/`), русская — под `/ru/` (`/ru/theory/`). У каждой языка свой корневой layout в группах маршрутов `app/(en)` и `app/(ru)`, поэтому `<html lang>` равен `en` или `ru`.

## Страницы

| Маршрут | Содержание |
|---|---|
| `/` | Главная: что это и три точки входа (симуляция, теория, применение) |
| `/simulation` | Пошаговая иллюстративная симуляция |
| `/theory`, `/theory/<slug>/` | Теория, шесть подразделов |
| `/applications`, `/applications/<slug>/` | Кейсы применения |
| `/analysis` | Методы оценки эффективности и безопасности |
| `/references` | Библиография с DOI; фильтры по теме и году — статические страницы `/references/topic/<topic>/` и `/references/year/<year>/` |
| `/glossary` | Термины с перекрёстными ссылками |
| `/search` | Локальный поиск по теории, кейсам и глоссарию; без JavaScript показывает полный список страниц |
| `/about` | Методология, источники, дисклеймеры, лицензия |

Те же маршруты есть под `/ru/`. На всех страницах, кроме главной, есть хлебные крошки, в шапке — сквозная навигация, поиск и переключатель языка.

## Команды

```bash
npm install
npm run dev
npm run build    # результат в out/
npm run verify   # проверяет каждый DOI из data/references.json через api.crossref.org
```

Перед `dev` и `build` скрипт `scripts/bibliography.mjs` записывает `public/references.bib` и `public/references.ris` из записей `data/references.json` с `verified: true`.

## Структура и ответственные

| Путь | Что там | Кто отвечает |
|---|---|---|
| `app/(en)/`, `app/(ru)/ru/` | Маршруты обеих языковых версий | UXBuilder |
| `components/site-shell.tsx`, `components/breadcrumbs.tsx`, `components/search-box.tsx` | Навигация, хлебные крошки, поиск | UXBuilder |
| `lib/content.ts`, `lib/load-doc.tsx`, `lib/pages.tsx`, `mdx-components.tsx` | Загрузка и сборка MDX при билде | UXBuilder |
| `lib/search.ts`, `lib/search-page.tsx` | Индекс локального поиска | UXBuilder |
| `lib/glossary.ts`, `lib/glossary-data.json`, `lib/glossary-page.tsx` | Глоссарий | UXBuilder |
| `lib/references.ts`, `lib/references-page.tsx`, `scripts/bibliography.mjs` | Страница литературы, фильтры, экспорт BibTeX/RIS | UXBuilder |
| `content/theory/` | Теория, MDX: `en/<slug>.mdx`, `ru/<slug>.mdx` | SciWriter |
| `content/applications/` | Кейсы применения, MDX: `en/<slug>.mdx`, `ru/<slug>.mdx` | SciWriter |
| `data/references.json` | Библиография; на сайт попадают только записи с `verified: true` | BiblioCheck |
| `components/simulation/` | Движок пошаговой симуляции | SimEngine |
| `components/analysis/`, `lib/scoring/` | Панель анализа и скоринг | ModelAnalyst |
| Приёмка, тесты, деплой на Vercel | — | GateKeeper |

## Источники данных

- Библиография: `data/references.json`. Каждая запись проверена через Crossref (`verified`, `checked_at`); ответы Crossref кэшируются в `data/crossref-cache/`.
- Сноски в MDX оформлены как `[^n]` и ссылаются на DOI. Сноски ставятся только на записи, прошедшие проверку BiblioCheck.
- Глоссарий: определения — дословные цитаты предложений со сносками из файлов теории. У каждой статьи глоссария указана исходная страница и записи литературы, на которые ссылалось это предложение.
- Реестр клинических исследований: кэш ответов clinicaltrials.gov в `data/clinicaltrials-cache/`.

## Дисклеймер

Модель в симуляции и анализе иллюстративная и основана на опубликованных эвристиках. Это не валидированный предиктор, её нельзя использовать для планирования экспериментов. Материалы только образовательные и не являются медицинской рекомендацией.

## MDX

Страницы документов: `app/(en)/theory/[slug]/`, `app/(en)/applications/[slug]/` и русские аналоги. `generateStaticParams` берёт slug из файлов в `content/`. Формат frontmatter описан в `content/README.md`.
