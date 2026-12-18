"use client";

import Link from "next/link";
import { Icon } from "../icons";
import { useEffect, useReducer, useRef, useState } from "react";
import {
  DELIVERY_LABELS,
  DELIVERY_OPTIONS,
  CELL_TYPE_OPTIONS,
  EXAMPLE_LOCUS,
  EXAMPLE_SPACER,
  NUCLEASE_LABELS,
  PHASE_OPTIONS,
  REPAIR_OPTIONS,
  STEP_TITLES,
  UI,
  type SimLocale,
} from "./labels";
import { STEPS, createInitialState, currentSite, reduce } from "./machine";
import { NUCLEASE_IDS } from "./nucleases";
import { validateSpacer } from "./pam";
import { Scene } from "./scenes";
import { CinematicScene } from "./cinema/CinematicScene";
import { STEP_TEXT_SLOTS } from "./slots";
import type { SimulationStep } from "./types";

const SPEEDS = [0.25, 0.5, 1, 2, 4];

export function SimulationPlayer({ locale }: { locale: SimLocale }) {
  const t = UI[locale];
  const titles = STEP_TITLES[locale];
  const [state, dispatch] = useReducer(reduce, undefined, () =>
    createInitialState({ targetSpacer: EXAMPLE_SPACER, locus: EXAMPLE_LOCUS }),
  );
  const [spacerInput, setSpacerInput] = useState(EXAMPLE_SPACER);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [diagram, setDiagram] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [replay, setReplay] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Mark the view as enhanced only when JavaScript runs, so no-JS visitors keep the static steps.
    const root = rootRef.current?.closest(".simulation-root");
    root?.classList.add("sim-enhanced");
    return () => root?.classList.remove("sim-enhanced");
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    // Reduced motion disables autoplay animation.
    if (reducedMotion && state.playback === "playing") dispatch({ type: "PAUSE" });
  }, [reducedMotion, state.playback]);

  useEffect(() => {
    if (state.playback !== "playing") return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      dispatch({ type: "TICK", deltaMs: now - last });
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [state.playback]);

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    const typing = target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA";
    if (typing || target.isContentEditable || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "ArrowRight") {
      if (state.step === 8) return;
      e.preventDefault();
      dispatch({ type: "NEXT" });
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      dispatch({ type: "PREV" });
    } else if (e.key === "Home") {
      e.preventDefault();
      dispatch({ type: "RESET" });
    } else if (e.key === " " && !reducedMotion && target.tagName !== "BUTTON" && target.tagName !== "A") {
      e.preventDefault();
      dispatch({ type: "TOGGLE_PLAY" });
    }
  }

  const step = state.step;
  const slots = STEP_TEXT_SLOTS[step];
  const whatHappens = slots.whatHappens[locale];
  const keyMolecules = slots.keyMolecules[locale];
  const footnotes = slots.footnotes[locale];
  const site = currentSite(state);
  const spacerCheck = validateSpacer(spacerInput);
  const atFork = step === 6;
  const blocked = atFork && state.repairPath === null;
  const playing = state.playback === "playing";
  const analysisQuery = new URLSearchParams({
    spacer: state.parameters.targetSpacer,
    locus: state.parameters.locus,
    nuclease: state.parameters.nuclease,
    delivery: state.parameters.delivery,
    donor: state.parameters.donorPresent ? "1" : "0",
    phase: state.parameters.cellCyclePhase,
    cellType: state.parameters.cellType,
  });
  if (site) analysisQuery.set("pam", site.pamSequence);
  if (state.repairPath) analysisQuery.set("repair", state.repairPath);
  const analysisHref = `${locale === "en" ? "" : "/" + locale}/analysis/?${analysisQuery.toString()}`;

  const btn =
    "rounded border border-zinc-400 bg-white px-3 py-2 text-sm hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div
      ref={rootRef}
      className="simulation-player mt-6"
      onKeyDown={onKeyDown}
      tabIndex={0}
      role="region"
      aria-label={t.controls}
    >
      <nav aria-label={t.steps}>
        <ol className="step-strip">
          {STEPS.map((n) => (
            <li key={n}>
              <button
                type="button"
                className={`rounded border px-2 py-1 text-xs ${n === step ? "border-blue-700 bg-blue-50 font-semibold" : "border-zinc-300"}`}
                aria-current={n === step ? "step" : undefined}
                aria-label={`${n}. ${titles[n]}`}
                onClick={() => {
                  dispatch({ type: "GO_TO", step: n });
                  if (n > 6 && state.repairPath === null) {
                    requestAnimationFrame(() =>
                      rootRef.current?.querySelector<HTMLInputElement>(".choice input")?.focus(),
                    );
                  }
                }}
              >
                <b>{n}</b>
                <span>{titles[n]}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="theatre">
        <div className="projector">
          <div className="screen-heading">
            <h2 aria-live="polite">
              {t.stepOf(step)} · {titles[step]}
            </h2>
            <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
              <Icon name={zoom ? "close" : "expand"} size={16} />
              {locale === "ru" ? (zoom ? "Уменьшить" : "Увеличить") : locale === "kk" ? (zoom ? "Кішірейту" : "Үлкейту") : zoom ? "Zoom out" : "Zoom in"}
            </button>
          </div>
          <div
            className={zoom ? "film zoomed" : "film"}
            tabIndex={zoom ? 0 : undefined}
            onKeyDown={(e) => {
              if (zoom) e.stopPropagation();
            }}
          >
            <figure className="m-0 min-w-0 rounded border border-zinc-300 p-1" aria-label={t.scene}>
              {diagram ? (
                <div className="scheme-plate">
                <Scene
                  step={step}
                  locale={locale}
                  spacer={state.parameters.targetSpacer}
                  site={site}
                  locus={state.parameters.locus}
                  nuclease={state.parameters.nuclease}
                  repairPath={state.repairPath}
                  progress={reducedMotion ? 0 : state.stepProgress}
                />
                </div>
              ) : (
                <CinematicScene
                  step={step}
                  locale={locale}
                  spacer={state.parameters.targetSpacer}
                  site={site}
                  locus={state.parameters.locus}
                  nuclease={state.parameters.nuclease}
                  repairPath={state.repairPath}
                  speed={state.speed}
                  reducedMotion={reducedMotion}
                  replay={replay}
                  title={`${t.stepOf(step)} · ${titles[step]}`}
                />
              )}
            </figure>
          </div>
          <div className="scene-tools">
            {!diagram && !reducedMotion && (
              <button type="button" className="scene-switch" onClick={() => setReplay((n) => n + 1)}>
                <Icon name="play" size={14} />
                {locale === "ru" ? "Повторить шаг" : locale === "kk" ? "Қадамды қайталау" : "Replay step"}
              </button>
            )}
            <button
              type="button"
              className="scene-switch"
              aria-pressed={diagram}
              onClick={() => {
                setDiagram(!diagram);
                setZoom(false);
              }}
            >
              <Icon name="book" size={15} />
              {locale === "ru" ? (diagram ? "Анимация" : "Схема") : locale === "kk" ? (diagram ? "Анимация" : "Схема") : diagram ? "Animation" : "Diagram"}
            </button>
          </div>
          {atFork && (
            <fieldset className="choice">
              <legend className="font-medium">{t.repairChoice}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {REPAIR_OPTIONS.map((path) => (
                  <label
                    key={path}
                    className={`cursor-pointer rounded border px-3 py-2 text-sm ${state.repairPath === path ? "border-blue-700 bg-blue-50" : "border-zinc-400"}`}
                  >
                    <input
                      type="radio"
                      name="repair-path"
                      className="mr-2"
                      checked={state.repairPath === path}
                      onChange={() => dispatch({ type: "CHOOSE_REPAIR", path })}
                    />
                    {path}
                  </label>
                ))}
              </div>
              {blocked && (
                <p role="status" className="mt-2 text-sm">
                  {t.repairHint}
                </p>
              )}
            </fieldset>
          )}

          <div role="group" aria-label={t.controls} className="transport">
            <button
              type="button"
              className={btn}
              onClick={() => dispatch({ type: "PREV" })}
              disabled={step === 1 && !state.exitedToAnalysis}
            >
              ← {t.prev}
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => dispatch({ type: "TOGGLE_PLAY" })}
              disabled={reducedMotion}
              aria-pressed={playing}
            >
              {playing ? t.pause : t.play}
            </button>
            {step === 8 ? (
              <Link className="primary-action" href={analysisHref}>
                {t.toAnalysis} →
              </Link>
            ) : (
              <button
                type="button"
                className={btn + " primary-action"}
                onClick={() => dispatch({ type: "NEXT" })}
                disabled={blocked}
              >
                {t.next} →
              </button>
            )}
            <button type="button" className={btn} onClick={() => dispatch({ type: "RESET" })}>
              {t.reset}
            </button>
            <label className="ml-2 flex items-center gap-2 text-sm">
              {t.speed}
              <select
                className="rounded border border-zinc-400 px-2 py-1"
                value={state.speed}
                onChange={(e) => dispatch({ type: "SET_SPEED", speed: Number(e.target.value) })}
              >
                {SPEEDS.map((s) => (
                  <option key={s} value={s}>
                    {s}×
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-2 h-1 w-full rounded bg-zinc-200" aria-hidden="true">
            <div
              className="h-1 rounded bg-teal-700"
              style={{ width: `${Math.round(state.stepProgress * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-zinc-600">{t.keyboard}</p>
        </div>
        <section className="explain" data-step-text={step} key={step}>
          {whatHappens.length > 0 && (
            <div className="mt-2">
              <h3 className="font-medium">{t.whatHappens}</h3>
              {whatHappens.map((p, i) => (
                <p key={i} className="mt-2 leading-7">
                  {p}
                </p>
              ))}
            </div>
          )}
          {keyMolecules.length > 0 && (
            <div className="mt-2">
              <h3 className="font-medium">{t.keyMolecules}</h3>
              <ul className="list-disc pl-5">
                {keyMolecules.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          {footnotes.length > 0 && (
            <details className="mt-4">
              <summary>{t.sources}</summary>
              <ol className="list-decimal pl-5 text-sm">
                {footnotes.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ol>
            </details>
          )}
        </section>
      </div>

      <fieldset className="mt-6 rounded border border-zinc-300 p-3">
        <legend className="px-1 font-medium">{t.params}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm">
            {t.spacer}
            <input
              className="rounded border border-zinc-400 px-2 py-1 font-mono uppercase"
              value={spacerInput}
              maxLength={24}
              spellCheck={false}
              aria-invalid={!spacerCheck.ok}
              onChange={(e) => {
                setSpacerInput(e.target.value);
                const v = validateSpacer(e.target.value);
                if (v.ok) dispatch({ type: "SET_PARAMETERS", patch: { targetSpacer: v.normalized } });
              }}
            />
            {!spacerCheck.ok && <span className="text-xs text-red-700">{t.spacerInvalid}</span>}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            {t.locus}
            <input
              className="rounded border border-zinc-400 px-2 py-1 font-mono uppercase"
              value={state.parameters.locus}
              spellCheck={false}
              onChange={(e) => dispatch({ type: "SET_PARAMETERS", patch: { locus: e.target.value } })}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            {t.nuclease}
            <select
              className="rounded border border-zinc-400 px-2 py-1"
              value={state.parameters.nuclease}
              onChange={(e) =>
                dispatch({
                  type: "SET_PARAMETERS",
                  patch: { nuclease: e.target.value as typeof state.parameters.nuclease },
                })
              }
            >
              {NUCLEASE_IDS.map((id) => (
                <option key={id} value={id}>
                  {NUCLEASE_LABELS[id]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            {t.delivery}
            <select
              className="rounded border border-zinc-400 px-2 py-1"
              value={state.parameters.delivery}
              onChange={(e) =>
                dispatch({
                  type: "SET_PARAMETERS",
                  patch: { delivery: e.target.value as typeof state.parameters.delivery },
                })
              }
            >
              {DELIVERY_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {DELIVERY_LABELS[locale][d]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            {t.phase}
            <select
              className="rounded border border-zinc-400 px-2 py-1"
              value={state.parameters.cellCyclePhase}
              onChange={(e) =>
                dispatch({
                  type: "SET_PARAMETERS",
                  patch: { cellCyclePhase: e.target.value as typeof state.parameters.cellCyclePhase },
                })
              }
            >
              {PHASE_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            {t.cellType}
            <select
              className="rounded border border-zinc-400 px-2 py-1"
              value={state.parameters.cellType}
              onChange={(e) =>
                dispatch({
                  type: "SET_PARAMETERS",
                  patch: { cellType: e.target.value as typeof state.parameters.cellType },
                })
              }
            >
              {CELL_TYPE_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c === "dividing" ? t.dividing : t.postmitotic}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={state.parameters.donorPresent}
              onChange={(e) => dispatch({ type: "SET_PARAMETERS", patch: { donorPresent: e.target.checked } })}
            />
            {t.donor}
          </label>
        </div>
        <p className="mt-3 text-sm" aria-live="polite">
          {state.pamSites.length > 0 ? t.pamFound(state.pamSites.length) : t.pamNone}
          {site && (
            <>
              {" · "}
              {t.pam} {site.pamSequence}, {site.protospacerStrand} {t.strand}
            </>
          )}
        </p>
        {state.pamSites.length > 1 && (
          <label className="mt-2 flex items-center gap-2 text-sm">
            {t.site}
            <select
              className="rounded border border-zinc-400 px-2 py-1"
              value={state.selectedSite ?? 0}
              onChange={(e) => dispatch({ type: "SELECT_SITE", index: Number(e.target.value) })}
            >
              {state.pamSites.map((s, i) => (
                <option key={i} value={i}>
                  {i + 1}: {s.pamSequence} ({s.protospacerStrand})
                </option>
              ))}
            </select>
          </label>
        )}
      </fieldset>
    </div>
  );
}

export type { SimulationStep };
