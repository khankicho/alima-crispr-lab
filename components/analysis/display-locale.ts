/**
 * Display-only localization of labels produced by lib/scoring.
 *
 * The scoring functions emit language-neutral or English labels (allele names,
 * safety trigger tags, raw factor values, synthetic locus labels). This module
 * renders them in the page locale without changing any computed value.
 * Sources of the underlying heuristics are documented in lib/scoring docstrings.
 */
import type {
  Locale,
  RepairOutcomeAllele,
} from "@/lib/scoring/types";

/** Allele label for the repair-outcome histogram. English keeps the engine label. */
export function formatAlleleLabel(o: RepairOutcomeAllele, locale: Locale): string {
  if (locale !== "ru") return o.label;
  const sign = o.deltaLength > 0 ? "+" : o.deltaLength < 0 ? "−" : "";
  const bp = Math.abs(o.deltaLength) + " п.н.";
  switch (o.category) {
    case "HDR":
      return "Точная правка HDR (0 п.н.)";
    case "NHEJ-ins": {
      const cut = /\(([ACGTU]), NHEJ\)/.exec(o.label);
      return "+" + bp + " (" + (cut ? cut[1] + ", " : "") + "NHEJ)";
    }
    case "NHEJ-del":
      return "−" + bp + " (NHEJ)";
    case "MMEJ-del":
      return o.microhomology
        ? "−" + bp + " (MMEJ, микрогомология: " + o.microhomology + ")"
        : "−" + bp + " (alt-EJ)";
    default:
      return sign + bp;
  }
}

const TRIGGER_RU: ReadonlyArray<[RegExp, string]> = [
  [/^DSB-inducing nuclease \((.+)\)$/, "нуклеаза, вносящая DSB ($1)"],
  [/^dividing cells \(selection pressure for p53-deficient clones\)$/, "делящиеся клетки (отбор клонов с нарушенным p53)"],
  [/^HDR donor enabled \(p53 arrests edited cells and lowers HDR yield\)$/, "включён донор HDR (p53 останавливает отредактированные клетки и снижает выход HDR)"],
  [/^multiplexing \((\d+) simultaneous DSBs\)$/, "мультиплексирование ($1 одновременных DSB)"],
  [/^DSB repair at target locus$/, "репарация DSB в целевом локусе"],
  [/^plasmid delivery \(prolonged nuclease expression & re-cutting\)$/, "доставка плазмидой (длительная экспрессия нуклеазы и повторные разрезы)"],
  [/^dividing cells \(resection across S\/G2\)$/, "делящиеся клетки (резекция в S/G2)"],
  [/^multiplexTargets = 1 \(single-locus mode\)$/, "число мишеней = 1 (одна мишень)"],
  [/^multiplexTargets = (\d+)$/, "число мишеней = $1"],
  [/^nuclease = (.+)$/, "нуклеаза = $1"],
  [/^delivery = (.+)$/, "доставка = $1"],
  [/^cellType = dividing$/, "тип клеток = делящиеся"],
  [/^cellType = postmitotic$/, "тип клеток = постмитотические"],
  [/^cellType = (.+)$/, "тип клеток = $1"],
  [/^cellCyclePhase = (.+)$/, "фаза клеточного цикла = $1"],
];

/** Safety "triggered by" tags in the page locale. Unknown tags pass through unchanged. */
export function formatTrigger(tag: string, locale: Locale): string {
  if (locale !== "ru") return tag;
  for (const [re, ru] of TRIGGER_RU) {
    if (re.test(tag)) return tag.replace(re, ru);
  }
  return tag;
}

/** On-target factor raw value in the page locale. */
export function formatRawValue(raw: string, locale: Locale): string {
  if (locale !== "ru") return raw;
  return raw
    .replace(/\/20 nt\)/, "/20 нт)")
    .replace(/^sum = /, "сумма = ")
    .replace("PAM-proximal:", "у PAM:")
    .replace("No TTTT / GGGG motif", "нет мотива TTTT / GGGG")
    .replace(/^Detected /, "обнаружен ")
    .replace("hairpin stem", "стебель шпильки")
    .replace("scaffold-pairing", "спаривание со scaffold")
    .replace(/(\d) nt\b/g, "$1 нт");
}

const LOCUS_RU: ReadonlyArray<[string, string]> = [
  ["synthetic on-target reference", "синтетический референс on-target"],
  ["synthetic Cas12a reference", "синтетический референс Cas12a"],
  ["synthetic unrelated background", "синтетический неродственный фон"],
  ["synthetic coding-like", "синтетический, похож на кодирующий"],
  ["synthetic intronic-like", "синтетический, похож на интронный"],
  ["synthetic intergenic-like", "синтетический, похож на межгенный"],
  ["non-canonical", "неканонический"],
];

/** Synthetic locus label in the page locale. */
export function formatLocusLabel(label: string, locale: Locale): string {
  if (locale !== "ru") return label;
  let out = label;
  for (const [en, ru] of LOCUS_RU) out = out.split(en).join(ru);
  return out;
}

export function formatSeedMismatch(seedCount: number, locale: Locale): string {
  return locale === "ru" ? seedCount + " в seed" : seedCount + " seed";
}
