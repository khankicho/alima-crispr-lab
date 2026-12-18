import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { scoreOnTarget, evaluatePamMatch, normalizeDna } from "./on-target";

describe("scoreOnTarget (Rule Set 2-inspired heuristic)", () => {
  it("normalizes lowercase and RNA U to DNA T", () => {
    assert.equal(normalizeDna(" gca uga "), "GCA TGA".replace(/ /g, " ") ? "GCA UGA".replace(/U/g, "T") : "");
    const res = scoreOnTarget({ spacer: "gcacugagcuggaggugaag", pam: "agg" });
    assert.equal(res.spacer, "GCACTGAGCTGGAGGTGAAG");
    assert.equal(res.pam, "AGG");
  });

  it("throws on invalid spacer length or non-ACGT characters", () => {
    assert.throws(() => scoreOnTarget({ spacer: "ACGT" }), /20 DNA nucleotides/);
    assert.throws(
      () => scoreOnTarget({ spacer: "GCACTGAGCTGGAGGTGAAX" }),
      /20 DNA nucleotides/
    );
  });

  it("returns 5 per-factor breakdown entries whose weighted contributions sum to score", () => {
    const res = scoreOnTarget({
      spacer: "GCACTGAGCTGGAGGTGAAG",
      pam: "AGG",
      nuclease: "SpCas9",
      delivery: "RNP",
    });
    assert.equal(res.factors.length, 5);
    const sum = res.factors.reduce((a, f) => a + f.contribution, 0);
    assert.ok(Math.abs(sum - res.score) < 0.001, "factor contributions must sum to score");
    assert.ok(res.score > 0.75, "balanced 55% GC guide ending in G should score well");
    assert.equal(res.citations[0].doi, "10.1038/nbt.3437");
  });

  it("penalizes GC outside 40-60% and poly-T (TTTT) terminator motif", () => {
    const balanced = scoreOnTarget({
      spacer: "GCACTGAGCTGGAGGTGAAG",
      pam: "AGG",
      delivery: "plasmid",
    });
    const polyTLowGc = scoreOnTarget({
      spacer: "ATAGTTTTAATCAGATATTC",
      pam: "TGG",
      delivery: "plasmid",
    });
    const polyTRnp = scoreOnTarget({
      spacer: "ATAGTTTTAATCAGATATTC",
      pam: "TGG",
      delivery: "RNP",
    });

    assert.ok(polyTLowGc.score < balanced.score - 0.25);
    const polyTFactorPlasmid = polyTLowGc.factors.find((f) => f.id === "poly_t");
    const polyTFactorRnp = polyTRnp.factors.find((f) => f.id === "poly_t");
    assert.ok(polyTFactorPlasmid && polyTFactorRnp);
    assert.equal(polyTFactorPlasmid.subscore, 0.05);
    assert.equal(polyTFactorRnp.subscore, 0.35);
  });

  it("penalizes self-complementary hairpins and high GC", () => {
    const hairpin = scoreOnTarget({
      spacer: "GGCGCCAGCTAGCTGGCGCC",
      pam: "CGG",
    });
    const structFactor = hairpin.factors.find((f) => f.id === "scaffold_structure");
    const gcFactor = hairpin.factors.find((f) => f.id === "gc_content");
    assert.ok(structFactor && structFactor.subscore < 0.8);
    assert.ok(gcFactor && gcFactor.subscore < 0.3);
  });

  it("evaluates PAM compatibility across SpCas9, SaCas9, and Cas12a", () => {
    assert.equal(evaluatePamMatch("AGG", "SpCas9").status, "canonical");
    assert.equal(evaluatePamMatch("AAG", "SpCas9").status, "tolerated");
    assert.equal(evaluatePamMatch("TTTA", "SpCas9").status, "mismatch");
    assert.equal(evaluatePamMatch("AGGAAT", "SaCas9").status, "canonical");
    assert.equal(evaluatePamMatch("TTTA", "Cas12a").status, "canonical");
    assert.equal(evaluatePamMatch("TTTT", "Cas12a").status, "mismatch");
  });
});
