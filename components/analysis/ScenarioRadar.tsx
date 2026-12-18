import type { Locale, SavedScenario } from "@/lib/scoring/types";
import { getAnalysisCopy } from "./i18n";

interface ScenarioRadarProps {
  locale: Locale;
  scenarios: readonly SavedScenario[];
}

const SERIES_COLORS = ["#0f766e", "#b45309", "#1d4ed8", "#9333ea"];

export function ScenarioRadar({ locale, scenarios }: ScenarioRadarProps) {
  const copy = getAnalysisCopy(locale);
  const cx = 140;
  const cy = 125;
  const radius = 82;

  const axes = [
    { label: copy.axisOnTarget, angle: -Math.PI / 2 },
    { label: copy.axisSpecificity, angle: 0 },
    { label: copy.axisFrameshift, angle: Math.PI / 2 },
    { label: copy.axisHdr, angle: Math.PI },
  ];

  const point = (angle: number, frac: number) => ({
    x: cx + Math.cos(angle) * radius * frac,
    y: cy + Math.sin(angle) * radius * frac,
  });

  return (
    <figure className="flex flex-col items-center rounded border border-zinc-200 p-3 dark:border-zinc-800">
      <svg
        viewBox="0 0 280 250"
        className="h-60 w-full max-w-[280px]"
        role="img"
        aria-label={copy.radarCaption}
      >
        {[0.25, 0.5, 0.75, 1].map((ring) => {
          const pts = axes
            .map((a) => {
              const p = point(a.angle, ring);
              return p.x.toFixed(1) + "," + p.y.toFixed(1);
            })
            .join(" ");
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.18}
              strokeWidth={1}
            />
          );
        })}
        {axes.map((a) => {
          const end = point(a.angle, 1);
          const lbl = point(a.angle, 1.22);
          return (
            <g key={a.label}>
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="currentColor"
                strokeOpacity={0.25}
                strokeWidth={1}
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-current text-[10px] font-medium"
              >
                {a.label}
              </text>
            </g>
          );
        })}
        {scenarios.map((sc, idx) => {
          const vals = [
            sc.onTarget.score,
            sc.offTarget.aggregateSpecificity,
            sc.repair.frameshiftFraction,
            sc.repair.preciseHdrFraction,
          ];
          const pts = axes
            .map((a, i) => {
              const p = point(a.angle, Math.max(0.04, vals[i]));
              return p.x.toFixed(1) + "," + p.y.toFixed(1);
            })
            .join(" ");
          const color = SERIES_COLORS[idx % SERIES_COLORS.length];
          return (
            <polygon
              key={sc.id}
              points={pts}
              fill={color}
              fillOpacity={0.16}
              stroke={color}
              strokeWidth={2}
            />
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs">
        {scenarios.map((sc, idx) => (
          <span key={sc.id} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
              aria-hidden="true"
            />
            <span>{sc.name}</span>
          </span>
        ))}
      </div>
      <figcaption className="mt-1 text-center text-xs text-zinc-600 dark:text-zinc-400">
        {copy.radarCaption}
      </figcaption>
    </figure>
  );
}
