"use client";

import { useEffect, useMemo, useState } from "react";
import { lt } from "@/lib/scoring/types";
import { pick } from "@/lib/i18n";
import {
  assessCellularSafety,
  exportScenariosToCsv,
  exportScenariosToJson,
  getDefaultPresets,
  normalizeDna,
  scanOffTargets,
  scoreOnTarget,
  simulateRepairOutcomes,
  type AnalysisParams,
  type CellCyclePhase,
  type CellType,
  type DeliveryMethod,
  type Locale,
  type NucleaseId,
  type SafetyLevel,
  type SavedScenario,
} from "@/lib/scoring";
import { HowCalculated } from "./HowCalculated";
import { getAnalysisCopy } from "./i18n";
import {
  formatAlleleLabel,
  formatLocusLabel,
  formatRawValue,
  formatSeedMismatch,
  formatTrigger,
} from "./display-locale";
import { CITATIONS } from "@/lib/scoring";
import { ScenarioRadar } from "./ScenarioRadar";
import { parseAnalysisSearch, type RepairPath } from "./url-params";
import { AlleleHistogram, FactorBars, MismatchMap, ScoreSummary } from "./PanelVisuals";

const NUCLEASES: readonly NucleaseId[] = [
  "SpCas9",
  "SpCas9-HF1",
  "eSpCas9",
  "SaCas9",
  "Cas12a",
];

const DELIVERIES: readonly DeliveryMethod[] = ["RNP", "plasmid", "mRNA+LNP"];
const PHASES: readonly CellCyclePhase[] = ["G0", "G1", "S", "G2", "M"];

function buildScenario(id: string, name: string, params: AnalysisParams): SavedScenario {
  return {
    id,
    name,
    savedAt: "2026-12-18T00:00:00.000Z",
    params,
    onTarget: scoreOnTarget(params),
    offTarget: scanOffTargets(params),
    repair: simulateRepairOutcomes(params),
    safety: assessCellularSafety(params),
  };
}

function getInitialScenarios(locale: Locale): SavedScenario[] {
  const presets = getDefaultPresets();
  const base = presets[0];
  const s1: AnalysisParams = {
    spacer: base.spacer,
    pam: base.pam,
    leftFlank: base.leftFlank,
    rightFlank: base.rightFlank,
    nuclease: "SpCas9",
    delivery: "plasmid",
    hasDonor: false,
    cellCyclePhase: "G1",
    cellType: "dividing",
    multiplexTargets: 1,
    seed: 42,
  };
  const s2: AnalysisParams = {
    ...s1,
    nuclease: "SpCas9-HF1",
    delivery: "RNP",
    hasDonor: true,
    cellCyclePhase: "S",
  };
  return [
    buildScenario(
      "preset-a",
      pick(locale, { en: "SpCas9 + plasmid (G1)", ru: "SpCas9 + плазмида (G1)", kk: "SpCas9 + плазмида (G1)" }),
      s1
    ),
    buildScenario(
      "preset-b",
      locale === "ru" ? "SpCas9-HF1 + RNP + HDR (S)" : "SpCas9-HF1 + RNP + HDR (S)",
      s2
    ),
  ];
}

function safetyBadgeClass(level: SafetyLevel): string {
  if (level === "high") {
    return "border-red-700 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/60 dark:text-red-200";
  }
  if (level === "moderate") {
    return "border-amber-700 bg-amber-50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/60 dark:text-amber-200";
  }
  return "border-zinc-400 bg-zinc-100 text-zinc-800 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200";
}

function triggerDownload(filename: string, mimeType: string, content: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export interface AnalysisPanelProps {
  locale: Locale;
}

export function AnalysisPanel({ locale }: AnalysisPanelProps) {
  const copy = getAnalysisCopy(locale);
  const presets = getDefaultPresets();
  const defaultPreset = presets[0];

  const [params, setParams] = useState<AnalysisParams>({
    spacer: defaultPreset.spacer,
    pam: defaultPreset.pam,
    leftFlank: defaultPreset.leftFlank,
    rightFlank: defaultPreset.rightFlank,
    nuclease: "SpCas9",
    delivery: "RNP",
    hasDonor: true,
    cellCyclePhase: "S",
    cellType: "dividing",
    multiplexTargets: 1,
    seed: 42,
  });

  const [spacerDraft, setSpacerDraft] = useState(defaultPreset.spacer);
  const [presetChoice, setPresetChoice] = useState(defaultPreset.id);
  const [fromSimulation, setFromSimulation] = useState<{ applied: string[]; repairPath: RepairPath | null } | null>(null);

  // Apply parameters passed by simulation step 8 via the query string (static export: browser only).
  useEffect(() => {
    const parsed = parseAnalysisSearch(window.location.search);
    if (parsed.applied.length === 0) return;
    const timer = window.setTimeout(() => {
      setParams((prev) => {
        const next = { ...prev, ...parsed.params };
        const match = getDefaultPresets().find(
          (preset) =>
            preset.spacer === next.spacer &&
            preset.pam === next.pam &&
            preset.nuclease === next.nuclease
        );
        setPresetChoice(match ? match.id : "from-simulation");
        return next;
      });
      if (parsed.params.spacer) setSpacerDraft(parsed.params.spacer);
      setFromSimulation({ applied: parsed.applied, repairPath: parsed.repairPath });
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const [scenarioName, setScenarioName] = useState("");
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(() =>
    getInitialScenarios(locale)
  );

  const normalizedDraft = normalizeDna(spacerDraft);
  const isValidSpacer =
    normalizedDraft.length === 20 && /^[ACGT]{20}$/.test(normalizedDraft);

  const activeParams: AnalysisParams = useMemo(
    () => ({
      ...params,
      spacer: isValidSpacer ? normalizedDraft : params.spacer,
    }),
    [params, isValidSpacer, normalizedDraft]
  );

  const onTarget = useMemo(() => scoreOnTarget(activeParams), [activeParams]);
  const offTarget = useMemo(() => scanOffTargets(activeParams), [activeParams]);
  const repair = useMemo(() => simulateRepairOutcomes(activeParams), [activeParams]);
  const safety = useMemo(() => assessCellularSafety(activeParams), [activeParams]);

  const handlePresetChange = (presetId: string) => {
    const found = presets.find((p) => p.id === presetId);
    if (!found) return;
    setPresetChoice(found.id);
    setSpacerDraft(found.spacer);
    setParams((prev) => ({
      ...prev,
      spacer: found.spacer,
      pam: found.pam,
      leftFlank: found.leftFlank,
      rightFlank: found.rightFlank,
      nuclease: found.nuclease as NucleaseId,
    }));
  };

  const handleSaveScenario = () => {
    if (savedScenarios.length >= 4) return;
    const label =
      scenarioName.trim() ||
      activeParams.nuclease + " · " + activeParams.delivery + " (" + activeParams.cellCyclePhase + ")";
    const next: SavedScenario = {
      id: "sc-" + Date.now(),
      name: label,
      savedAt: new Date().toISOString(),
      params: activeParams,
      onTarget,
      offTarget,
      repair,
      safety,
    };
    setSavedScenarios((prev) => [...prev, next]);
    setScenarioName("");
  };

  const handleRemoveScenario = (id: string) => {
    setSavedScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-8">

      {fromSimulation && (
        <p
          role="status"
          data-testid="from-simulation"
          className="rounded border border-zinc-300 bg-white p-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          {pick(locale, {
            en: "Parameters carried over from the simulation: ",
            ru: "Параметры перенесены из симуляции: ",
            kk: "Параметрлер симуляциядан көшірілді: ",
          })}
          <span className="font-mono">{fromSimulation.applied.join(", ")}</span>
          {fromSimulation.repairPath && (
            <>
              {pick(locale, { en: ". Selected repair path: ", ru: ". Выбранный путь репарации: ", kk: ". Таңдалған репарация жолы: " })}
              <strong>{fromSimulation.repairPath}</strong>
              {pick(locale, {
                en: ". The outcome distribution below shows all pathways for these parameters.",
                ru: ". Распределение исходов ниже показывает все пути для этих параметров.",
                kk: ". Төмендегі нәтижелер таралуы осы параметрлер үшін барлық жолдарды көрсетеді.",
              })}
            </>
          )}
        </p>
      )}

      {/* Parameter controls (TZ.md section 5) */}
      <section
        aria-labelledby="analysis-controls-heading"
        className="rounded border border-zinc-300 p-4 dark:border-zinc-700"
      >
        <h2 id="analysis-controls-heading" className="text-lg font-semibold">
          {copy.controlsTitle}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="preset-select" className="block text-xs font-medium uppercase tracking-wide">
              {copy.presetLabel}
            </label>
            <select
              id="preset-select"
              value={presetChoice}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {presetChoice === "from-simulation" && (
                <option value="from-simulation">
                  {pick(locale, { en: "Carried over from the simulation", ru: "Перенесено из симуляции", kk: "Симуляциядан көшірілген" })}
                </option>
              )}
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {lt(p.label, locale)}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="spacer-input" className="block text-xs font-medium uppercase tracking-wide">
              {copy.spacerLabel}
            </label>
            <input
              id="spacer-input"
              type="text"
              value={spacerDraft}
              onChange={(e) => setSpacerDraft(e.target.value)}
              maxLength={24}
              spellCheck={false}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
            {!isValidSpacer && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
                {copy.invalidSpacer}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pam-input" className="block text-xs font-medium uppercase tracking-wide">
              {copy.pamLabel}
            </label>
            <input
              id="pam-input"
              type="text"
              value={params.pam}
              onChange={(e) => setParams((p) => ({ ...p, pam: e.target.value }))}
              maxLength={8}
              spellCheck={false}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label htmlFor="nuclease-select" className="block text-xs font-medium uppercase tracking-wide">
              {copy.nucleaseLabel}
            </label>
            <select
              id="nuclease-select"
              value={params.nuclease}
              onChange={(e) =>
                setParams((p) => ({ ...p, nuclease: e.target.value as NucleaseId }))
              }
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {NUCLEASES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="delivery-select" className="block text-xs font-medium uppercase tracking-wide">
              {copy.deliveryLabel}
            </label>
            <select
              id="delivery-select"
              value={params.delivery}
              onChange={(e) =>
                setParams((p) => ({ ...p, delivery: e.target.value as DeliveryMethod }))
              }
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {DELIVERIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="phase-select" className="block text-xs font-medium uppercase tracking-wide">
              {copy.cellCycleLabel}
            </label>
            <select
              id="phase-select"
              value={params.cellCyclePhase}
              onChange={(e) =>
                setParams((p) => ({ ...p, cellCyclePhase: e.target.value as CellCyclePhase }))
              }
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {PHASES.map((ph) => (
                <option key={ph} value={ph}>
                  {ph}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="celltype-select" className="block text-xs font-medium uppercase tracking-wide">
              {copy.cellTypeLabel}
            </label>
            <select
              id="celltype-select"
              value={params.cellType}
              onChange={(e) =>
                setParams((p) => ({ ...p, cellType: e.target.value as CellType }))
              }
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="dividing">{copy.dividing}</option>
              <option value="postmitotic">{copy.postmitotic}</option>
            </select>
          </div>

          <div>
            <label htmlFor="multiplex-input" className="block text-xs font-medium uppercase tracking-wide">
              {copy.multiplexLabel}
            </label>
            <input
              id="multiplex-input"
              type="number"
              min={1}
              max={6}
              value={params.multiplexTargets ?? 1}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  multiplexTargets: Math.max(1, Math.min(6, Number(e.target.value) || 1)),
                }))
              }
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label htmlFor="seed-input" className="block text-xs font-medium uppercase tracking-wide">
              {copy.seedLabel}
            </label>
            <input
              id="seed-input"
              type="number"
              value={params.seed ?? 42}
              onChange={(e) =>
                setParams((p) => ({ ...p, seed: Number(e.target.value) || 0 }))
              }
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <div className="flex items-center gap-2 pt-5">
            <input
              id="donor-checkbox"
              type="checkbox"
              checked={params.hasDonor}
              onChange={(e) => setParams((p) => ({ ...p, hasDonor: e.target.checked }))}
              className="h-4 w-4"
            />
            <label htmlFor="donor-checkbox" className="text-sm font-medium">
              {copy.donorLabel}
            </label>
          </div>
        </div>
      </section>

      <ScoreSummary
        locale={locale}
        scorePercent={onTarget.scorePercent}
        specificity={offTarget.aggregateSpecificity}
        pathways={repair.pathwayShares}
      />

      {/* 1. On-target efficiency */}
      <section
        aria-labelledby="ontarget-heading"
        className="rounded border border-zinc-300 p-4 dark:border-zinc-700"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="ontarget-heading" className="text-lg font-semibold">
            {copy.onTargetTitle}
          </h2>
          <p className="text-sm">
            {copy.onTargetScore}:{" "}
            <strong className="font-mono text-base">{onTarget.scorePercent.toFixed(1)} / 100</strong>
          </p>
        </div>

        <FactorBars locale={locale} factors={onTarget.factors} />

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-300 dark:border-zinc-700">
                <th className="py-2 pr-3">{copy.factorCol}</th>
                <th className="py-2 pr-3">{copy.valueCol}</th>
                <th className="py-2 pr-3">{copy.subscoreCol}</th>
                <th className="py-2 pr-3">{copy.weightCol}</th>
                <th className="py-2">{copy.contribCol}</th>
              </tr>
            </thead>
            <tbody>
              {onTarget.factors.map((f) => (
                <tr key={f.id} className="border-b border-zinc-200 dark:border-zinc-800">
                  <td className="py-2 pr-3">
                    <div className="font-medium">{lt(f.name, locale)}</div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">
                      {lt(f.explanation, locale)}
                    </div>
                  </td>
                  <td className="py-2 pr-3 font-mono text-xs">{formatRawValue(f.rawValue, locale)}</td>
                  <td className="py-2 pr-3 font-mono">{f.subscore.toFixed(2)}</td>
                  <td className="py-2 pr-3 font-mono">{(f.weight * 100).toFixed(0)}%</td>
                  <td className="py-2 font-mono">{(f.contribution * 100).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <HowCalculated
          locale={locale}
          formula={lt(onTarget.formulaSummary, locale)}
          citations={onTarget.citations}
        />
      </section>

      {/* 2. Off-target scan */}
      <section
        aria-labelledby="offtarget-heading"
        className="rounded border border-zinc-300 p-4 dark:border-zinc-700"
      >
        <h2 id="offtarget-heading" className="text-lg font-semibold">
          {copy.offTargetTitle}
        </h2>
        <p className="mt-2 rounded bg-zinc-100 p-2.5 text-xs text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
          {lt(offTarget.datasetDisclaimer, locale)}
        </p>

        <div className="mt-3 flex flex-wrap gap-6 text-sm">
          <div>
            {copy.aggregateSpec}:{" "}
            <strong className="font-mono">
              {(offTarget.aggregateSpecificity * 100).toFixed(1)}%
            </strong>
          </div>
          <div>
            {copy.hitsFound}: <strong className="font-mono">{offTarget.hits.length}</strong>
          </div>
          <div>
            {copy.totalCfd}:{" "}
            <strong className="font-mono">{offTarget.totalOffTargetCfd.toFixed(4)}</strong>
          </div>
        </div>

        {offTarget.hits.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{copy.noHits}</p>
        ) : (
          <>
          <MismatchMap locale={locale} hits={offTarget.hits} />
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-300 dark:border-zinc-700">
                  <th className="py-2 pr-3">{copy.siteCol}</th>
                  <th className="py-2 pr-3">{copy.mmCol}</th>
                  <th className="py-2 pr-3">{copy.posCol}</th>
                  <th className="py-2 pr-3">{copy.cfdCol}</th>
                  <th className="py-2">{copy.locusCol}</th>
                </tr>
              </thead>
              <tbody>
                {offTarget.hits.map((h) => (
                  <tr key={h.id} className="border-b border-zinc-200 dark:border-zinc-800">
                    <td className="py-2 pr-3 font-mono text-xs">
                      {h.sequence}{" "}
                      <span className="font-semibold text-zinc-600 dark:text-zinc-400">
                        {h.pam}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-mono">
                      {h.mismatchCount} ({formatSeedMismatch(h.seedMismatchCount, locale)})
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs">
                      {h.mismatchPositions.join(", ")}
                    </td>
                    <td className="py-2 pr-3 font-mono">{h.cfdScore.toFixed(4)}</td>
                    <td className="py-2 text-xs">{formatLocusLabel(h.locusLabel, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        <HowCalculated
          locale={locale}
          formula={lt(offTarget.formulaSummary, locale)}
          citations={offTarget.citations}
        />
      </section>

      {/* 3. Repair outcome distribution */}
      <section
        aria-labelledby="repair-heading"
        className="rounded border border-zinc-300 p-4 dark:border-zinc-700"
      >
        <h2 id="repair-heading" className="text-lg font-semibold">
          {copy.repairTitle}
        </h2>
        <p className="mt-2 rounded bg-zinc-100 p-2.5 text-xs text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
          {lt(repair.simplifiedDisclaimer, locale)}
        </p>

        <div className="mt-3 flex flex-wrap gap-6 text-sm">
          <div>
            NHEJ: <strong className="font-mono">{(repair.pathwayShares.NHEJ * 100).toFixed(1)}%</strong>
          </div>
          <div>
            MMEJ: <strong className="font-mono">{(repair.pathwayShares.MMEJ * 100).toFixed(1)}%</strong>
          </div>
          <div>
            HDR: <strong className="font-mono">{(repair.pathwayShares.HDR * 100).toFixed(1)}%</strong>
          </div>
          <div>
            {copy.frameshiftLabel}:{" "}
            <strong className="font-mono">{(repair.frameshiftFraction * 100).toFixed(1)}%</strong>
          </div>
          <div>
            {copy.hdrLabel}:{" "}
            <strong className="font-mono">{(repair.preciseHdrFraction * 100).toFixed(1)}%</strong>
          </div>
        </div>

        <AlleleHistogram locale={locale} outcomes={repair.outcomes} numTrials={repair.numTrials} />

        {/* Allele frequency list (visible without JS) */}
        <div className="mt-4 space-y-2" role="list" aria-label={copy.alleleCol}>
          {repair.outcomes.slice(0, 10).map((o) => {
            const pct = o.frequency * 100;
            const barColor =
              o.category === "HDR"
                ? "bg-emerald-700 dark:bg-emerald-500"
                : o.category === "MMEJ-del"
                  ? "bg-amber-700 dark:bg-amber-500"
                  : "bg-sky-700 dark:bg-sky-500";
            return (
              <div key={o.id} role="listitem" className="space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="font-mono">{formatAlleleLabel(o, locale)}</span>
                  <span className="font-mono">
                    {pct.toFixed(1)}% ({o.count}/{repair.numTrials})
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className={"h-2.5 rounded " + barColor}
                    style={{ width: Math.max(1, Math.min(100, pct)) + "%" }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-700 dark:text-zinc-300">
            {copy.microhomologiesTitle}
          </h3>
          {repair.microhomologies.length === 0 ? (
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {copy.noMicrohomologies}
            </p>
          ) : (
            <div className="mt-1.5 flex flex-wrap gap-2">
              {repair.microhomologies.slice(0, 6).map((m) => (
                <span
                  key={m.deletionLength + "-" + m.sequence}
                  className="rounded border border-zinc-300 px-2 py-0.5 font-mono text-xs dark:border-zinc-700"
                >
                  {locale === "ru" ? "−" + m.deletionLength + " п.н. · микрогомология: " + m.sequence + " (скор " + m.score.toFixed(2) + ")" : locale === "kk" ? "−" + m.deletionLength + " н.ж. · микрогомология: " + m.sequence + " (скор " + m.score.toFixed(2) + ")" : "-" + m.deletionLength + " bp · MH: " + m.sequence + " (score " + m.score.toFixed(2) + ")"}
                </span>
              ))}
            </div>
          )}
        </div>

        <HowCalculated
          locale={locale}
          formula={lt(repair.formulaSummary, locale)}
          citations={repair.citations}
        />
      </section>

      {/* 4. Cellular safety */}
      <section
        aria-labelledby="safety-heading"
        className="rounded border border-zinc-300 p-4 dark:border-zinc-700"
      >
        <h2 id="safety-heading" className="text-lg font-semibold">
          {copy.safetyTitle}
        </h2>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{copy.safetyNote}</p>

        <div className="mt-4 space-y-3">
          {safety.warnings.map((w) => {
            const badgeText =
              w.level === "high"
                ? copy.levelHigh
                : w.level === "moderate"
                  ? copy.levelModerate
                  : copy.levelInfo;
            return (
              <article
                key={w.id}
                className={"rounded border p-3 text-sm " + safetyBadgeClass(w.level)}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{lt(w.title, locale)}</h3>
                  <span className="rounded border border-current px-2 py-0.5 text-xs font-medium">
                    {badgeText}
                  </span>
                </div>
                <p className="mt-2 leading-relaxed">{lt(w.summary, locale)}</p>
                <p className="mt-2 text-xs opacity-90">
                  <strong>{copy.triggeredBy}</strong> {w.triggeredBy.map((t) => formatTrigger(t, locale)).join("; ")}
                </p>
                <p className="mt-1 text-xs">
                  {w.citations.map((c, i) => (
                    <span key={c.id}>
                      {i > 0 ? " · " : ""}
                      <a
                        href={"https://doi.org/" + c.doi}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                      >
                        {c.shortLabel} ({c.doi})
                      </a>
                    </span>
                  ))}
                </p>
              </article>
            );
          })}
        </div>

        <HowCalculated
          locale={locale}
          formula={lt(safety.formulaSummary, locale)}
          citations={safety.citations}
        />
      </section>

      {/* 5. Scenario comparison & JSON/CSV export */}
      <section
        aria-labelledby="compare-heading"
        className="rounded border border-zinc-300 p-4 dark:border-zinc-700"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="compare-heading" className="text-lg font-semibold">
            {copy.compareTitle}
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  "crispr-scenarios.json",
                  "application/json;charset=utf-8",
                  exportScenariosToJson(savedScenarios)
                )
              }
              className="rounded border border-zinc-400 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
            >
              {copy.exportJson}
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  "crispr-scenarios.csv",
                  "text/csv;charset=utf-8",
                  exportScenariosToCsv(savedScenarios)
                )
              }
              className="rounded border border-zinc-400 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800"
            >
              {copy.exportCsv}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder={copy.scenarioNamePlaceholder}
            aria-label={copy.scenarioNamePlaceholder}
            className="min-w-[220px] flex-1 rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="button"
            disabled={savedScenarios.length >= 4}
            onClick={handleSaveScenario}
            className="rounded border border-zinc-900 bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
          >
            {copy.saveScenario}
          </button>
        </div>
        {savedScenarios.length >= 4 && (
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            {copy.maxScenariosReached}
          </p>
        )}

        <div className="mt-4 grid gap-4 lg:grid-cols-[280px_1fr]">
          <ScenarioRadar locale={locale} scenarios={savedScenarios} />

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-300 dark:border-zinc-700">
                  <th className="py-2 pr-2">{copy.colScenario}</th>
                  <th className="py-2 pr-2">{copy.colConfig}</th>
                  <th className="py-2 pr-2">{copy.axisOnTarget}</th>
                  <th className="py-2 pr-2">{copy.axisSpecificity}</th>
                  <th className="py-2 pr-2">{copy.axisFrameshift}</th>
                  <th className="py-2 pr-2">{copy.axisHdr}</th>
                  <th className="py-2 pr-2">{copy.colSafetyHigh}</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {savedScenarios.map((sc) => (
                  <tr key={sc.id} className="border-b border-zinc-200 dark:border-zinc-800">
                    <td className="py-2 pr-2 font-medium">{sc.name}</td>
                    <td className="py-2 pr-2 font-mono">
                      {sc.params.nuclease}, {sc.params.delivery}, {sc.params.cellCyclePhase}
                      {sc.params.hasDonor ? ", +HDR" : ""}
                    </td>
                    <td className="py-2 pr-2 font-mono">{sc.onTarget.scorePercent.toFixed(1)}%</td>
                    <td className="py-2 pr-2 font-mono">
                      {(sc.offTarget.aggregateSpecificity * 100).toFixed(1)}%
                    </td>
                    <td className="py-2 pr-2 font-mono">
                      {(sc.repair.frameshiftFraction * 100).toFixed(1)}%
                    </td>
                    <td className="py-2 pr-2 font-mono">
                      {(sc.repair.preciseHdrFraction * 100).toFixed(1)}%
                    </td>
                    <td className="py-2 pr-2 font-mono">
                      {sc.safety.warnings.filter((w) => w.level === "high").length}
                    </td>
                    <td className="py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveScenario(sc.id)}
                        className="underline text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                      >
                        {copy.removeScenario}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <HowCalculated
          locale={locale}
          formula={
            locale === "kk"
              ? "Әр сақталған сценарий (2–4) 1–4 метрикалармен бірдей функциялар арқылы өз параметрлерімен қайта есептеледі. Осьтер: on-target скор / 100; ерекшелік = 1 / (1 + sum(CFD)); рамканы жылжытатын инделдер үлесі; дәл HDR өзгерісінің үлесі. Бөлек жиынтық балл жоқ: сценарийлер осы төрт шама бойынша салыстырылады, жоғары деңгейлі ескертулер саны қауіпсіздік чек-листінен алынады. JSON және CSV экспорты сол мәндерді қамтиды."
              : locale === "ru"
              ? "Каждый сохранённый сценарий (2–4) пересчитывается теми же функциями, что и метрики 1–4, с его собственными параметрами. Оси: on-target скор / 100; специфичность = 1 / (1 + sum(CFD)); доля инделов со сдвигом рамки; доля точной правки HDR. Отдельного сводного балла нет: сценарии сравниваются по этим четырём величинам, число предупреждений высокого уровня берётся из чек-листа безопасности. Экспорт JSON и CSV содержит те же значения."
              : "Each saved scenario (2–4) is recomputed with the same functions as metrics 1–4, using its own parameters. Axes: on-target score / 100; specificity = 1 / (1 + sum(CFD)); frameshift indel fraction; precise HDR fraction. There is no separate composite score: scenarios are compared on these four quantities, and the high-level warning count comes from the safety checklist. JSON and CSV export contain the same values."
          }
          citations={[CITATIONS.doench2016, CITATIONS.shen2018, CITATIONS.allen2019]}
        />
      </section>
    </div>
  );
}
