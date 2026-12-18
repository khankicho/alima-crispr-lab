/**
 * Illustrative on-target gRNA efficiency heuristic inspired by Rule Set 2.
 *
 * Primary source:
 *   Doench JG, Fusi N, Sullender M, et al. (2016)
 *   "Optimized sgRNA design to maximize activity and minimize off-target effects of CRISPR-Cas9"
 *   Nat Biotechnol 34:184-191. DOI: 10.1038/nbt.3437
 *
 * Important: This is a transparent, weighted educational heuristic that exposes each
 * sequence feature individually (GC content, positional nucleotide preferences,
 * poly-T termination motifs, scaffold/spacer secondary structure, and PAM match).
 * It is NOT the trained gradient-boosted regression tree from Doench et al. 2016
 * and must not be used for experimental design.
 */

import { CITATIONS } from "./citations";
import type {
  CitationRef,
  DeliveryMethod,
  NucleaseId,
  OnTargetFactor,
  OnTargetResult,
} from "./types";

const DNA_RE = /^[ACGT]+$/;

const CAS9_SCAFFOLD_STEM = "GTTTTAGAGCTA";
const CAS12A_DIRECT_REPEAT = "TAATTTCTACTAAGTGTAGAT";

/**
 * Positional preference table for the 5 PAM-proximal nucleotides (positions 16..20
 * for 3'-PAM Cas9 nucleases; mirrored to positions 1..5 for 5'-PAM Cas12a) plus
 * position 1 (5' G favors Pol III U6 initiation).
 * Signs follow qualitative trends reported in Doench et al. 2016 (10.1038/nbt.3437).
 */
const PROXIMAL_PREFS: readonly Record<string, number>[] = [
  { A: 0.05, C: 0.15, G: -0.15, T: -0.05 },
  { A: 0.0, C: 0.15, G: 0.1, T: -0.15 },
  { A: 0.15, C: 0.1, G: -0.05, T: -0.15 },
  { A: 0.05, C: 0.15, G: 0.1, T: -0.15 },
  { A: 0.1, C: -0.3, G: 0.3, T: -0.15 },
];

export function normalizeDna(seq: string): string {
  return seq.trim().toUpperCase().replace(/U/g, "T");
}

export function reverseComplement(seq: string): string {
  const comp: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };
  let out = "";
  for (let i = seq.length - 1; i >= 0; i--) {
    out += comp[seq[i]] ?? "N";
  }
  return out;
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function round4(x: number): number {
  return Math.round(x * 10000) / 10000;
}

/** Longest contiguous Watson-Crick stem between seqA and reverseComplement(seqB). */
function longestComplementaryStem(seqA: string, seqB: string): number {
  const rcB = reverseComplement(seqB);
  let best = 0;
  for (let i = 0; i < seqA.length; i++) {
    for (let j = 0; j < rcB.length; j++) {
      let k = 0;
      while (
        i + k < seqA.length &&
        j + k < rcB.length &&
        seqA[i + k] === rcB[j + k]
      ) {
        k++;
      }
      if (k > best) best = k;
    }
  }
  return best;
}

/** Longest self-complementary hairpin stem inside a single strand (requiring a >=3 nt loop). */
function longestHairpinStem(seq: string, minLoop = 3): number {
  const rc = reverseComplement(seq);
  const n = seq.length;
  let best = 0;
  for (let i = 0; i < n; i++) {
    for (let len = 4; i + len <= n; len++) {
      const sub = seq.slice(i, i + len);
      for (let j = i + len + minLoop; j + len <= n; j++) {
        const rcSlice = rc.slice(n - j - len, n - j);
        if (sub === rcSlice && len > best) {
          best = len;
        }
      }
    }
  }
  return best;
}

export function evaluatePamMatch(
  pam: string,
  nuclease: NucleaseId
): { subscore: number; status: "canonical" | "tolerated" | "mismatch"; expected: string } {
  const p = normalizeDna(pam);
  if (nuclease === "SpCas9" || nuclease === "SpCas9-HF1" || nuclease === "eSpCas9") {
    if (/^[ACGT]GG$/.test(p)) return { subscore: 1.0, status: "canonical", expected: "NGG" };
    if (/^[ACGT](AG|GA)$/.test(p)) return { subscore: 0.35, status: "tolerated", expected: "NGG" };
    return { subscore: 0.05, status: "mismatch", expected: "NGG" };
  }
  if (nuclease === "SaCas9") {
    if (/^[ACGT]{2}G[AG]{2}T$/.test(p)) {
      return { subscore: 1.0, status: "canonical", expected: "NNGRRT" };
    }
    if (/^[ACGT]{2}G[AG]{2}[ACGT]$/.test(p)) {
      return { subscore: 0.35, status: "tolerated", expected: "NNGRRT" };
    }
    return { subscore: 0.05, status: "mismatch", expected: "NNGRRT" };
  }
  if (/^TTT[ACG]$/.test(p)) return { subscore: 1.0, status: "canonical", expected: "TTTV" };
  if (/^(CTT|TCT|TTC)[ACG]$/.test(p)) {
    return { subscore: 0.35, status: "tolerated", expected: "TTTV" };
  }
  return { subscore: 0.05, status: "mismatch", expected: "TTTV" };
}

export interface OnTargetInput {
  spacer: string;
  pam?: string;
  nuclease?: NucleaseId;
  delivery?: DeliveryMethod;
}

/**
 * Computes an illustrative on-target efficiency score with per-factor breakdown.
 * Heuristic inspired by Rule Set 2 (Doench et al. 2016, DOI: 10.1038/nbt.3437).
 */
export function scoreOnTarget(input: OnTargetInput): OnTargetResult {
  const spacer = normalizeDna(input.spacer);
  if (spacer.length !== 20 || !DNA_RE.test(spacer)) {
    throw new Error(
      "Spacer must be exactly 20 DNA nucleotides (A, C, G, T; U is converted to T)."
    );
  }
  const nuclease: NucleaseId = input.nuclease ?? "SpCas9";
  const delivery: DeliveryMethod = input.delivery ?? "RNP";
  const pam = normalizeDna(
    input.pam ?? (nuclease === "Cas12a" ? "TTTA" : nuclease === "SaCas9" ? "AGGAAT" : "AGG")
  );

  // 1. GC content (optimal 40-60%)
  const gcCount = (spacer.match(/[GC]/g) ?? []).length;
  const gcFrac = gcCount / spacer.length;
  let gcSubscore = 1.0;
  if (gcFrac < 0.4) {
    gcSubscore = clamp01(1 - (0.4 - gcFrac) / 0.25);
  } else if (gcFrac > 0.6) {
    gcSubscore = clamp01(1 - (gcFrac - 0.6) / 0.25);
  }

  // 2. Positional nucleotide preferences (PAM-proximal 5 nt + 5' G)
  const is5PrimePam = nuclease === "Cas12a";
  const proximalBases = is5PrimePam
    ? spacer.slice(0, 5).split("").reverse()
    : spacer.slice(15, 20).split("");

  let rawPosSum = 0;
  let minPosSum = 0;
  let maxPosSum = 0;
  for (let i = 0; i < 5; i++) {
    const table = PROXIMAL_PREFS[i];
    rawPosSum += table[proximalBases[i]] ?? 0;
    const vals = Object.values(table);
    minPosSum += Math.min(...vals);
    maxPosSum += Math.max(...vals);
  }
  const fivePrimeBonus = spacer[0] === "G" ? 0.08 : 0;
  rawPosSum += fivePrimeBonus;
  maxPosSum += 0.08;
  const posSubscore = clamp01((rawPosSum - minPosSum) / (maxPosSum - minPosSum));

  // 3. Poly-T (TTTT) and homopolymer penalty
  const hasPolyT4 = /TTTT/.test(spacer);
  const hasPolyT3 = /TTT/.test(spacer);
  const hasPolyG4 = /GGGG/.test(spacer);
  let polyTSubscore = 1.0;
  let motifLabel = "none";
  if (hasPolyT4) {
    polyTSubscore = delivery === "RNP" ? 0.35 : 0.05;
    motifLabel = "TTTT";
  } else if (hasPolyG4) {
    polyTSubscore = 0.55;
    motifLabel = "GGGG";
  } else if (hasPolyT3) {
    polyTSubscore = 0.72;
    motifLabel = "TTT";
  }

  // 4. Secondary structure (self-hairpin + spacer-scaffold complementarity)
  const scaffoldRef =
    nuclease === "Cas12a" ? CAS12A_DIRECT_REPEAT : CAS9_SCAFFOLD_STEM;
  const selfStem = longestHairpinStem(spacer, 3);
  const scaffoldStem = longestComplementaryStem(spacer, scaffoldRef);
  const structSubscore = clamp01(
    1 - 0.16 * Math.max(0, selfStem - 3) - 0.16 * Math.max(0, scaffoldStem - 3)
  );

  // 5. PAM compatibility with selected nuclease
  const pamEval = evaluatePamMatch(pam, nuclease);

  const posSign = rawPosSum >= 0 ? "+" : "";

  const factors: OnTargetFactor[] = [
    {
      id: "gc_content",
      name: { en: "GC content (40–60% optimal)", ru: "GC-состав (оптимум 40–60%)", kk: "GC-құрамы (оңтайлысы 40–60%)" },
      rawValue: Math.round(gcFrac * 100) + "% (" + gcCount + "/20 nt)",
      subscore: round4(gcSubscore),
      weight: 0.28,
      contribution: round4(gcSubscore * 0.28),
      formula:
        "1.0 if 0.40 <= GC <= 0.60; else max(0, 1 - |GC - boundary| / 0.25)",
      explanation: {
        en: "Extreme GC (<40% or >60%) reduces Cas9 loading and R-loop stability in Doench et al. 2016.",
        ru: "Экстремальный GC (<40% или >60%) снижает стабильность R-петли и активность Cas9 (Doench et al. 2016).",
        kk: "Шекті GC (<40% немесе >60%) R-ілмектің тұрақтылығын және Cas9 белсенділігін төмендетеді (Doench et al. 2016).",
      },
    },
    {
      id: "positional_prefs",
      name: {
        en: "Positional nucleotide preferences",
        ru: "Позиционные предпочтения нуклеотидов",
        kk: "Нуклеотидтердің позициялық басымдықтары",
      },
      rawValue: "sum = " + posSign + rawPosSum.toFixed(2) + " (PAM-proximal: " + proximalBases.join("") + ")",
      subscore: round4(posSubscore),
      weight: 0.26,
      contribution: round4(posSubscore * 0.26),
      formula: "(sum(posWeights[PAM-proximal 5 nt] + 5'G_bonus) - min) / (max - min)",
      explanation: {
        en: "PAM-proximal bases strongly influence cleavage efficiency (e.g., G favored and C disfavored at position 20 immediately 5' of NGG).",
        ru: "Нуклеотиды у PAM сильно влияют на эффективность разреза (например, G предпочтителен, а C нежелателен в позиции 20 у NGG).",
        kk: "PAM жанындағы нуклеотидтер кесу тиімділігіне қатты әсер етеді (мысалы, NGG жанындағы 20-позицияда G қолайлы, ал C қолайсыз).",
      },
    },
    {
      id: "poly_t",
      name: {
        en: "Poly-T (TTTT) & homopolymer check",
        ru: "Проверка поли-T (TTTT) и гомополимеров",
        kk: "Поли-T (TTTT) және гомополимерлерді тексеру",
      },
      rawValue: motifLabel === "none" ? "No TTTT / GGGG motif" : "Detected " + motifLabel + " (" + delivery + ")",
      subscore: round4(polyTSubscore),
      weight: 0.2,
      contribution: round4(polyTSubscore * 0.2),
      formula:
        "TTTT -> 0.05 (plasmid/mRNA) or 0.35 (RNP); GGGG -> 0.55; TTT -> 0.72; else 1.0",
      explanation: {
        en: "Four consecutive T bases act as an RNA Polymerase III termination signal for U6/H1-driven sgRNAs; synthetic RNP delivery partially mitigates this.",
        ru: "Четыре T подряд служат терминатором РНК-полимеразы III для U6/H1-промоторов; доставка готового RNP частично снимает это ограничение.",
        kk: "Қатар тұрған төрт T U6/H1 промоторлары үшін РНҚ-полимераза III терминаторы болып табылады; дайын RNP жеткізу бұл шектеуді ішінара алып тастайды.",
      },
    },
    {
      id: "scaffold_structure",
      name: {
        en: "Spacer & scaffold secondary structure",
        ru: "Вторичная структура спейсера и scaffold",
        kk: "Спейсер мен scaffold-тың екіншілік құрылымы",
      },
      rawValue: "hairpin stem " + selfStem + " nt; scaffold-pairing " + scaffoldStem + " nt",
      subscore: round4(structSubscore),
      weight: 0.16,
      contribution: round4(structSubscore * 0.16),
      formula:
        "clamp(1 - 0.16 * max(0, hairpinStem - 3) - 0.16 * max(0, scaffoldStem - 3), 0, 1)",
      explanation: {
        en: "Self-complementary hairpins or base-pairing between the spacer and the tracrRNA scaffold disrupt the active guide conformation.",
        ru: "Самокомплементарные шпильки или спаривание спейсера с tracrRNA-scaffold нарушают активную конформацию гидовой РНК.",
        kk: "Өзіне-өзі комплементар шпилькалар немесе спейсердің tracrRNA-scaffold-пен жұптасуы гидтік РНҚ-ның белсенді конформациясын бұзады.",
      },
    },
    {
      id: "pam_compatibility",
      name: {
        en: "Nuclease PAM compatibility",
        ru: "Совместимость PAM с нуклеазой",
        kk: "PAM-ның нуклеазамен үйлесімділігі",
      },
      rawValue: pam + " vs " + pamEval.expected + " (" + pamEval.status + ")",
      subscore: round4(pamEval.subscore),
      weight: 0.1,
      contribution: round4(pamEval.subscore * 0.1),
      formula: "canonical PAM -> 1.0; tolerated non-canonical -> 0.35; mismatch -> 0.05",
      explanation: {
        en: "Target recognition requires a PAM compatible with the selected nuclease variant (NGG for SpCas9, NNGRRT for SaCas9, 5'-TTTV for Cas12a).",
        ru: "Распознавание мишени требует PAM, совместимого с выбранной нуклеазой (NGG для SpCas9, NNGRRT для SaCas9, 5'-TTTV для Cas12a).",
        kk: "Нысананы тану таңдалған нуклеазамен үйлесімді PAM-ды қажет етеді (SpCas9 үшін NGG, SaCas9 үшін NNGRRT, Cas12a үшін 5'-TTTV).",
      },
    },
  ];

  const totalScore = round4(
    clamp01(factors.reduce((acc, f) => acc + f.contribution, 0))
  );

  const citations: CitationRef[] = [CITATIONS.doench2016];
  if (nuclease === "SaCas9") citations.push(CITATIONS.ran2015);
  if (nuclease === "Cas12a") citations.push(CITATIONS.zetsche2015);

  return {
    spacer,
    pam,
    nuclease,
    score: totalScore,
    scorePercent: Math.round(totalScore * 1000) / 10,
    factors,
    formulaSummary: {
      en: "Score = 0.28*GC + 0.26*Positional + 0.20*PolyT + 0.16*Structure + 0.10*PAM. Illustrative heuristic inspired by Rule Set 2 (Doench et al. 2016, DOI: 10.1038/nbt.3437).",
      ru: "Скор = 0.28*GC + 0.26*Позиции + 0.20*Поли-T + 0.16*Структура + 0.10*PAM. Иллюстративная эвристика в духе Rule Set 2 (Doench et al. 2016, DOI: 10.1038/nbt.3437).",
      kk: "Скор = 0.28*GC + 0.26*Позициялар + 0.20*Поли-T + 0.16*Құрылым + 0.10*PAM. Rule Set 2 рухындағы иллюстративтік эвристика (Doench et al. 2016, DOI: 10.1038/nbt.3437).",
    },
    citations,
  };
}
