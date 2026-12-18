import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BASE_STEP_DURATION_MS,
  DEFAULT_SPEED,
  MAX_SPEED,
  MIN_SPEED,
  canGoNext,
  clampSpeed,
  createInitialState,
  currentSite,
  reduce,
  stepDurationMs,
} from "./machine";
import { findPamSites, validateSpacer } from "./pam";
import { reverseComplement } from "./sequence";
import { STEP_TEXT_SLOTS } from "./slots";
import type { SimulationState } from "./types";

const run = (state: SimulationState, ...events: Parameters<typeof reduce>[1][]) =>
  events.reduce(reduce, state);

const SPACER = "GAGTCCGAGCAGAAGAAGAA";

describe("initial state", () => {
  it("starts on step 1, idle, speed 1x, no repair choice", () => {
    const s = createInitialState();
    assert.equal(s.step, 1);
    assert.equal(s.playback, "idle");
    assert.equal(s.speed, DEFAULT_SPEED);
    assert.equal(s.repairPath, null);
    assert.equal(s.exitedToAnalysis, false);
  });
});

describe("forward and back", () => {
  it("walks forward through all 8 steps", () => {
    let s = createInitialState();
    for (let expected = 2; expected <= 8; expected++) {
      if (s.step === 6) s = reduce(s, { type: "CHOOSE_REPAIR", path: "NHEJ" });
      s = reduce(s, { type: "NEXT" });
      assert.equal(s.step, expected);
    }
  });

  it("walks back from step 8 to step 1 and stays at step 1", () => {
    let s = run(createInitialState(), { type: "GO_TO", step: 6 }, { type: "CHOOSE_REPAIR", path: "MMEJ" }, { type: "GO_TO", step: 8 });
    for (let expected = 7; expected >= 1; expected--) {
      s = reduce(s, { type: "PREV" });
      assert.equal(s.step, expected);
    }
    s = reduce(s, { type: "PREV" });
    assert.equal(s.step, 1);
  });

  it("blocks leaving the step 6 fork until a repair path is chosen", () => {
    let s = run(createInitialState(), { type: "GO_TO", step: 6 });
    assert.equal(s.step, 6);
    assert.equal(canGoNext(s), false);
    s = reduce(s, { type: "NEXT" });
    assert.equal(s.step, 6);
    s = reduce(s, { type: "CHOOSE_REPAIR", path: "HDR" });
    assert.equal(canGoNext(s), true);
    s = reduce(s, { type: "NEXT" });
    assert.equal(s.step, 7);
  });

  it("does not jump past the fork without a repair choice", () => {
    const s = reduce(createInitialState(), { type: "GO_TO", step: 8 });
    assert.equal(s.step, 6);
  });

  it("ignores an invalid GO_TO step", () => {
    const s = reduce(createInitialState(), { type: "GO_TO", step: 9 as never });
    assert.equal(s.step, 1);
  });

  it("step 8 NEXT exits to analysis; PREV returns to step 8", () => {
    let s = run(createInitialState(), { type: "GO_TO", step: 6 }, { type: "CHOOSE_REPAIR", path: "NHEJ" }, { type: "GO_TO", step: 8 });
    s = reduce(s, { type: "NEXT" });
    assert.equal(s.exitedToAnalysis, true);
    assert.equal(s.step, 8);
    assert.equal(s.playback, "finished");
    s = reduce(s, { type: "PREV" });
    assert.equal(s.exitedToAnalysis, false);
    assert.equal(s.step, 8);
  });

  it("keeps the repair choice when going back", () => {
    const s = run(
      createInitialState(),
      { type: "GO_TO", step: 6 },
      { type: "CHOOSE_REPAIR", path: "MMEJ" },
      { type: "NEXT" },
      { type: "PREV" },
    );
    assert.equal(s.step, 6);
    assert.equal(s.repairPath, "MMEJ");
  });
});

describe("autoplay, pause, speed", () => {
  it("advances one step after the base duration at 1x", () => {
    let s = reduce(createInitialState(), { type: "PLAY" });
    assert.equal(s.playback, "playing");
    s = reduce(s, { type: "TICK", deltaMs: BASE_STEP_DURATION_MS - 1 });
    assert.equal(s.step, 1);
    s = reduce(s, { type: "TICK", deltaMs: 1 });
    assert.equal(s.step, 2);
    assert.equal(s.stepProgress, 0);
  });

  it("0.25x takes four times as long and 4x takes a quarter", () => {
    let slow = run(createInitialState(), { type: "SET_SPEED", speed: 0.25 }, { type: "PLAY" });
    slow = reduce(slow, { type: "TICK", deltaMs: BASE_STEP_DURATION_MS * 4 - 1 });
    assert.equal(slow.step, 1);
    slow = reduce(slow, { type: "TICK", deltaMs: 1 });
    assert.equal(slow.step, 2);

    let fast = run(createInitialState(), { type: "SET_SPEED", speed: 4 }, { type: "PLAY" });
    fast = reduce(fast, { type: "TICK", deltaMs: BASE_STEP_DURATION_MS / 4 });
    assert.equal(fast.step, 2);
  });

  it("a long tick crosses several steps", () => {
    const s = run(createInitialState(), { type: "PLAY" }, { type: "TICK", deltaMs: BASE_STEP_DURATION_MS * 3 });
    assert.equal(s.step, 4);
  });

  it("clamps speed to 0.25x..4x", () => {
    assert.equal(clampSpeed(0.1), MIN_SPEED);
    assert.equal(clampSpeed(10), MAX_SPEED);
    assert.equal(clampSpeed(Number.NaN), DEFAULT_SPEED);
    assert.equal(reduce(createInitialState(), { type: "SET_SPEED", speed: 100 }).speed, 4);
    assert.equal(stepDurationMs(2), BASE_STEP_DURATION_MS / 2);
  });

  it("pause freezes progress; ticks while paused do nothing", () => {
    let s = run(createInitialState(), { type: "PLAY" }, { type: "TICK", deltaMs: 1000 }, { type: "PAUSE" });
    assert.equal(s.playback, "paused");
    const progress = s.stepProgress;
    s = reduce(s, { type: "TICK", deltaMs: 10000 });
    assert.equal(s.step, 1);
    assert.equal(s.stepProgress, progress);
    s = reduce(s, { type: "PLAY" });
    s = reduce(s, { type: "TICK", deltaMs: BASE_STEP_DURATION_MS - 1000 });
    assert.equal(s.step, 2);
  });

  it("toggle play switches between playing and paused", () => {
    let s = reduce(createInitialState(), { type: "TOGGLE_PLAY" });
    assert.equal(s.playback, "playing");
    s = reduce(s, { type: "TOGGLE_PLAY" });
    assert.equal(s.playback, "paused");
  });

  it("manual NEXT pauses autoplay", () => {
    const s = run(createInitialState(), { type: "PLAY" }, { type: "NEXT" });
    assert.equal(s.step, 2);
    assert.equal(s.playback, "paused");
  });

  it("autoplay stops at the repair fork and resumes after a choice", () => {
    let s = run(createInitialState(), { type: "PLAY" }, { type: "TICK", deltaMs: BASE_STEP_DURATION_MS * 6 });
    assert.equal(s.step, 6);
    assert.equal(s.playback, "paused");
    s = reduce(s, { type: "PLAY" });
    assert.equal(s.playback, "paused");
    s = run(s, { type: "CHOOSE_REPAIR", path: "NHEJ" }, { type: "PLAY" }, { type: "TICK", deltaMs: BASE_STEP_DURATION_MS });
    assert.equal(s.step, 7);
  });

  it("autoplay finishes at step 8 and exits to analysis", () => {
    const s = run(
      createInitialState(),
      { type: "CHOOSE_REPAIR", path: "HDR" },
      { type: "PLAY" },
      { type: "TICK", deltaMs: BASE_STEP_DURATION_MS * 8 },
    );
    assert.equal(s.step, 8);
    assert.equal(s.playback, "finished");
    assert.equal(s.exitedToAnalysis, true);
  });
});

describe("reset", () => {
  it("returns to step 1, clears the repair choice and progress, keeps parameters and speed", () => {
    const s = run(
      createInitialState({ targetSpacer: SPACER }),
      { type: "SET_SPEED", speed: 2 },
      { type: "GO_TO", step: 6 },
      { type: "CHOOSE_REPAIR", path: "HDR" },
      { type: "NEXT" },
      { type: "RESET" },
    );
    assert.equal(s.step, 1);
    assert.equal(s.repairPath, null);
    assert.equal(s.stepProgress, 0);
    assert.equal(s.playback, "idle");
    assert.equal(s.speed, 2);
    assert.equal(s.parameters.targetSpacer, SPACER);
    assert.equal(s.exitedToAnalysis, false);
  });
});

describe("PAM search", () => {
  it("validates a 20 nt spacer", () => {
    assert.equal(validateSpacer(SPACER).ok, true);
    assert.equal(validateSpacer("ACGT").reason, "wrong-length");
    assert.equal(validateSpacer("GAGTCCGAGCAGAAGAAGAX").reason, "invalid-characters");
    assert.equal(validateSpacer("").reason, "empty");
  });

  it("finds an SpCas9 NGG PAM 3' of a plus-strand protospacer, cut 3 nt upstream of the PAM", () => {
    const locus = "AAAA" + SPACER + "TGG" + "CCCC";
    const sites = findPamSites(locus, SPACER, "SpCas9");
    assert.equal(sites.length, 1);
    const site = sites[0];
    assert.equal(site.protospacerStrand, "plus");
    assert.equal(site.protospacerStart, 4);
    assert.equal(site.pamStart, 24);
    assert.equal(site.pamSequence, "TGG");
    assert.equal(site.plusStrandCut, 21);
    assert.equal(site.minusStrandCut, 21);
  });

  it("does not report a plus-strand match without NGG", () => {
    const locus = "AAAA" + SPACER + "TGT" + "CCCC";
    assert.equal(findPamSites(locus, SPACER, "SpCas9").length, 0);
  });

  it("finds a protospacer on the minus strand with the PAM on its 5' side of the plus strand", () => {
    // Minus-strand protospacer: plus window is reverse complement of spacer; PAM NGG on minus
    // appears as CCN on the plus strand, immediately 5' of the window.
    const locus = "GGGG" + "CCA" + reverseComplement(SPACER) + "TTTT";
    const sites = findPamSites(locus, SPACER, "SpCas9");
    assert.equal(sites.length, 1);
    assert.equal(sites[0].protospacerStrand, "minus");
    assert.equal(sites[0].pamSequence, "TGG");
    assert.equal(sites[0].protospacerStart, 7);
    // Cut 3 nt from the PAM-proximal (left) end.
    assert.equal(sites[0].plusStrandCut, 10);
  });

  it("SaCas9 requires NNGRRT", () => {
    const ok = "AA" + SPACER + "TTGAAT" + "CC";
    assert.equal(findPamSites(ok, SPACER, "SaCas9").length, 1);
    const bad = "AA" + SPACER + "TTGCAT" + "CC";
    assert.equal(findPamSites(bad, SPACER, "SaCas9").length, 0);
  });

  it("Cas12a finds a TTTV PAM 5' of the protospacer and makes a staggered cut", () => {
    const locus = "GG" + "TTTA" + SPACER + "GGGGGG";
    const sites = findPamSites(locus, SPACER, "Cas12a");
    assert.equal(sites.length, 1);
    const site = sites[0];
    assert.equal(site.pamSequence, "TTTA");
    assert.equal(site.protospacerStart, 6);
    assert.equal(site.plusStrandCut, 6 + 18);
    assert.equal(site.minusStrandCut, 6 + 23);
  });
});

describe("parameters", () => {
  it("recomputes PAM sites when the nuclease or spacer changes", () => {
    const locus = "AAAA" + SPACER + "TGG" + "CCCC";
    let s = reduce(createInitialState(), { type: "SET_PARAMETERS", patch: { locus, targetSpacer: SPACER } });
    assert.equal(s.pamSites.length, 1);
    assert.equal(currentSite(s)?.pamSequence, "TGG");
    s = reduce(s, { type: "SET_PARAMETERS", patch: { nuclease: "Cas12a" } });
    assert.equal(s.pamSites.length, 0);
    assert.equal(s.selectedSite, null);
  });
});

describe("text slots", () => {
  it("has SciWriter what-happens, key-molecule and footnote text for all 8 steps", () => {
    for (const step of [1, 2, 3, 4, 5, 6, 7, 8] as const) {
      const slot = STEP_TEXT_SLOTS[step];
      assert.equal(slot.step, step);
      for (const lang of ["en", "ru"] as const) {
        assert.ok(slot.whatHappens[lang].length >= 2 && slot.whatHappens[lang].length <= 4);
        assert.ok(slot.keyMolecules[lang].length > 0);
        assert.ok(slot.footnotes[lang].length > 0);
      }
    }
  });
});
