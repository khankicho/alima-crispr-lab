import { NUCLEASES } from "../nucleases";
import { normalizeSequence, pamMatches, reverseComplement } from "../sequence";
import type { NucleaseId, NucleaseSpec, PamSite } from "../types";
import { hashString, rng } from "./kit";

const COMP: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
export const complement = (s: string) =>
  s
    .split("")
    .map((b) => COMP[b] ?? "·")
    .join("");

/** Everything the scenes need to know about the edited site, in track (display) coordinates. */
export interface SiteModel {
  spec: NucleaseSpec;
  nuclease: NucleaseId;
  /** Non-target strand across the scene, 5'→3' left to right. */
  track: string;
  /** Target strand, base-paired to track (3'→5' left to right). */
  bottom: string;
  guide: string;
  spacerStart: number;
  pamStart: number;
  pamLen: number;
  seedStart: number;
  seedLen: number;
  /** Cuts fall between index-1 and index. */
  cutTop: number;
  cutBottom: number;
  staggered: boolean;
  threePrime: boolean;
  /** Track indices where a PAM-like motif sits outside the real site (decoys the scanner checks). */
  decoys: number[];
  hasSite: boolean;
}

const FILL: Record<string, string> = { N: "A", R: "G", Y: "C", V: "A" };

export function buildModel(
  spacerIn: string,
  site: PamSite | null,
  nuclease: NucleaseId,
  locusIn: string,
): SiteModel {
  const spec = NUCLEASES[nuclease];
  const spacer = /^[ACGT]{20}$/.test(spacerIn) ? spacerIn : "GACGCATAAAGATGAGACGC";
  const pamLen = spec.pamPattern.length;
  const pam =
    site?.pamSequence ??
    spec.pamPattern
      .split("")
      .map((c) => FILL[c] ?? c)
      .join("");
  const threePrime = spec.pamSide === "3prime";
  const windowSeq = threePrime ? spacer + pam : pam + spacer;
  const LEFT = 16;
  const RIGHT = 8;
  const r = rng(hashString(spacer + nuclease));
  const rand = (n: number) => Array.from({ length: n }, () => "ACGT"[Math.floor(r() * 4)]).join("");

  let left = "";
  let right = "";
  const locus = normalizeSequence(locusIn);
  if (site && /^[ACGT]+$/.test(locus)) {
    const ws = Math.min(site.protospacerStart, site.pamStart);
    const we = Math.max(site.protospacerEnd, site.pamEnd);
    if (site.protospacerStrand === "plus") {
      left = locus.slice(Math.max(0, ws - LEFT), ws);
      right = locus.slice(we, we + RIGHT);
    } else {
      left = reverseComplement(locus.slice(we, we + LEFT));
      right = reverseComplement(locus.slice(Math.max(0, ws - RIGHT), ws));
    }
  }
  left = rand(LEFT - left.length) + left;
  right = right + rand(RIGHT - right.length);

  const track = left + windowSeq + right;
  const winStart = LEFT;
  const spacerStart = threePrime ? winStart : winStart + pamLen;
  const pamStart = threePrime ? winStart + 20 : winStart;
  const seedLen = 10;
  const seedStart = threePrime ? spacerStart + 20 - seedLen : spacerStart;
  let cutTop: number;
  let cutBottom: number;
  if (spec.cut.kind === "blunt") {
    const d = spec.cut.offsetFromPamProximalEnd;
    cutTop = threePrime ? spacerStart + 20 - d : spacerStart + d;
    cutBottom = cutTop;
  } else {
    cutTop = spacerStart + spec.cut.nonTargetFromPamDistalEnd;
    cutBottom = spacerStart + spec.cut.targetFromPamDistalEnd;
  }
  const decoys: number[] = [];
  for (let i = 1; i + pamLen <= winStart - 2; i++) {
    if (pamMatches(spec.pamPattern, track.slice(i, i + pamLen))) decoys.push(i);
  }
  return {
    spec,
    nuclease,
    track,
    bottom: complement(track),
    guide: spacer,
    spacerStart,
    pamStart,
    pamLen,
    seedStart,
    seedLen,
    cutTop,
    cutBottom,
    staggered: spec.cut.kind === "staggered",
    threePrime,
    decoys: decoys.slice(-2),
    hasSite: site !== null,
  };
}
