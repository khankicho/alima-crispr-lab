/**
 * Shared TypeScript types for CRISPR AI Lab illustrative scoring & analysis models.
 * Aligned with TZ.md sections 5 and 6; zero runtime dependencies on UI or simulation modules.
 */

export type Locale = "en" | "ru" | "kk";

export interface LocalizedText {
  en: string;
  ru: string;
  kk?: string;
}

/** Text for the locale; Kazakh falls back to Russian. */
export function lt(t: LocalizedText, locale: Locale): string {
  return locale === "kk" ? (t.kk ?? t.ru) : t[locale];
}

export type NucleaseId = "SpCas9" | "SpCas9-HF1" | "eSpCas9" | "SaCas9" | "Cas12a";

export type DeliveryMethod = "RNP" | "plasmid" | "mRNA+LNP";

export type CellCyclePhase = "G0" | "G1" | "S" | "G2" | "M";

export type CellType = "dividing" | "postmitotic";

export interface CitationRef {
  id: string;
  shortLabel: string;
  authors: string;
  year: number;
  title: string;
  journal: string;
  doi: string;
  verifiedViaCrossref: true;
}

export interface AnalysisParams {
  /** 20-nt protospacer / gRNA spacer, 5'->3' uppercase DNA (T for U). */
  spacer: string;
  /** PAM sequence (e.g. "AGG" for SpCas9, "AGGAAT" for SaCas9, "TTTA" for Cas12a). */
  pam: string;
  /** Optional 20-nt sequence immediately 5' of the spacer (used for microhomology detection). */
  leftFlank?: string;
  /** Optional 20-nt sequence immediately 3' of the spacer (used for microhomology detection). */
  rightFlank?: string;
  nuclease: NucleaseId;
  delivery: DeliveryMethod;
  hasDonor: boolean;
  cellCyclePhase: CellCyclePhase;
  cellType: CellType;
  /** Number of simultaneous target loci (1 = single edit, >=2 = multiplexing). */
  multiplexTargets?: number;
  /** Deterministic PRNG seed for the stochastic repair-outcome model. */
  seed?: number;
}

export interface OnTargetFactor {
  id: string;
  name: LocalizedText;
  /** Raw measured metric (e.g. GC fraction 0.55, mismatch count, etc.). */
  rawValue: string;
  /** Normalized factor subscore in [0, 1]. */
  subscore: number;
  /** Relative weight in the combined heuristic score. */
  weight: number;
  /** Weighted contribution = subscore * weight. */
  contribution: number;
  formula: string;
  explanation: LocalizedText;
}

export interface OnTargetResult {
  spacer: string;
  pam: string;
  nuclease: NucleaseId;
  /** Combined illustrative score in [0, 1]. */
  score: number;
  /** Combined illustrative score on a 0..100 scale. */
  scorePercent: number;
  factors: OnTargetFactor[];
  formulaSummary: LocalizedText;
  citations: CitationRef[];
}

export interface ReferenceSite {
  id: string;
  sequence: string;
  pam: string;
  locusLabel: string;
  regionKind:
    | "synthetic-coding-like"
    | "synthetic-intronic-like"
    | "synthetic-intergenic-like";
  synthetic: boolean;
}

export interface OffTargetHit {
  id: string;
  sequence: string;
  pam: string;
  locusLabel: string;
  regionKind: ReferenceSite["regionKind"];
  synthetic: boolean;
  mismatchCount: number;
  /** 1-based positions from 5' end of the 20-nt spacer where mismatches occur. */
  mismatchPositions: number[];
  /** Number of mismatches falling inside the nuclease's seed region. */
  seedMismatchCount: number;
  /** CFD-like pairwise cleavage score in [0, 1]. */
  cfdScore: number;
  /** PAM activity multiplier applied in the CFD-like product. */
  pamMultiplier: number;
  /** Exact 0-mismatch match to the query spacer. */
  isExactMatch: boolean;
}

export interface OffTargetScanResult {
  spacer: string;
  nuclease: NucleaseId;
  maxMismatches: number;
  totalSitesScanned: number;
  /** Sites with 1..maxMismatches mismatches, sorted by descending cfdScore. */
  hits: OffTargetHit[];
  /** Exact 0-mismatch reference sites found in the panel, if any. */
  exactMatches: OffTargetHit[];
  /** Aggregate specificity index = 1 / (1 + sum(offTargetCfd)), in (0, 1]. */
  aggregateSpecificity: number;
  /** Sum of CFD-like scores across off-target hits (1..maxMismatches). */
  totalOffTargetCfd: number;
  datasetIsSynthetic: boolean;
  datasetDisclaimer: LocalizedText;
  formulaSummary: LocalizedText;
  citations: CitationRef[];
}

export interface MicrohomologyMotif {
  deletionLength: number;
  sequence: string;
  gcFraction: number;
  score: number;
}

export interface RepairOutcomeAllele {
  id: string;
  label: string;
  category: "NHEJ-ins" | "NHEJ-del" | "MMEJ-del" | "HDR";
  /** Net length change in nucleotides (+1, -1, -7, 0 for HDR). */
  deltaLength: number;
  frameshift: boolean;
  count: number;
  frequency: number;
  microhomology?: string;
}

export interface RepairOutcomeResult {
  seed: number;
  numTrials: number;
  nuclease: NucleaseId;
  cutContext: {
    leftOfCut: string;
    rightOfCut: string;
  };
  pathwayShares: {
    NHEJ: number;
    MMEJ: number;
    HDR: number;
  };
  frameshiftFraction: number;
  preciseHdrFraction: number;
  microhomologies: MicrohomologyMotif[];
  outcomes: RepairOutcomeAllele[];
  simplifiedDisclaimer: LocalizedText;
  formulaSummary: LocalizedText;
  citations: CitationRef[];
}

export type SafetyLevel = "high" | "moderate" | "info";

export interface SafetyWarning {
  id:
    | "p53-response"
    | "large-deletions"
    | "multiplex-translocations"
    | "cas9-immunogenicity"
    | "mitotic-toxicity";
  level: SafetyLevel;
  title: LocalizedText;
  summary: LocalizedText;
  triggeredBy: string[];
  citations: CitationRef[];
}

export interface CellularSafetyResult {
  warnings: SafetyWarning[];
  formulaSummary: LocalizedText;
  citations: CitationRef[];
}

export interface SavedScenario {
  id: string;
  name: string;
  savedAt: string;
  params: AnalysisParams;
  onTarget: OnTargetResult;
  offTarget: OffTargetScanResult;
  repair: RepairOutcomeResult;
  safety: CellularSafetyResult;
}
