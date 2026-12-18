import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { assessCellularSafety } from "./cellular-safety";
import { exportScenariosToCsv, exportScenariosToJson } from "./scenario-export";
import { scoreOnTarget } from "./on-target";
import { scanOffTargets } from "./off-target";
import { simulateRepairOutcomes } from "./repair-outcomes";
import type { AnalysisParams, SavedScenario } from "./types";

describe("assessCellularSafety & scenario export", () => {
  it("elevates p53, large-deletion, translocation, and immunogenicity warnings based on parameters", () => {
    const highRisk = assessCellularSafety({
      nuclease: "SpCas9",
      delivery: "plasmid",
      hasDonor: true,
      cellCyclePhase: "M",
      cellType: "dividing",
      multiplexTargets: 3,
    });

    assert.equal(highRisk.warnings.length, 5);
    const byId = Object.fromEntries(highRisk.warnings.map((w) => [w.id, w]));
    assert.equal(byId["p53-response"].level, "high");
    assert.equal(byId["large-deletions"].level, "high");
    assert.equal(byId["multiplex-translocations"].level, "high");
    assert.equal(byId["cas9-immunogenicity"].level, "high");
    assert.equal(byId["mitotic-toxicity"].level, "high");

    const lowerRisk = assessCellularSafety({
      nuclease: "Cas12a",
      delivery: "RNP",
      hasDonor: false,
      cellCyclePhase: "G0",
      cellType: "postmitotic",
      multiplexTargets: 1,
    });
    const lowById = Object.fromEntries(lowerRisk.warnings.map((w) => [w.id, w]));
    assert.equal(lowById["multiplex-translocations"].level, "info");
    assert.equal(lowById["cas9-immunogenicity"].level, "info");
    assert.equal(lowById["mitotic-toxicity"].level, "info");
  });

  it("exports saved scenarios to valid JSON and RFC-4180 CSV", () => {
    const params: AnalysisParams = {
      spacer: "GCACTGAGCTGGAGGTGAAG",
      pam: "AGG",
      nuclease: "SpCas9",
      delivery: "RNP",
      hasDonor: true,
      cellCyclePhase: "S",
      cellType: "dividing",
      multiplexTargets: 1,
      seed: 42,
    };
    const scenario: SavedScenario = {
      id: "sc-1",
      name: 'Baseline, "SpCas9"',
      savedAt: "2026-12-18T12:00:00.000Z",
      params,
      onTarget: scoreOnTarget(params),
      offTarget: scanOffTargets(params),
      repair: simulateRepairOutcomes(params),
      safety: assessCellularSafety(params),
    };

    const json = JSON.parse(exportScenariosToJson([scenario]));
    assert.equal(json.scenarioCount, 1);
    assert.match(json.disclaimer, /Illustrative model/);

    const csv = exportScenariosToCsv([scenario]);
    const lines = csv.trim().split("\n");
    assert.equal(lines.length, 2);
    assert.ok(lines[1].includes('"Baseline, ""SpCas9"""'));
  });
});
