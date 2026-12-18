import { findPamSites } from "./pam";
import type {
  ExperimentParameters,
  RepairPath,
  SimulationState,
  SimulationStep,
  StepKey,
} from "./types";

export const FIRST_STEP: SimulationStep = 1;
export const LAST_STEP: SimulationStep = 8;
export const REPAIR_FORK_STEP: SimulationStep = 6;

export const MIN_SPEED = 0.25;
export const MAX_SPEED = 4;
export const DEFAULT_SPEED = 1;
/** Duration of one step at speed 1x, in milliseconds. Playback timing only, not a biological rate. */
export const BASE_STEP_DURATION_MS = 9000;

export const STEP_KEYS: Record<SimulationStep, StepKey> = {
  1: "cell-and-nucleus",
  2: "dna",
  3: "grna",
  4: "cas9-binding",
  5: "cut",
  6: "repair",
  7: "outcome",
  8: "analysis",
};

export const STEPS: readonly SimulationStep[] = [1, 2, 3, 4, 5, 6, 7, 8];

export const DEFAULT_PARAMETERS: ExperimentParameters = {
  targetSpacer: "",
  locus: "",
  nuclease: "SpCas9",
  delivery: "RNP",
  donorPresent: false,
  cellCyclePhase: "G1",
  cellType: "dividing",
};

export type SimulationEvent =
  | { type: "NEXT" }
  | { type: "PREV" }
  | { type: "GO_TO"; step: SimulationStep }
  | { type: "PLAY" }
  | { type: "PAUSE" }
  | { type: "TOGGLE_PLAY" }
  | { type: "SET_SPEED"; speed: number }
  | { type: "TICK"; deltaMs: number }
  | { type: "RESET" }
  | { type: "CHOOSE_REPAIR"; path: RepairPath }
  | { type: "SET_PARAMETERS"; patch: Partial<ExperimentParameters> }
  | { type: "SELECT_SITE"; index: number };

export function clampSpeed(speed: number): number {
  if (!Number.isFinite(speed)) return DEFAULT_SPEED;
  return Math.min(MAX_SPEED, Math.max(MIN_SPEED, speed));
}

export function stepDurationMs(speed: number): number {
  return BASE_STEP_DURATION_MS / clampSpeed(speed);
}

function isStep(n: number): n is SimulationStep {
  return Number.isInteger(n) && n >= FIRST_STEP && n <= LAST_STEP;
}

function withSites(state: SimulationState): SimulationState {
  const pamSites = findPamSites(state.parameters.locus, state.parameters.targetSpacer, state.parameters.nuclease);
  const selectedSite = pamSites.length === 0 ? null : Math.min(state.selectedSite ?? 0, pamSites.length - 1);
  return { ...state, pamSites, selectedSite };
}

export function createInitialState(parameters: Partial<ExperimentParameters> = {}): SimulationState {
  return withSites({
    step: FIRST_STEP,
    repairPath: null,
    playback: "idle",
    speed: DEFAULT_SPEED,
    stepProgress: 0,
    parameters: { ...DEFAULT_PARAMETERS, ...parameters },
    pamSites: [],
    selectedSite: null,
    exitedToAnalysis: false,
  });
}

/** Forward movement out of the repair fork needs a chosen path. */
export function canGoNext(state: SimulationState): boolean {
  if (state.step === REPAIR_FORK_STEP && state.repairPath === null) return false;
  return true;
}

export function canGoPrev(state: SimulationState): boolean {
  return state.step > FIRST_STEP || state.exitedToAnalysis;
}

function advance(state: SimulationState, fromAutoplay: boolean): SimulationState {
  if (state.step === LAST_STEP) {
    return { ...state, playback: "finished", stepProgress: 1, exitedToAnalysis: true };
  }
  if (!canGoNext(state)) {
    // Autoplay stops at the fork until the user picks a repair path.
    return { ...state, playback: fromAutoplay ? "paused" : state.playback, stepProgress: 0 };
  }
  const step = (state.step + 1) as SimulationStep;
  return { ...state, step, stepProgress: 0, exitedToAnalysis: false };
}

function manual(state: SimulationState): SimulationState {
  // Any manual navigation stops autoplay but keeps the chosen speed.
  return state.playback === "playing" ? { ...state, playback: "paused" } : state;
}

export function reduce(state: SimulationState, event: SimulationEvent): SimulationState {
  switch (event.type) {
    case "NEXT": {
      const s = manual(state);
      if (s.exitedToAnalysis) return s;
      return advance(s, false);
    }
    case "PREV": {
      const s = manual(state);
      if (s.exitedToAnalysis) return { ...s, exitedToAnalysis: false, stepProgress: 0, playback: "paused" };
      if (s.step === FIRST_STEP) return { ...s, stepProgress: 0 };
      return { ...s, step: (s.step - 1) as SimulationStep, stepProgress: 0, playback: s.playback === "finished" ? "paused" : s.playback };
    }
    case "GO_TO": {
      if (!isStep(event.step)) return state;
      const s = manual(state);
      // Jumping forward past the fork still requires a repair choice.
      if (event.step > REPAIR_FORK_STEP && s.repairPath === null && s.step <= REPAIR_FORK_STEP) {
        return { ...s, step: REPAIR_FORK_STEP, stepProgress: 0, exitedToAnalysis: false };
      }
      return {
        ...s,
        step: event.step,
        stepProgress: 0,
        exitedToAnalysis: false,
        playback: s.playback === "finished" ? "paused" : s.playback,
      };
    }
    case "PLAY": {
      if (state.exitedToAnalysis) return state;
      if (state.step === REPAIR_FORK_STEP && state.repairPath === null) return { ...state, playback: "paused" };
      return { ...state, playback: "playing" };
    }
    case "PAUSE":
      if (state.playback !== "playing") return state;
      return { ...state, playback: "paused" };
    case "TOGGLE_PLAY":
      return reduce(state, { type: state.playback === "playing" ? "PAUSE" : "PLAY" });
    case "SET_SPEED":
      return { ...state, speed: clampSpeed(event.speed) };
    case "TICK": {
      if (state.playback !== "playing") return state;
      if (!Number.isFinite(event.deltaMs) || event.deltaMs <= 0) return state;
      let s = state;
      let remaining = event.deltaMs;
      // Consume time across step boundaries; guard against runaway loops.
      for (let guard = 0; guard < STEPS.length + 1 && remaining > 0; guard++) {
        const duration = stepDurationMs(s.speed);
        const left = (1 - s.stepProgress) * duration;
        // Tolerance absorbs floating-point drift so an exactly-complete step advances.
        if (remaining < left - 1e-6) {
          return { ...s, stepProgress: Math.min(1, s.stepProgress + remaining / duration) };
        }
        remaining = Math.max(0, remaining - left);
        if (remaining < 1e-6) remaining = 0;
        s = advance({ ...s, stepProgress: 1 }, true);
        if (s.playback !== "playing") return s;
      }
      return s;
    }
    case "RESET":
      return withSites({
        ...createInitialState(state.parameters),
        speed: state.speed,
      });
    case "CHOOSE_REPAIR": {
      // The choice can be made at the fork or revisited later; it is kept across steps.
      return { ...state, repairPath: event.path };
    }
    case "SET_PARAMETERS": {
      const parameters = { ...state.parameters, ...event.patch };
      return withSites({ ...state, parameters });
    }
    case "SELECT_SITE": {
      if (!Number.isInteger(event.index) || event.index < 0 || event.index >= state.pamSites.length) return state;
      return { ...state, selectedSite: event.index };
    }
    default:
      return state;
  }
}

export function currentSite(state: SimulationState) {
  return state.selectedSite === null ? null : state.pamSites[state.selectedSite] ?? null;
}
