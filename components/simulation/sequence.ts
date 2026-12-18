import type { DnaSequence, Nucleotide, PamSymbol } from "./types";

export const SPACER_LENGTH = 20;

const COMPLEMENT: Record<Nucleotide, Nucleotide> = { A: "T", T: "A", C: "G", G: "C" };

/** Uppercase, strip whitespace, convert U to T. Does not validate letters. */
export function normalizeSequence(input: string): DnaSequence {
  return input.replace(/\s+/g, "").toUpperCase().replace(/U/g, "T");
}

export function isDnaSequence(seq: string): boolean {
  return seq.length > 0 && /^[ACGT]+$/.test(seq);
}

export function complement(seq: DnaSequence): DnaSequence {
  let out = "";
  for (const base of seq) {
    const c = COMPLEMENT[base as Nucleotide];
    if (!c) throw new Error(`Invalid DNA base: ${base}`);
    out += c;
  }
  return out;
}

export function reverseComplement(seq: DnaSequence): DnaSequence {
  return complement(seq).split("").reverse().join("");
}

const PAM_SETS: Record<PamSymbol, string> = {
  A: "A",
  C: "C",
  G: "G",
  T: "T",
  N: "ACGT",
  R: "AG",
  Y: "CT",
  V: "ACG",
};

export function pamMatches(pattern: string, observed: string): boolean {
  if (pattern.length !== observed.length) return false;
  for (let i = 0; i < pattern.length; i++) {
    const allowed = PAM_SETS[pattern[i] as PamSymbol];
    if (!allowed || !allowed.includes(observed[i])) return false;
  }
  return true;
}

export function gcFraction(seq: DnaSequence): number {
  if (seq.length === 0) return 0;
  let gc = 0;
  for (const base of seq) if (base === "G" || base === "C") gc++;
  return gc / seq.length;
}
