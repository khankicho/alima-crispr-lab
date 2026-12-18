import type { CitationRef, Locale } from "@/lib/scoring/types";
import { getAnalysisCopy } from "./i18n";

interface HowCalculatedProps {
  locale: Locale;
  formula: string;
  citations: readonly CitationRef[];
}

export function HowCalculated({ locale, formula, citations }: HowCalculatedProps) {
  const copy = getAnalysisCopy(locale);

  return (
    <details className="mt-4 rounded border border-zinc-300 bg-zinc-50 p-3 text-sm dark:border-zinc-700 dark:bg-zinc-900/50">
      <summary className="cursor-pointer font-medium text-zinc-900 dark:text-zinc-100">
        {copy.howCalculated}
      </summary>
      <div className="mt-3 space-y-2 text-zinc-700 dark:text-zinc-300">
        <p className="font-mono text-xs leading-relaxed break-words">{formula}</p>
        <div>
          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            {copy.sourcesLabel}
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs">
            {citations.map((c) => (
              <li key={c.id}>
                <span className="font-medium">{c.shortLabel}</span> — {c.journal}.{" "}
                <a
                  href={"https://doi.org/" + c.doi}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                >
                  DOI: {c.doi}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}
