/**
 * SimEngine data model for the step-by-step CRISPR simulation (TZ.md, section 5).
 *
 * Conventions
 * - All sequences are written 5'->3' and use DNA letters (T, never U).
 * - Coordinates are 0-based offsets into the plus (reference) strand, end-exclusive.
 * - The "protospacer" is the 20 nt stretch of the target locus that equals the gRNA spacer
 *   (written on the strand that has the same sequence as the spacer).
 * - The "target strand" is the strand complementary to the spacer; HNH cuts it.
 *   The "non-target strand" carries the protospacer sequence and the PAM; RuvC cuts it.
 */

export type Nucleotide = "A" | "C" | "G" | "T";

/** Uppercase DNA sequence, 5'->3'. Validated at runtime by the sequence helpers. */
export type DnaSequence = string;

export type Strand = "plus" | "minus";

/** PAM notation symbols: A/C/G/T, N = any, R = A|G, Y = C|T, V = A|C|G. */
export type PamSymbol = Nucleotide | "N" | "R" | "Y" | "V";

export type NucleaseId = "SpCas9" | "SpCas9-HF1" | "eSpCas9" | "SaCas9" | "Cas12a";

export type CutGeometry =
  | { kind: "blunt"; /** Distance in nt from the PAM-proximal end of the protospacer to the cut. */ offsetFromPamProximalEnd: number }
  | {
      kind: "staggered";
      /** Cut on the non-target strand, nt from the PAM-proximal end of the protospacer. */
      nonTargetFromPamDistalEnd: number;
      /** Cut on the target strand, nt from the PAM-proximal end of the protospacer. */
      targetFromPamDistalEnd: number;
    };

export interface NucleaseSpec {
  id: NucleaseId;
  /** PAM pattern read 5'->3' on the non-target strand. */
  pamPattern: string;
  /** Where the PAM sits relative to the protospacer on the non-target strand. */
  pamSide: "3prime" | "5prime";
  /** Canonical spacer length in nt (the simulation input is always 20 nt, see TZ section 5). */
  canonicalSpacerLength: number;
  cut: CutGeometry;
  /** Nuclease domain that cuts the strand complementary to the spacer. */
  targetStrandNuclease: "HNH" | "RuvC";
  /** Nuclease domain that cuts the non-target strand. */
  nonTargetStrandNuclease: "RuvC";
}

export interface PamSite {
  nuclease: NucleaseId;
  /** Strand of the locus that carries the protospacer sequence (same as the spacer). */
  protospacerStrand: Strand;
  /** Plus-strand coordinates of the protospacer. */
  protospacerStart: number;
  protospacerEnd: number;
  /** Plus-strand coordinates of the PAM. */
  pamStart: number;
  pamEnd: number;
  /** PAM bases read 5'->3' on the protospacer strand. */
  pamSequence: DnaSequence;
  /** Plus-strand coordinate of the cut on the plus strand (between bases i-1 and i). */
  plusStrandCut: number;
  /** Plus-strand coordinate of the cut on the minus strand. Equals plusStrandCut for blunt cuts. */
  minusStrandCut: number;
}

export interface GuideRna {
  /** Spacer, 20 nt, 5'->3', RNA written with T for U. */
  spacer: DnaSequence;
  /** Scaffold part: tracrRNA-derived for Cas9 guides, the direct repeat for Cas12a. */
  scaffoldKind: "tracrRNA-scaffold" | "cas12a-direct-repeat";
  nuclease: NucleaseId;
}

export type DeliveryMethod = "RNP" | "plasmid" | "mRNA+LNP";
export type CellCyclePhase = "G0" | "G1" | "S" | "G2" | "M";
export type CellType = "dividing" | "postmitotic";
export type RepairPath = "NHEJ" | "MMEJ" | "HDR";

export interface ExperimentParameters {
  /** User-entered 20 nt target (spacer) sequence. */
  targetSpacer: DnaSequence;
  /** Locus searched for the spacer and its PAM. */
  locus: DnaSequence;
  nuclease: NucleaseId;
  delivery: DeliveryMethod;
  donorPresent: boolean;
  cellCyclePhase: CellCyclePhase;
  cellType: CellType;
}

export type SimulationStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type StepKey =
  | "cell-and-nucleus"
  | "dna"
  | "grna"
  | "cas9-binding"
  | "cut"
  | "repair"
  | "outcome"
  | "analysis";

export type PlaybackStatus = "idle" | "playing" | "paused" | "finished";

export interface SimulationState {
  step: SimulationStep;
  /** Repair path chosen by the user at the step 6 fork. Null until chosen. */
  repairPath: RepairPath | null;
  playback: PlaybackStatus;
  /** Playback speed multiplier, 0.25 to 4. */
  speed: number;
  /** Progress through the current step while playing, 0..1. */
  stepProgress: number;
  parameters: ExperimentParameters;
  /** PAM sites of the current spacer in the current locus for the current nuclease. */
  pamSites: PamSite[];
  /** Index into pamSites of the site being edited, or null when none was found. */
  selectedSite: number | null;
  /** True once the user moved past step 8 into the analysis panel. */
  exitedToAnalysis: boolean;
}

/**
 * Text slots for each step: the "what happens" panel (2-4 paragraphs),
 * key molecules and footnotes. Left empty on purpose; SciWriter supplies the texts.
 */
export interface StepTextSlots {
  step: SimulationStep;
  whatHappens: { en: string[]; ru: string[]; kk: string[] };
  keyMolecules: { en: string[]; ru: string[]; kk: string[] };
  footnotes: { en: string[]; ru: string[]; kk: string[] };
}
