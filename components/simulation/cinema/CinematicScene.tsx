"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { SimLocale } from "../labels";
import type { NucleaseId, PamSite, RepairPath, SimulationStep } from "../types";
import { H, W } from "./kit";
import { buildModel } from "./model";
import { SCENE_SECONDS, drawScene } from "./scenes";
import { TX } from "./text";

export interface CinematicSceneProps {
  step: SimulationStep;
  locale: SimLocale;
  spacer: string;
  site: PamSite | null;
  locus: string;
  nuclease: NucleaseId;
  repairPath: RepairPath | null;
  /** Playback speed multiplier for the choreography. */
  speed: number;
  /** When true the scene is drawn once, at its final state, with no motion. */
  reducedMotion: boolean;
  /** Change this value to replay the current step from the beginning. */
  replay: number;
  /** Accessible description of the scene. */
  title: string;
}

const CROSSFADE = 0.7;

/**
 * Canvas 2D renderer for the simulation. Each step is a choreographed timeline that starts
 * when the step opens, then keeps idling with ambient motion. Step changes cross-fade.
 */
export function CinematicScene(props: CinematicSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const snapRef = useRef<HTMLCanvasElement | null>(null);
  const clock = useRef({ t: 0, time: 0, fade: 1 });
  const live = useRef(props);

  const model = useMemo(
    () => buildModel(props.spacer, props.site, props.nuclease, props.locus),
    [props.spacer, props.site, props.nuclease, props.locus],
  );
  const modelRef = useRef(model);
  useLayoutEffect(() => {
    live.current = props;
    modelRef.current = model;
  });

  // Restart the timeline (with a cross-fade from the last frame) on step, path or replay change.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && canvas.width > 0) {
      const snap = snapRef.current ?? document.createElement("canvas");
      snap.width = canvas.width;
      snap.height = canvas.height;
      snap.getContext("2d")?.drawImage(canvas, 0, 0);
      snapRef.current = snap;
      clock.current.fade = 0;
    }
    clock.current.t = 0;
  }, [props.step, props.repairPath, props.replay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let dirty = true;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round((canvas.clientWidth * H * dpr) / W));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        dirty = true;
      }
    };

    const render = () => {
      const p = live.current;
      const c = clock.current;
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      const t = p.reducedMotion ? 60 : c.t;
      drawScene(ctx, p.step, {
        t,
        time: p.reducedMotion ? 0 : c.time,
        m: modelRef.current,
        tx: TX[p.locale],
        repair: p.repairPath,
        protein: p.nuclease === "Cas12a" ? "Cas12a" : p.nuclease,
      });
      const snap = snapRef.current;
      if (snap && c.fade < 1 && !p.reducedMotion) {
        const a = 1 - c.fade;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = a * a;
        const s = 1 + c.fade * 0.06;
        const dw = canvas.width * s;
        const dh = canvas.height * s;
        ctx.drawImage(snap, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const p = live.current;
      const c = clock.current;
      if (visible && !document.hidden) {
        if (!p.reducedMotion) {
          c.time += dt;
          c.t += dt * p.speed;
          c.fade = Math.min(1, c.fade + dt / CROSSFADE);
          render();
        } else if (dirty) {
          render();
          dirty = false;
        }
      }
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    });
    io.observe(canvas);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // In reduced-motion mode redraw whenever the inputs change.
  useEffect(() => {
    if (!props.reducedMotion) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    drawScene(ctx, props.step, {
      t: 60,
      time: 0,
      m: model,
      tx: TX[props.locale],
      repair: props.repairPath,
      protein: props.nuclease === "Cas12a" ? "Cas12a" : props.nuclease,
    });
  }, [props.reducedMotion, props.step, props.locale, props.repairPath, props.nuclease, model]);

  return (
    <canvas
      ref={canvasRef}
      className="cinema-canvas"
      role="img"
      aria-label={props.title}
      style={{
        display: "block",
        width: "100%",
        aspectRatio: `${W} / ${H}`,
        borderRadius: 12,
        background: "#030814",
      }}
    />
  );
}

export { SCENE_SECONDS };
