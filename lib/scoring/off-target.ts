/**
 * Illustrative CFD-like (Cutting Frequency Determination) off-target scoring
 * and static reference sequence scanner.
 *
 * Primary sources:
 *   - Doench JG et al. (2016) Nat Biotechnol 34:184-191. DOI: 10.1038/nbt.3437
 *     (positional mismatch tolerance and PAM activity multipliers in CFD)
 *   - Kleinstiver BP et al. (2016) Nature 529:490-495. DOI: 10.1038/nature16526 (SpCas9-HF1)
 *   - Slaymaker IM et al. (2016) Science 351:84-88. DOI: 10.1126/science.aad5227 (eSpCas9)
 *
 * Important: Simplified educational reimplementation scanning a synthetic illustrative
 * sequence panel in data/offtarget-reference-sites.json. It does NOT scan the human
 * genome and must not be used for experimental design.
 */

import referencePanel from "../../data/offtarget-reference-sites.json" with { type: "json" };
import { CITATIONS } from "./citations";
import { normalizeDna } from "./on-target";
import type {
  CitationRef,
  NucleaseId,
  OffTargetHit,
  OffTargetScanResult,
  ReferenceSite,
} from "./types";

const DNA_RE = /^[ACGT]+$/;

/**
 * Positional mismatch survival weights ordered from PAM-distal (index 0 = pos 1)
 * to PAM-proximal seed (index 19 = pos 20) for 3'-PAM Cas9 nucleases.
 * For 5'-PAM Cas12a, the array is reversed so positions 1..8 form the seed.
 */
export const POSITIONAL_SURVIVAL_WEIGHTS: readonly number[] = [
  0.88, 0.85, 0.82, 0.78, 0.74, 0.7, 0.65, 0.6,
  0.52, 0.46, 0.4, 0.34,
  0.26, 0.22, 0.19, 0.16, 0.14, 0.12, 0.1, 0.08,
];

/**
 * Fidelity exponent applied to each per-mismatch survival factor.
 * Higher alpha => steeper mismatch penalty for engineered high-fidelity variants.
 */
export const NUCLEASE_FIDELITY_EXPONENT: Record<NucleaseId, number> = {
  SpCas9: 1.0,
  SaCas9: 1.0,
  Cas12a: 1.15,
  eSpCas9: 1.45,
  "SpCas9-HF1": 1.6,
};

function round4(x: number): number {
  return Math.round(x * 10000) / 10000;
}

/**
 * PAM activity multiplier inspired by Doench et al. 2016 (NGG=1.0, NAG=0.259, NGA=0.069).
 */
export function getPamActivityMultiplier(pam: string, nuclease: NucleaseId): number {
  const p = normalizeDna(pam);
  if (nuclease === "SpCas9" || nuclease === "SpCas9-HF1" || nuclease === "eSpCas9") {
    if (/^[ACGT]GG$/.test(p)) return 1.0;
    if (/^[ACGT]AG$/.test(p)) return 0.259;
    if (/^[ACGT]GA$/.test(p)) return 0.069;
    if (/^[ACGT](AA|CG|TG)$/.test(p)) return 0.02;
    return 0.01;
  }
  if (nuclease === "SaCas9") {
    if (/^[ACGT]{2}G[AG]{2}T$/.test(p)) return 1.0;
    if (/^[ACGT]{2}G[AG]{2}[ACGT]$/.test(p)) return 0.25;
    return 0.01;
  }
  if (/^TTT[ACG]$/.test(p)) return 1.0;
  if (/^(CTT|TCT|TTC)[ACG]$/.test(p)) return 0.15;
  return 0.01;
}

/**
 * Mismatch-type modifier: rG:dT wobble (spacer G vs target non-target A,
 * i.e. dT on the complementary target strand) is slightly more tolerated than transversions.
 */
function mismatchTypeFactor(spacerBase: string, targetNonTargetBase: string): number {
  if (
    (spacerBase === "G" && targetNonTargetBase === "A") ||
    (spacerBase === "T" && targetNonTargetBase === "C")
  ) {
    return 1.15;
  }
  const purines = new Set(["A", "G"]);
  if (purines.has(spacerBase) === purines.has(targetNonTargetBase)) {
    return 1.0;
  }
  return 0.9;
}

export interface CfdPairResult {
  mismatchCount: number;
  mismatchPositions: number[];
  seedMismatchCount: number;
  pamMultiplier: number;
  cfdScore: number;
}

/**
 * Computes a CFD-like pairwise cleavage score in [0, 1] between a 20-nt spacer
 * and a 20-nt candidate target site with its PAM.
 *
 * Formula: CFD = P(PAM) * prod_{i in mismatches} ( clamp(W[pos(i)] * M(type), 0.01, 0.95) ^ alpha )
 */
export function scoreCfdPair(
  spacerInput: string,
  targetInput: string,
  pamInput: string,
  nuclease: NucleaseId = "SpCas9"
): CfdPairResult {
  const spacer = normalizeDna(spacerInput);
  const target = normalizeDna(targetInput);
  if (spacer.length !== 20 || !DNA_RE.test(spacer)) {
    throw new Error("Spacer must be a 20-nt DNA sequence (A/C/G/T).");
  }
  if (target.length !== 20 || !DNA_RE.test(target)) {
    throw new Error("Target site must be a 20-nt DNA sequence (A/C/G/T).");
  }

  const is5PrimePam = nuclease === "Cas12a";
  const alpha = NUCLEASE_FIDELITY_EXPONENT[nuclease];
  const pamMultiplier = getPamActivityMultiplier(pamInput, nuclease);

  const mismatchPositions: number[] = [];
  let seedMismatchCount = 0;
  let product = pamMultiplier;

  for (let i = 0; i < 20; i++) {
    if (spacer[i] !== target[i]) {
      const pos1 = i + 1;
      mismatchPositions.push(pos1);
      const isSeed = is5PrimePam ? pos1 <= 8 : pos1 >= 13;
      if (isSeed) seedMismatchCount++;

      const weightIdx = is5PrimePam ? 19 - i : i;
      const baseWeight = POSITIONAL_SURVIVAL_WEIGHTS[weightIdx];
      const typed = Math.max(
        0.01,
        Math.min(0.95, baseWeight * mismatchTypeFactor(spacer[i], target[i]))
      );
      product *= Math.pow(typed, alpha);
    }
  }

  return {
    mismatchCount: mismatchPositions.length,
    mismatchPositions,
    seedMismatchCount,
    pamMultiplier: round4(pamMultiplier),
    cfdScore: round4(Math.max(0, Math.min(1, product))),
  };
}

export interface OffTargetScanInput {
  spacer: string;
  nuclease?: NucleaseId;
  maxMismatches?: number;
  sites?: readonly ReferenceSite[];
}

export function getDefaultReferenceSites(): readonly ReferenceSite[] {
  return referencePanel.sites as readonly ReferenceSite[];
}

export function getDefaultPresets() {
  return referencePanel.presets;
}

/**
 * Scans a static reference sequence panel for sites with <= maxMismatches (default 4)
 * mismatches against the query 20-nt spacer and ranks them by CFD-like score.
 */
export function scanOffTargets(input: OffTargetScanInput): OffTargetScanResult {
  const spacer = normalizeDna(input.spacer);
  if (spacer.length !== 20 || !DNA_RE.test(spacer)) {
    throw new Error("Spacer must be a 20-nt DNA sequence (A/C/G/T).");
  }
  const nuclease: NucleaseId = input.nuclease ?? "SpCas9";
  const maxMismatches = input.maxMismatches ?? 4;
  const sites = input.sites ?? getDefaultReferenceSites();

  const hits: OffTargetHit[] = [];
  const exactMatches: OffTargetHit[] = [];

  for (const site of sites) {
    const pair = scoreCfdPair(spacer, site.sequence, site.pam, nuclease);
    if (pair.mismatchCount === 0) {
      exactMatches.push({
        ...site,
        ...pair,
        isExactMatch: true,
      });
    } else if (pair.mismatchCount <= maxMismatches) {
      hits.push({
        ...site,
        ...pair,
        isExactMatch: false,
      });
    }
  }

  hits.sort((a, b) => b.cfdScore - a.cfdScore || a.mismatchCount - b.mismatchCount);

  const totalOffTargetCfd = round4(hits.reduce((sum, h) => sum + h.cfdScore, 0));
  const aggregateSpecificity = round4(1 / (1 + totalOffTargetCfd));

  const citations: CitationRef[] = [CITATIONS.doench2016];
  if (nuclease === "SpCas9-HF1") citations.push(CITATIONS.kleinstiver2016);
  if (nuclease === "eSpCas9") citations.push(CITATIONS.slaymaker2016);
  if (nuclease === "SaCas9") citations.push(CITATIONS.ran2015);
  if (nuclease === "Cas12a") citations.push(CITATIONS.zetsche2015);

  const alpha = NUCLEASE_FIDELITY_EXPONENT[nuclease];

  return {
    spacer,
    nuclease,
    maxMismatches,
    totalSitesScanned: sites.length,
    hits,
    exactMatches,
    aggregateSpecificity,
    totalOffTargetCfd,
    datasetIsSynthetic: Boolean(referencePanel.synthetic),
    datasetDisclaimer: referencePanel.disclaimer,
    formulaSummary: {
      en:
        "CFD_site = P(PAM) * prod((W[pos] * M_type)^alpha), where seed positions (13-20 for Cas9, 1-8 for Cas12a) carry weights 0.08-0.26 and alpha=" +
        alpha +
        ". Aggregate specificity = 1 / (1 + sum(CFD_site)). Inspired by Doench et al. 2016 (DOI: 10.1038/nbt.3437).",
      ru:
        "CFD_site = P(PAM) * prod((W[pos] * M_type)^alpha), где позиции seed-региона (13-20 для Cas9, 1-8 для Cas12a) имеют веса 0.08-0.26, а alpha=" +
        alpha +
        ". Сводная специфичность = 1 / (1 + sum(CFD_site)). По мотивам Doench et al. 2016 (DOI: 10.1038/nbt.3437).",
      kk:
        "CFD_site = P(PAM) * prod((W[pos] * M_type)^alpha), мұнда seed-аймақ позицияларының (Cas9 үшін 13-20, Cas12a үшін 1-8) салмағы 0.08-0.26, ал alpha=" +
        alpha +
        ". Жиынтық ерекшелік = 1 / (1 + sum(CFD_site)). Doench et al. 2016 негізінде (DOI: 10.1038/nbt.3437).",
    },
    citations,
  };
}
