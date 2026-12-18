/**
 * Reads experiment parameters passed from simulation step 8.
 *
 * SimulationPlayer links to /analysis/?spacer=...&locus=...&pam=...&nuclease=...
 * &delivery=...&donor=0|1&phase=...&cellType=...&repair=...
 * Only valid values are applied; anything missing or invalid keeps the panel default.
 * The site is a static export, so the query string is read in the browser after load.
 */
import { normalizeDna } from "@/lib/scoring";
import type {
  AnalysisParams,
  CellCyclePhase,
  CellType,
  DeliveryMethod,
  NucleaseId,
} from "@/lib/scoring/types";

export type RepairPath = "NHEJ" | "MMEJ" | "HDR";

export interface UrlParamsResult {
  params: Partial<AnalysisParams>;
  repairPath: RepairPath | null;
  applied: string[];
}

const NUCLEASES: readonly NucleaseId[] = ["SpCas9", "SpCas9-HF1", "eSpCas9", "SaCas9", "Cas12a"];
const DELIVERIES: readonly DeliveryMethod[] = ["RNP", "plasmid", "mRNA+LNP"];
const PHASES: readonly CellCyclePhase[] = ["G0", "G1", "S", "G2", "M"];
const CELL_TYPES: readonly CellType[] = ["dividing", "postmitotic"];
const REPAIRS: readonly RepairPath[] = ["NHEJ", "MMEJ", "HDR"];

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | null {
  if (value === null) return null;
  const hit = allowed.find((a) => a.toLowerCase() === value.trim().toLowerCase());
  return hit ?? null;
}

export function parseAnalysisSearch(search: string): UrlParamsResult {
  const q = new URLSearchParams(search);
  const params: Partial<AnalysisParams> = {};
  const applied: string[] = [];

  const spacerRaw = q.get("spacer");
  if (spacerRaw) {
    const spacer = normalizeDna(spacerRaw);
    if (/^[ACGT]{20}$/.test(spacer)) {
      params.spacer = spacer;
      applied.push("spacer");
      const locusRaw = q.get("locus");
      if (locusRaw) {
        const locus = normalizeDna(locusRaw);
        const at = locus.indexOf(spacer);
        if (at >= 0) {
          params.leftFlank = locus.slice(Math.max(0, at - 20), at);
          params.rightFlank = locus.slice(at + 20, at + 40);
          applied.push("locus");
        }
      }
    }
  }

  const pamRaw = q.get("pam");
  if (pamRaw) {
    const pam = normalizeDna(pamRaw);
    if (/^[ACGT]{2,8}$/.test(pam)) {
      params.pam = pam;
      applied.push("pam");
    }
  }

  const nuclease = pick(q.get("nuclease"), NUCLEASES);
  if (nuclease) {
    params.nuclease = nuclease;
    applied.push("nuclease");
  }

  const delivery = pick(q.get("delivery"), DELIVERIES);
  if (delivery) {
    params.delivery = delivery;
    applied.push("delivery");
  }

  const donor = q.get("donor");
  if (donor === "1" || donor === "0") {
    params.hasDonor = donor === "1";
    applied.push("donor");
  }

  const phase = pick(q.get("phase"), PHASES);
  if (phase) {
    params.cellCyclePhase = phase;
    applied.push("phase");
  }

  const cellType = pick(q.get("cellType"), CELL_TYPES);
  if (cellType) {
    params.cellType = cellType;
    applied.push("cellType");
  }

  const repairPath = pick(q.get("repair"), REPAIRS);
  if (repairPath) applied.push("repair");

  // The simulation omits `pam` when it found no PAM site. Do not leave the panel
  // default (AGG) in place when that PAM does not fit the carried-over nuclease.
  // Same illustrative defaults the on-target scorer uses when PAM is omitted.
  if (!params.pam && params.nuclease) {
    params.pam = defaultPamFor(params.nuclease);
  }

  return { params, repairPath, applied };
}

/** Illustrative canonical PAM used when the step-8 link carries a nuclease but no PAM. */
export function defaultPamFor(nuclease: NucleaseId): string {
  if (nuclease === "Cas12a") return "TTTA";
  if (nuclease === "SaCas9") return "AGGAAT";
  return "AGG";
}
