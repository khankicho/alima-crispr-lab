import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  scoreCfdPair,
  scanOffTargets,
  getDefaultReferenceSites,
} from "./off-target";

describe("scoreCfdPair & scanOffTargets (CFD-like heuristic)", () => {
  const spacer = "GCACTGAGCTGGAGGTGAAG";

  it("gives 1.0 for exact match with canonical NGG PAM and lower score for NAG PAM", () => {
    const exactNgg = scoreCfdPair(spacer, spacer, "AGG", "SpCas9");
    const exactNag = scoreCfdPair(spacer, spacer, "AAG", "SpCas9");
    assert.equal(exactNgg.mismatchCount, 0);
    assert.equal(exactNgg.cfdScore, 1);
    assert.equal(exactNag.cfdScore, 0.259);
  });

  it("penalizes seed-region mismatches much more strongly than PAM-distal mismatches", () => {
    // 1 mismatch at pos 1 (PAM-distal)
    const distal = scoreCfdPair(spacer, "ACACTGAGCTGGAGGTGAAG", "TGG", "SpCas9");
    // 1 mismatch at pos 19 (PAM-proximal seed)
    const seed = scoreCfdPair(spacer, "GCACTGAGCTGGAGGTGATG", "AGG", "SpCas9");

    assert.equal(distal.mismatchCount, 1);
    assert.equal(distal.seedMismatchCount, 0);
    assert.equal(seed.mismatchCount, 1);
    assert.equal(seed.seedMismatchCount, 1);
    assert.ok(
      seed.cfdScore < distal.cfdScore * 0.25,
      "seed mismatch must be penalized far more than distal mismatch"
    );
  });

  it("mirrors the seed region to positions 1-8 for 5'-PAM Cas12a", () => {
    const cas12Spacer = "GTCAGTACGATCTGGACATG";
    const seedMm = scoreCfdPair(cas12Spacer, "GTCACTACGATCTGGACATG", "TTTG", "Cas12a");
    const distalMm = scoreCfdPair(cas12Spacer, "GTCAGTACGATCTGGACATA", "TTTC", "Cas12a");

    assert.equal(seedMm.seedMismatchCount, 1);
    assert.equal(distalMm.seedMismatchCount, 0);
    assert.ok(seedMm.cfdScore < distalMm.cfdScore);
  });

  it("applies stricter mismatch penalties for high-fidelity SpCas9-HF1 and eSpCas9", () => {
    const target = "ATACTGAGCTGGAGGTGAAG"; // 2 distal mismatches
    const wt = scoreCfdPair(spacer, target, "CGG", "SpCas9");
    const esp = scoreCfdPair(spacer, target, "CGG", "eSpCas9");
    const hf1 = scoreCfdPair(spacer, target, "CGG", "SpCas9-HF1");

    assert.ok(hf1.cfdScore < esp.cfdScore);
    assert.ok(esp.cfdScore < wt.cfdScore);
  });

  it("scans the synthetic static site panel, excludes >4 mismatches, and marks dataset synthetic", () => {
    const sites = getDefaultReferenceSites();
    assert.ok(sites.length >= 20);
    assert.ok(sites.every((s) => s.synthetic === true));

    const scan = scanOffTargets({ spacer, nuclease: "SpCas9", maxMismatches: 4 });
    assert.equal(scan.datasetIsSynthetic, true);
    assert.equal(scan.exactMatches.length, 1);
    assert.ok(scan.hits.length >= 8, "should find multiple synthetic 1-4 mm hits");
    assert.ok(scan.hits.every((h) => h.mismatchCount >= 1 && h.mismatchCount <= 4));
    // Verify descending sort by cfdScore
    for (let i = 1; i < scan.hits.length; i++) {
      assert.ok(scan.hits[i - 1].cfdScore >= scan.hits[i].cfdScore);
    }
    // Verify unrelated background sites are excluded
    assert.ok(!scan.hits.some((h) => h.id === "SYN-24" || h.id === "SYN-25"));
    assert.ok(scan.aggregateSpecificity > 0 && scan.aggregateSpecificity <= 1);
  });
});
