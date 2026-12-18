/**
 * Visual summary for the analysis panel, in the site's paper palette.
 * Display only: every number comes from the same scoring results shown in the tables.
 */
import type { Locale, OffTargetHit, OnTargetFactor, RepairOutcomeAllele } from "@/lib/scoring/types";
import { pick } from "@/lib/i18n";
import { lt } from "@/lib/scoring/types";
import { formatAlleleLabel } from "./display-locale";

const INDIGO = "#3730a3";
const MOSS = "#3f6b4a";
const OCHRE = "#b7791f";

export const PATHWAY_COLORS = {
  NHEJ: INDIGO,
  MMEJ: OCHRE,
  HDR: MOSS,
} as const;

/** Compact label for the histogram axis; the full label stays in the list below and in the bar tooltip. */
function shortAlleleLabel(o: RepairOutcomeAllele, locale: Locale): string {
  const T = (en: string, ru: string, kk: string) => pick(locale, { en, ru, kk });
  const n = Math.abs(o.deltaLength);
  const unit = T("bp", "п.н.", "н.ж.");
  if (o.category === "HDR") return "HDR 0 " + unit;
  if (o.category === "NHEJ-ins") return "+" + n + " " + unit + " NHEJ";
  if (o.category === "NHEJ-del") return "−" + n + " " + unit + " NHEJ";
  if (o.category === "MMEJ-del") return "−" + n + " " + unit + (o.microhomology ? " MMEJ" : " alt-EJ");
  return (o.deltaLength > 0 ? "+" : "−") + n + " " + unit;
}

function vizColor(category: RepairOutcomeAllele["category"]): string {
  if (category === "HDR") return "#34d399";
  if (category === "MMEJ-del") return "#fbbf24";
  return "#818cf8";
}


const card = "viz-card";

interface SummaryProps {
  locale: Locale;
  scorePercent: number;
  specificity: number;
  pathways: { NHEJ: number; MMEJ: number; HDR: number };
}

const VIZ = { NHEJ: "#818cf8", MMEJ: "#fbbf24", HDR: "#34d399" } as const;

/** Large score dial plus specificity and repair-pathway cards. */
export function ScoreSummary({ locale, scorePercent, specificity, pathways }: SummaryProps) {
  const T = (en: string, ru: string, kk: string) => pick(locale, { en, ru, kk });
  const r = 54;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, scorePercent / 100));
  const spec = Math.max(0, Math.min(1, specificity));
  // donut for repair pathways
  const dr = 40;
  const dc = 2 * Math.PI * dr;
  let acc = 0;
  return (
    <section aria-label={T("Results summary", "Сводка результатов", "Нәтижелер жиынтығы")} className="viz-summary grid gap-4 md:grid-cols-3">
      <div className={card + " flex items-center gap-4"}>
        <svg viewBox="0 0 140 140" className="h-32 w-32 shrink-0" role="img" aria-label={(T("On-target score ", "Скор on-target ", "On-target скоры ")) + scorePercent.toFixed(1) + " / 100"}>
          <defs>
            <linearGradient id="viz-gauge" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2dd4bf" />
              <stop offset="0.6" stopColor="#38bdf8" />
              <stop offset="1" stopColor="#f59e0b" />
            </linearGradient>
            <filter id="viz-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {Array.from({ length: 40 }, (_, i) => {
            const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
            const on = i / 40 < frac;
            return (
              <line
                key={i}
                x1={70 + Math.cos(a) * 66}
                y1={70 + Math.sin(a) * 66}
                x2={70 + Math.cos(a) * (i % 5 ? 63 : 60)}
                y2={70 + Math.sin(a) * (i % 5 ? 63 : 60)}
                stroke={on ? "#5eead4" : "rgb(148 197 255 / 0.25)"}
                strokeWidth="1.4"
              />
            );
          })}
          <circle cx="70" cy="70" r={r} fill="rgb(8 20 34 / 0.6)" stroke="rgb(148 197 255 / 0.14)" strokeWidth="10" />
          <circle
            className="viz-gauge-arc"
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke="url(#viz-gauge)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${(c * frac).toFixed(2)} ${c.toFixed(2)}`}
            transform="rotate(-90 70 70)"
            filter="url(#viz-glow)"
          />
          <text x="70" y="70" textAnchor="middle" fontSize="30" fontWeight="700" fill="#f1f5f9">
            {scorePercent.toFixed(1)}
          </text>
          <text x="70" y="89" textAnchor="middle" fontSize="11" fill="#94a3b8" letterSpacing="1">
            / 100
          </text>
        </svg>
        <div>
          <p className="viz-kicker">{T("On-target", "On-target", "On-target")}</p>
          <p className="viz-title">{T("Efficiency", "Эффективность", "Тиімділік")}</p>
          <p className="viz-note">{T("Illustrative score from the factors below.", "Иллюстративный скор по факторам ниже.", "Төмендегі факторлар бойынша иллюстративтік скор.")}</p>
        </div>
      </div>

      <div className={card}>
        <p className="viz-kicker">{T("Aggregate specificity", "Сводная специфичность", "Жиынтық ерекшелік")}</p>
        <p className="viz-big">
          {(spec * 100).toFixed(1)}
          <small>%</small>
        </p>
        <div className="viz-meter" aria-hidden="true">
          <span style={{ width: `${(spec * 100).toFixed(2)}%` }} />
        </div>
        <div className="viz-scale" aria-hidden="true">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>

      <div className={card + " flex items-center gap-4"}>
        <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0" role="img" aria-label={`NHEJ ${(pathways.NHEJ * 100).toFixed(1)}%, MMEJ ${(pathways.MMEJ * 100).toFixed(1)}%, HDR ${(pathways.HDR * 100).toFixed(1)}%`}>
          <circle cx="50" cy="50" r={dr} fill="none" stroke="rgb(148 197 255 / 0.12)" strokeWidth="14" />
          {(["NHEJ", "MMEJ", "HDR"] as const).map((k) => {
            const len = pathways[k] * dc;
            const el = (
              <circle
                key={k}
                cx="50"
                cy="50"
                r={dr}
                fill="none"
                stroke={VIZ[k]}
                strokeWidth="14"
                strokeDasharray={`${Math.max(0, len - 1.5).toFixed(2)} ${dc.toFixed(2)}`}
                strokeDashoffset={(-acc).toFixed(2)}
                transform="rotate(-90 50 50)"
                style={{ filter: `drop-shadow(0 0 3px ${VIZ[k]})` }}
              />
            );
            acc += len;
            return el;
          })}
          <text x="50" y="47" textAnchor="middle" fontSize="9" fill="#94a3b8" letterSpacing="0.8">
            {T("PATHS", "ПУТИ", "ЖОЛДАР")}
          </text>
          <text x="50" y="60" textAnchor="middle" fontSize="9" fill="#94a3b8" letterSpacing="0.8">
            DSB
          </text>
        </svg>
        <ul className="w-full space-y-1.5 text-sm">
          <li className="viz-kicker mb-2">{T("Repair pathways", "Пути репарации", "Репарация жолдары")}</li>
          {(["NHEJ", "MMEJ", "HDR"] as const).map((k) => (
            <li key={k} className="flex items-center justify-between gap-2 text-slate-200">
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: VIZ[k], boxShadow: `0 0 8px ${VIZ[k]}` }} aria-hidden="true" />
                {k}
              </span>
              <span className="font-mono">{(pathways[k] * 100).toFixed(1)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** One bar per on-target factor: filled part is its weighted contribution, track is its weight. */
export function FactorBars({ locale, factors }: { locale: Locale; factors: readonly OnTargetFactor[] }) {
  const T = (en: string, ru: string, kk: string) => pick(locale, { en, ru, kk });
  const maxWeight = Math.max(...factors.map((f) => f.weight), 0.01);
  return (
    <figure className="viz-panel mt-4" data-testid="factor-bars">
      <figcaption className="viz-kicker">
        {T("Contribution of each factor to the score, in points out of 100", "Вклад каждого фактора в скор, в пунктах из 100", "Әр фактордың скорға үлесі, 100 ұпайдан")}
      </figcaption>
      <ul className="mt-4 space-y-3.5">
        {factors.map((f) => (
          <li key={f.id} className="grid gap-1 sm:grid-cols-[minmax(0,15rem)_1fr_auto] sm:items-center sm:gap-3">
            <span className="text-sm text-slate-200">{lt(f.name, locale)}</span>
            <span className="viz-bar" aria-hidden="true">
              <span className="viz-bar-max" style={{ width: `${(f.weight / maxWeight) * 100}%` }} />
              <span className="viz-bar-fill" style={{ width: `${(Math.max(0, f.contribution) / maxWeight) * 100}%` }} />
            </span>
            <span className="font-mono text-xs text-slate-300">
              {(f.contribution * 100).toFixed(1)} / {(f.weight * 100).toFixed(0)}
            </span>
          </li>
        ))}
      </ul>
      <p className="viz-note mt-3">
        {T(
          "The glowing bar is the factor's contribution; the dashed outline is its maximum weight.",
          "Светящаяся полоса — вклад фактора, пунктирная рамка — его максимальный вес.",
          "Жарқыраған жолақ — фактордың үлесі, үзік жиек — оның ең үлкен салмағы.",
        )}
      </p>
    </figure>
  );
}

/** Mismatch map: one row per off-target site, 20 spacer positions plus the PAM, CFD-like score as a bar. */
export function MismatchMap({ locale, hits }: { locale: Locale; hits: readonly OffTargetHit[] }) {
  const T = (en: string, ru: string, kk: string) => pick(locale, { en, ru, kk });
  const rows = hits.slice(0, 12);
  if (rows.length === 0) return null;
  return (
    <figure className="viz-panel mt-4" data-testid="mismatch-map">
      <figcaption className="viz-kicker">
        {T("Mismatch map: spacer positions 1–20 (5′→3′) and PAM", "Карта мисматчей: позиции 1–20 спейсера (5′→3′) и PAM", "Мисматчтар картасы: спейсердің 1–20 позициялары (5′→3′) және PAM")}
      </figcaption>
      <div className="viz-mm" role="img" aria-label={T("Mismatch positions for each off-target site", "Позиции мисматчей для каждого off-target сайта", "Әр off-target сайт үшін мисматч позициялары")}>
        <div className="viz-mm-row viz-mm-head" aria-hidden="true">
          {Array.from({ length: 20 }, (_, i) => (
            <span key={i}>{i + 1 === 1 || (i + 1) % 5 === 0 ? i + 1 : ""}</span>
          ))}
          <span className="pam">PAM</span>
          <span className="cfd">CFD</span>
        </div>
        {rows.map((h) => (
          <div key={h.id} className="viz-mm-row">
            {Array.from({ length: 20 }, (_, i) => {
              const mm = h.mismatchPositions.includes(i + 1);
              return (
                <span key={i} className={mm ? "cell mm" : "cell"} title={(mm ? (T("mismatch", "мисматч", "мисматч")) : "match") + " · " + (i + 1) + " · " + h.sequence[i]}>
                  {h.sequence[i]}
                </span>
              );
            })}
            <span className="pam">{h.pam}</span>
            <span className="cfd">
              <i style={{ width: `${Math.max(2, h.cfdScore * 100).toFixed(1)}%` }} />
              <b>{h.cfdScore.toFixed(2)}</b>
            </span>
          </div>
        ))}
      </div>
      <p className="viz-note mt-3">
        {T(
          "Red cells are mismatches to the guide. The closer to the PAM, the more a mismatch lowers cutting.",
          "Красные клетки — несовпадения с гидом. Чем ближе к PAM, тем сильнее мисматч снижает разрез.",
          "Қызыл ұяшықтар — гидпен сәйкессіздіктер. PAM-ға неғұрлым жақын болса, мисматч кесуді соғұрлым көбірек төмендетеді.",
        )}
      </p>
    </figure>
  );
}

/** Vertical allele histogram. Bar height is scaled to the most frequent allele shown. */
export function AlleleHistogram({
  locale,
  outcomes,
  numTrials,
}: {
  locale: Locale;
  outcomes: readonly RepairOutcomeAllele[];
  numTrials: number;
}) {
  const T = (en: string, ru: string, kk: string) => pick(locale, { en, ru, kk });
  const shown = outcomes.slice(0, 10);
  const max = Math.max(...shown.map((o) => o.frequency), 0.0001);
  return (
    <figure className="viz-panel mt-5" data-testid="allele-histogram">
      <figcaption className="viz-kicker">
        {T("Allele histogram", "Гистограмма аллелей", "Аллельдер гистограммасы")}
      </figcaption>
      <div className="viz-hist mt-3 flex items-end gap-2 overflow-x-auto pb-0" role="list" aria-label={T("Allele frequencies", "Частоты аллелей", "Аллельдер жиілігі")}>
        {shown.map((o) => {
          const pct = o.frequency * 100;
          const h = Math.max(2, (o.frequency / max) * 150);
          return (
            <div key={o.id} role="listitem" className="flex min-w-[4.5rem] flex-1 flex-col items-center justify-end">
              <span className="mb-1 font-mono text-[11px] text-slate-200">{pct.toFixed(1)}%</span>
              <div
                className="viz-hist-bar w-full max-w-[3.25rem] rounded-t-md"
                style={{ height: `${h.toFixed(1)}px`, background: `linear-gradient(180deg, ${vizColor(o.category)}, ${vizColor(o.category)}33)`, boxShadow: `0 0 18px -4px ${vizColor(o.category)}` }}
                title={`${formatAlleleLabel(o, locale)}: ${pct.toFixed(1)}% (${o.count}/${numTrials})`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {shown.map((o) => (
          <div key={o.id} className="min-w-[4.5rem] flex-1 pt-1 text-center font-mono text-[10px] leading-tight text-slate-400">
            {shortAlleleLabel(o, locale)}
          </div>
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
        <li className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: VIZ.NHEJ, boxShadow: `0 0 8px ${VIZ.NHEJ}` }} aria-hidden="true" />NHEJ</li>
        <li className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: VIZ.MMEJ, boxShadow: `0 0 8px ${VIZ.MMEJ}` }} aria-hidden="true" />MMEJ</li>
        <li className="inline-flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: VIZ.HDR, boxShadow: `0 0 8px ${VIZ.HDR}` }} aria-hidden="true" />HDR</li>
      </ul>
    </figure>
  );
}
