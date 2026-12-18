/**
 * Pure JSON and CSV export helpers for comparing 2-4 saved analysis scenarios.
 */

import type { SavedScenario } from "./types";

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

export function exportScenariosToJson(scenarios: readonly SavedScenario[]): string {
  const payload = {
    disclaimer:
      "Illustrative model based on published heuristics. Not a validated predictor; do not use for experimental design.",
    exportedAt: new Date().toISOString(),
    scenarioCount: scenarios.length,
    scenarios: scenarios.map((s) => ({
      id: s.id,
      name: s.name,
      savedAt: s.savedAt,
      params: s.params,
      summary: {
        onTargetScore: s.onTarget.score,
        onTargetPercent: s.onTarget.scorePercent,
        aggregateSpecificity: s.offTarget.aggregateSpecificity,
        offTargetHitCount: s.offTarget.hits.length,
        totalOffTargetCfd: s.offTarget.totalOffTargetCfd,
        nhejShare: s.repair.pathwayShares.NHEJ,
        mmejShare: s.repair.pathwayShares.MMEJ,
        hdrShare: s.repair.pathwayShares.HDR,
        frameshiftFraction: s.repair.frameshiftFraction,
        highSafetyWarnings: s.safety.warnings.filter((w) => w.level === "high").length,
      },
    })),
  };
  return JSON.stringify(payload, null, 2);
}

export function exportScenariosToCsv(scenarios: readonly SavedScenario[]): string {
  const headers = [
    "id",
    "name",
    "spacer",
    "pam",
    "nuclease",
    "delivery",
    "hasDonor",
    "cellCyclePhase",
    "cellType",
    "multiplexTargets",
    "onTargetPercent",
    "aggregateSpecificity",
    "offTargetHits",
    "totalOffTargetCfd",
    "nhejShare",
    "mmejShare",
    "hdrShare",
    "frameshiftFraction",
    "highSafetyWarnings",
  ];

  const rows = scenarios.map((s) =>
    [
      s.id,
      s.name,
      s.params.spacer,
      s.params.pam,
      s.params.nuclease,
      s.params.delivery,
      s.params.hasDonor,
      s.params.cellCyclePhase,
      s.params.cellType,
      s.params.multiplexTargets ?? 1,
      s.onTarget.scorePercent,
      s.offTarget.aggregateSpecificity,
      s.offTarget.hits.length,
      s.offTarget.totalOffTargetCfd,
      s.repair.pathwayShares.NHEJ,
      s.repair.pathwayShares.MMEJ,
      s.repair.pathwayShares.HDR,
      s.repair.frameshiftFraction,
      s.safety.warnings.filter((w) => w.level === "high").length,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return [headers.join(","), ...rows].join("\n") + "\n";
}
