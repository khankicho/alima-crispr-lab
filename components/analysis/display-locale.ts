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
  if (locale === "kk") return formatAlleleLabelKk(o);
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

function formatAlleleLabelKk(o: RepairOutcomeAllele): string {
  const sign = o.deltaLength > 0 ? "+" : o.deltaLength < 0 ? "−" : "";
  const bp = Math.abs(o.deltaLength) + " н.ж.";
  switch (o.category) {
    case "HDR":
      return "Дәл HDR өзгерісі (0 н.ж.)";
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

const TRIGGER_KK: ReadonlyArray<[RegExp, string]> = [
  [/^DSB-inducing nuclease \((.+)\)$/, "DSB түзетін нуклеаза ($1)"],
  [/^dividing cells \(selection pressure for p53-deficient clones\)$/, "бөлінетін жасушалар (p53 бұзылған клондардың сұрыпталуы)"],
  [/^HDR donor enabled \(p53 arrests edited cells and lowers HDR yield\)$/, "HDR доноры қосулы (p53 редакцияланған жасушаларды тоқтатып, HDR шығымын төмендетеді)"],
  [/^multiplexing \((\d+) simultaneous DSBs\)$/, "мультиплекстеу ($1 бір мезгілдегі DSB)"],
  [/^DSB repair at target locus$/, "нысаналы локустағы DSB репарациясы"],
  [/^plasmid delivery \(prolonged nuclease expression & re-cutting\)$/, "плазмидамен жеткізу (нуклеазаның ұзақ экспрессиясы және қайта кесу)"],
  [/^dividing cells \(resection across S\/G2\)$/, "бөлінетін жасушалар (S/G2 кезіндегі резекция)"],
  [/^multiplexTargets = 1 \(single-locus mode\)$/, "нысаналар саны = 1 (бір нысана)"],
  [/^multiplexTargets = (\d+)$/, "нысаналар саны = $1"],
  [/^nuclease = (.+)$/, "нуклеаза = $1"],
  [/^delivery = (.+)$/, "жеткізу = $1"],
  [/^cellType = dividing$/, "жасуша түрі = бөлінетін"],
  [/^cellType = postmitotic$/, "жасуша түрі = постмитоздық"],
  [/^cellType = (.+)$/, "жасуша түрі = $1"],
  [/^cellCyclePhase = (.+)$/, "жасуша циклінің фазасы = $1"],
];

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
  if (locale === "en") return tag;
  for (const [re, ru] of locale === "kk" ? TRIGGER_KK : TRIGGER_RU) {
    if (re.test(tag)) return tag.replace(re, ru);
  }
  return tag;
}

/** On-target factor raw value in the page locale. */
export function formatRawValue(raw: string, locale: Locale): string {
  if (locale === "kk")
    return raw
      .replace(/\/20 nt\)/, "/20 нт)")
      .replace(/^sum = /, "қосынды = ")
      .replace("PAM-proximal:", "PAM жанында:")
      .replace("No TTTT / GGGG motif", "TTTT / GGGG мотиві жоқ")
      .replace(/^Detected /, "табылды: ")
      .replace("hairpin stem", "шпилька сабағы")
      .replace("scaffold-pairing", "scaffold-пен жұптасу")
      .replace(/(\d) nt\b/g, "$1 нт");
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

const LOCUS_KK: ReadonlyArray<[string, string]> = [
  ["synthetic on-target reference", "синтетикалық on-target референсі"],
  ["synthetic Cas12a reference", "синтетикалық Cas12a референсі"],
  ["synthetic unrelated background", "синтетикалық туыс емес фон"],
  ["synthetic coding-like", "синтетикалық, кодтаушыға ұқсас"],
  ["synthetic intronic-like", "синтетикалық, интронға ұқсас"],
  ["synthetic intergenic-like", "синтетикалық, гендер арасындағыға ұқсас"],
  ["non-canonical", "канондық емес"],
];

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
  if (locale === "en") return label;
  let out = label;
  for (const [en, ru] of locale === "kk" ? LOCUS_KK : LOCUS_RU) out = out.split(en).join(ru);
  return out;
}

export function formatSeedMismatch(seedCount: number, locale: Locale): string {
  return locale === "ru" ? seedCount + " в seed" : locale === "kk" ? "seed-те " + seedCount : seedCount + " seed";
}
