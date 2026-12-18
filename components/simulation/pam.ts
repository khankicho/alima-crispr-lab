import { NUCLEASES } from "./nucleases";
import { SPACER_LENGTH, isDnaSequence, normalizeSequence, pamMatches, reverseComplement } from "./sequence";
import type { DnaSequence, NucleaseId, PamSite } from "./types";

export interface SpacerValidation {
  ok: boolean;
  normalized: DnaSequence;
  reason?: "empty" | "invalid-characters" | "wrong-length";
}

export function validateSpacer(input: string): SpacerValidation {
  const normalized = normalizeSequence(input);
  if (normalized.length === 0) return { ok: false, normalized, reason: "empty" };
  if (!isDnaSequence(normalized)) return { ok: false, normalized, reason: "invalid-characters" };
  if (normalized.length !== SPACER_LENGTH) return { ok: false, normalized, reason: "wrong-length" };
  return { ok: true, normalized };
}

/**
 * Find every occurrence of the 20 nt spacer in the locus, on both strands,
 * that has a matching PAM for the given nuclease.
 *
 * Plus-strand protospacer: the locus window equals the spacer.
 * Minus-strand protospacer: the locus window equals the reverse complement of the spacer;
 * the PAM is read on the minus strand, i.e. reverse-complemented from the plus strand.
 */
export function findPamSites(locusInput: string, spacerInput: string, nuclease: NucleaseId): PamSite[] {
  const locus = normalizeSequence(locusInput);
  const spacer = validateSpacer(spacerInput);
  if (!spacer.ok || !isDnaSequence(locus)) return [];
  const spec = NUCLEASES[nuclease];
  const pamLen = spec.pamPattern.length;
  const L = SPACER_LENGTH;
  const rcSpacer = reverseComplement(spacer.normalized);
  const sites: PamSite[] = [];

  for (let i = 0; i + L <= locus.length; i++) {
    const window = locus.slice(i, i + L);

    if (window === spacer.normalized) {
      const pamStart = spec.pamSide === "3prime" ? i + L : i - pamLen;
      const pamEnd = pamStart + pamLen;
      if (pamStart >= 0 && pamEnd <= locus.length) {
        const pam = locus.slice(pamStart, pamEnd);
        if (pamMatches(spec.pamPattern, pam)) {
          sites.push(buildSite(nuclease, "plus", i, pamStart, pamEnd, pam));
        }
      }
    }

    if (window === rcSpacer) {
      // PAM on the minus strand lies on the opposite side of the window on the plus strand.
      const pamStart = spec.pamSide === "3prime" ? i - pamLen : i + L;
      const pamEnd = pamStart + pamLen;
      if (pamStart >= 0 && pamEnd <= locus.length) {
        const pam = reverseComplement(locus.slice(pamStart, pamEnd));
        if (pamMatches(spec.pamPattern, pam)) {
          sites.push(buildSite(nuclease, "minus", i, pamStart, pamEnd, pam));
        }
      }
    }
  }
  return sites;
}

function buildSite(
  nuclease: NucleaseId,
  strand: "plus" | "minus",
  protoStart: number,
  pamStart: number,
  pamEnd: number,
  pamSequence: string,
): PamSite {
  const spec = NUCLEASES[nuclease];
  const L = SPACER_LENGTH;
  const protoEnd = protoStart + L;
  let cutA: number;
  let cutB: number;

  if (spec.cut.kind === "blunt") {
    const d = spec.cut.offsetFromPamProximalEnd;
    // PAM-proximal end of the protospacer depends on PAM side and strand orientation on the plus strand.
    const pamIsRightOfWindow = pamStart >= protoEnd;
    const cut = pamIsRightOfWindow ? protoEnd - d : protoStart + d;
    cutA = cut;
    cutB = cut;
  } else {
    // Distances are counted from the PAM-proximal end of the protospacer, away from the PAM.
    const nt = spec.cut.nonTargetFromPamDistalEnd;
    const ts = spec.cut.targetFromPamDistalEnd;
    const pamIsLeftOfWindow = pamEnd <= protoStart;
    const fromPamProximal = (d: number) => (pamIsLeftOfWindow ? protoStart + d : protoEnd - d);
    const nonTargetCut = fromPamProximal(nt);
    const targetCut = fromPamProximal(ts);
    if (strand === "plus") {
      cutA = nonTargetCut;
      cutB = targetCut;
    } else {
      cutA = targetCut;
      cutB = nonTargetCut;
    }
  }

  return {
    nuclease,
    protospacerStrand: strand,
    protospacerStart: protoStart,
    protospacerEnd: protoEnd,
    pamStart,
    pamEnd,
    pamSequence,
    plusStrandCut: cutA,
    minusStrandCut: cutB,
  };
}

/**
 * Recognition order along the protospacer for display: Cas9 interrogates from the
 * PAM-proximal seed (8-12 nt next to the PAM) outward, not from the 5' end of the spacer.
 */
export const SEED_LENGTH_RANGE = { min: 8, max: 12 } as const;
