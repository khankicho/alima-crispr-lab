import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  simulateRepairOutcomes,
  detectMicrohomologies,
} from "./repair-outcomes";

describe("simulateRepairOutcomes (simplified inDelphi/FORECasT heuristic)", () => {
  const spacer = "GCACTGAGCTGGAGGTGAAG";

  it("detects flanking microhomology motifs across the cut site", () => {
    const mhs = detectMicrohomologies("AACGTCATGGACCTGGAGGT", "AAGAGCTGGTGCTGAACGTT");
    assert.ok(mhs.length > 0, "should find shared microhomology tracts");
    assert.ok(mhs.every((m) => m.sequence.length >= 2 && m.score > 0));
  });

  it("is strictly deterministic given the same seed", () => {
    const runA = simulateRepairOutcomes({
      spacer,
      pam: "AGG",
      leftFlank: "AACGTCATGGACCTGATCCA",
      rightFlank: "AGGCTGGTGCTGAACGTTAG",
      hasDonor: true,
      cellCyclePhase: "S",
      cellType: "dividing",
      seed: 12345,
      numTrials: 1500,
    });
    const runB = simulateRepairOutcomes({
      spacer,
      pam: "AGG",
      leftFlank: "AACGTCATGGACCTGATCCA",
      rightFlank: "AGGCTGGTGCTGAACGTTAG",
      hasDonor: true,
      cellCyclePhase: "S",
      cellType: "dividing",
      seed: 12345,
      numTrials: 1500,
    });
    assert.deepEqual(runA.outcomes, runB.outcomes);
    assert.equal(runA.frameshiftFraction, runB.frameshiftFraction);
    const totalCount = runA.outcomes.reduce((s, o) => s + o.count, 0);
    assert.equal(totalCount, 1500);
  });

  it("activates HDR only when donor is present in dividing S/G2 cells, and suppresses HDR in postmitotic/G1 cells", () => {
    const sWithDonor = simulateRepairOutcomes({
      spacer,
      hasDonor: true,
      cellCyclePhase: "S",
      cellType: "dividing",
      seed: 42,
    });
    const g1WithDonor = simulateRepairOutcomes({
      spacer,
      hasDonor: true,
      cellCyclePhase: "G1",
      cellType: "dividing",
      seed: 42,
    });
    const postmitoticWithDonor = simulateRepairOutcomes({
      spacer,
      hasDonor: true,
      cellCyclePhase: "G0",
      cellType: "postmitotic",
      seed: 42,
    });
    const noDonor = simulateRepairOutcomes({
      spacer,
      hasDonor: false,
      cellCyclePhase: "S",
      cellType: "dividing",
      seed: 42,
    });

    assert.ok(sWithDonor.pathwayShares.HDR > 0.15);
    assert.ok(sWithDonor.preciseHdrFraction > 0.15);
    assert.ok(g1WithDonor.pathwayShares.HDR < 0.05);
    assert.equal(postmitoticWithDonor.pathwayShares.HDR, 0);
    assert.equal(noDonor.pathwayShares.HDR, 0);
    assert.equal(noDonor.preciseHdrFraction, 0);
  });

  it("cites Shen 2018 (inDelphi) and Allen 2019 (FORECasT) with verified DOIs", () => {
    const res = simulateRepairOutcomes({ spacer, seed: 7 });
    const dois = res.citations.map((c) => c.doi);
    assert.ok(dois.includes("10.1038/s41586-018-0686-x"));
    assert.ok(dois.includes("10.1038/nbt.4317"));
  });
});
