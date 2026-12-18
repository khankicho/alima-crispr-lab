import type { NucleaseId, NucleaseSpec } from "./types";

/**
 * PAM and cut geometry per nuclease.
 * - SpCas9, SpCas9-HF1, eSpCas9: 5'-NGG-3' PAM, blunt DSB 3 nt from the PAM-proximal end.
 * - SaCas9: 5'-NNGRRT-3' PAM, blunt DSB 3 nt from the PAM-proximal end.
 * - Cas12a: 5'-TTTV-3' PAM upstream (5') of the protospacer, staggered cut distal to the PAM.
 */
export const NUCLEASES: Record<NucleaseId, NucleaseSpec> = {
  SpCas9: {
    id: "SpCas9",
    pamPattern: "NGG",
    pamSide: "3prime",
    canonicalSpacerLength: 20,
    cut: { kind: "blunt", offsetFromPamProximalEnd: 3 },
    targetStrandNuclease: "HNH",
    nonTargetStrandNuclease: "RuvC",
  },
  "SpCas9-HF1": {
    id: "SpCas9-HF1",
    pamPattern: "NGG",
    pamSide: "3prime",
    canonicalSpacerLength: 20,
    cut: { kind: "blunt", offsetFromPamProximalEnd: 3 },
    targetStrandNuclease: "HNH",
    nonTargetStrandNuclease: "RuvC",
  },
  eSpCas9: {
    id: "eSpCas9",
    pamPattern: "NGG",
    pamSide: "3prime",
    canonicalSpacerLength: 20,
    cut: { kind: "blunt", offsetFromPamProximalEnd: 3 },
    targetStrandNuclease: "HNH",
    nonTargetStrandNuclease: "RuvC",
  },
  SaCas9: {
    id: "SaCas9",
    pamPattern: "NNGRRT",
    pamSide: "3prime",
    canonicalSpacerLength: 21,
    cut: { kind: "blunt", offsetFromPamProximalEnd: 3 },
    targetStrandNuclease: "HNH",
    nonTargetStrandNuclease: "RuvC",
  },
  Cas12a: {
    id: "Cas12a",
    pamPattern: "TTTV",
    pamSide: "5prime",
    canonicalSpacerLength: 23,
    cut: { kind: "staggered", nonTargetFromPamDistalEnd: 18, targetFromPamDistalEnd: 23 },
    targetStrandNuclease: "RuvC",
    nonTargetStrandNuclease: "RuvC",
  },
};

export const NUCLEASE_IDS = Object.keys(NUCLEASES) as NucleaseId[];
