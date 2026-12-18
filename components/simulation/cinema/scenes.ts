import type { RepairPath, SimulationStep } from "../types";
import {
  C,
  H,
  W,
  arrow,
  backdrop,
  blobPath,
  bracket,
  burst,
  callout,
  clamp,
  easeIn,
  easeInOut,
  easeOut,
  easeOutBack,
  glowDot,
  helix,
  label,
  ladder,
  lerp,
  mix,
  rng,
  roundRect,
  seg,
  shockwave,
  sphere,
  strand,
  vignette,
  window01,
  withAlpha,
  type Ctx,
} from "./kit";
import { complement, type SiteModel } from "./model";
import type { Tx } from "./text";

export interface Frame {
  /** Seconds since the step started (scaled by playback speed). */
  t: number;
  /** Free-running seconds for ambient motion. */
  time: number;
  m: SiteModel;
  tx: Tx;
  repair: RepairPath | null;
  protein: string;
}

/** Length of each step's choreography at 1× speed, in seconds. After it, the scene keeps idling. */
export const SCENE_SECONDS: Record<SimulationStep, number> = {
  1: 8,
  2: 9,
  3: 9,
  4: 8,
  5: 7,
  6: 8.5,
  7: 6,
  8: 5,
};

export function drawScene(ctx: Ctx, step: SimulationStep, f: Frame) {
  switch (step) {
    case 1:
      return cellScene(ctx, f);
    case 2:
      return dnaScene(ctx, f);
    case 3:
      return scanScene(ctx, f);
    case 4:
      return bindScene(ctx, f);
    case 5:
      return cutScene(ctx, f);
    case 6:
      return repairScene(ctx, f);
    case 7:
      return outcomeScene(ctx, f);
    case 8:
      return analysisScene(ctx, f);
  }
}

/* =========================================================================
 * Step 1 · cell and nucleus
 * ========================================================================= */

const CELL = (() => {
  const r = rng(11);
  const specks = Array.from({ length: 140 }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.92;
    return { a, d, ph: r() * 6.28, s: 0.8 + r() * 1.8 };
  });
  const mitos = [
    { x: 300, y: 250, rot: -0.5, l: 92 },
    { x: 360, y: 520, rot: 0.35, l: 80 },
    { x: 1010, y: 520, rot: -0.3, l: 88 },
    { x: 1040, y: 250, rot: 0.6, l: 70 },
    { x: 220, y: 400, rot: 1.3, l: 64 },
  ];
  const chroma = Array.from({ length: 16 }, () => {
    const pts = Array.from({ length: 7 }, () => ({ a: r() * Math.PI * 2, d: 0.15 + r() * 0.7 }));
    return { pts, ph: r() * 6.28, hue: r() < 0.5 ? C.violet : C.magenta };
  });
  return { specks, mitos, chroma };
})();

const NUC = { x: 720, y: 350, r: 165 };

function cellScene(ctx: Ctx, f: Frame) {
  const { t, time, tx } = f;
  backdrop(ctx, time, "#0b2140");
  const zoom = easeInOut(seg(t, 3.2, 6.6));
  const z = 1 + 1.75 * zoom;
  const cx = lerp(640, NUC.x, zoom);
  const cy = lerp(370, NUC.y, zoom);
  const toScreen = (x: number, y: number) => [W / 2 + (x - cx) * z, H / 2 + (y - cy) * z] as const;
  const intro = easeOut(seg(t, 0, 1.2));

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(z * lerp(0.92, 1, intro), z * lerp(0.92, 1, intro));
  ctx.translate(-cx, -cy);
  ctx.globalAlpha = intro;

  // cell body
  blobPath(ctx, 640, 370, 540, 300, time * 0.6, 0.025, 1);
  const body = ctx.createRadialGradient(640, 370, 60, 640, 370, 560);
  body.addColorStop(0, "rgba(40,90,160,0.55)");
  body.addColorStop(1, "rgba(10,40,90,0.35)");
  ctx.fillStyle = body;
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [w, a] of [
    [22, 0.08],
    [10, 0.22],
    [3.5, 0.95],
  ] as const) {
    ctx.strokeStyle = withAlpha(C.cyan, a);
    ctx.lineWidth = w;
    ctx.stroke();
  }
  blobPath(ctx, 640, 370, 528, 289, time * 0.6, 0.025, 1);
  ctx.strokeStyle = withAlpha(C.blue, 0.5);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // cytoplasm specks (ribosomes, vesicles)
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const s of CELL.specks) {
    const x = 640 + Math.cos(s.a + Math.sin(time * 0.2 + s.ph) * 0.03) * 520 * s.d;
    const y = 370 + Math.sin(s.a) * 285 * s.d + Math.sin(time * 0.8 + s.ph) * 3;
    const dn = Math.hypot(x - NUC.x, y - NUC.y);
    if (dn < NUC.r + 12) continue;
    glowDot(ctx, x, y, s.s, C.blue, 0.35);
  }
  ctx.restore();

  // endoplasmic reticulum: wavy sheets hugging the nucleus
  ctx.save();
  ctx.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    const R = NUC.r + 34 + k * 22;
    ctx.beginPath();
    for (let a = 2.0; a <= 4.4; a += 0.04) {
      const rr = R + Math.sin(a * 14 + time * 1.2 + k) * 6;
      const x = NUC.x + Math.cos(a) * rr;
      const y = NUC.y + Math.sin(a) * rr;
      if (a === 2.0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = withAlpha(C.violet, 0.55 - k * 0.1);
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();

  // mitochondria
  for (const mt of CELL.mitos) {
    ctx.save();
    ctx.translate(mt.x, mt.y + Math.sin(time * 0.7 + mt.x) * 5);
    ctx.rotate(mt.rot + Math.sin(time * 0.5 + mt.y) * 0.05);
    const g = ctx.createLinearGradient(0, -20, 0, 20);
    g.addColorStop(0, "#fdba74");
    g.addColorStop(1, "#9a3412");
    ctx.fillStyle = g;
    roundRect(ctx, -mt.l / 2, -19, mt.l, 38, 19);
    ctx.fill();
    ctx.strokeStyle = "#fed7aa";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -mt.l / 2 + 12; x <= mt.l / 2 - 12; x += 4) {
      const yy = Math.sin(x * 0.45 + time * 2) * 9;
      if (x === -mt.l / 2 + 12) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    ctx.restore();
  }

  // nucleus
  blobPath(ctx, NUC.x, NUC.y, NUC.r, NUC.r * 0.96, time * 0.5, 0.015, 4);
  const ng = ctx.createRadialGradient(NUC.x - 40, NUC.y - 50, 10, NUC.x, NUC.y, NUC.r);
  ng.addColorStop(0, "rgba(167,139,250,0.55)");
  ng.addColorStop(1, "rgba(76,29,149,0.55)");
  ctx.fillStyle = ng;
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = withAlpha("#c4b5fd", 0.95);
  ctx.lineWidth = 4;
  ctx.stroke();
  blobPath(ctx, NUC.x, NUC.y, NUC.r - 9, (NUC.r - 9) * 0.96, time * 0.5, 0.015, 4);
  ctx.strokeStyle = withAlpha("#a5b4fc", 0.5);
  ctx.lineWidth = 2;
  ctx.stroke();
  // pores
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2 + 0.1;
    glowDot(
      ctx,
      NUC.x + Math.cos(a) * (NUC.r - 4),
      NUC.y + Math.sin(a) * (NUC.r - 4) * 0.96,
      3.4,
      "#e0e7ff",
      0.9,
    );
  }
  // chromatin territories: coiled, slowly writhing fibres
  ctx.lineCap = "round";
  CELL.chroma.forEach((ch, idx) => {
    const ca = ch.pts[0].a;
    const cd = 0.2 + ch.pts[0].d * 0.55;
    const cxx = NUC.x + Math.cos(ca) * NUC.r * cd;
    const cyy = NUC.y + Math.sin(ca) * NUC.r * cd;
    const pts = Array.from({ length: 9 }, (_, k) => {
      const a = (k / 9) * Math.PI * 2 + ch.ph;
      const rr = 16 + 22 * ch.pts[(k % 6) + 1].d + Math.sin(time * 0.8 + k + idx) * 4;
      return { x: cxx + Math.cos(a) * rr, y: cyy + Math.sin(a) * rr };
    });
    ctx.beginPath();
    const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    });
    const m0 = mid(pts[8], pts[0]);
    ctx.moveTo(m0.x, m0.y);
    for (let k = 0; k < 9; k++) {
      const mm = mid(pts[k], pts[(k + 1) % 9]);
      ctx.quadraticCurveTo(pts[k].x, pts[k].y, mm.x, mm.y);
    }
    ctx.strokeStyle = withAlpha(ch.hue, 0.55);
    ctx.lineWidth = 3;
    ctx.stroke();
    for (const p of pts) glowDot(ctx, p.x, p.y, 2, "#f5d0fe", 0.45);
  });
  ctx.restore();
  // nucleolus
  blobPath(ctx, NUC.x + 48, NUC.y + 40, 44, 38, time, 0.06, 9);
  const nl = ctx.createRadialGradient(NUC.x + 36, NUC.y + 28, 4, NUC.x + 48, NUC.y + 40, 48);
  nl.addColorStop(0, "#f5d0fe");
  nl.addColorStop(1, "#7e22ce");
  ctx.fillStyle = nl;
  ctx.fill();

  // RNP particles: from the membrane to a pore and into the nucleus
  const pore = { x: NUC.x + Math.cos(3.6) * NUC.r, y: NUC.y + Math.sin(3.6) * NUC.r };
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 6; k++) {
    const u = (time * 0.11 + k / 6) % 1;
    const sx = 180 + k * 18;
    const sy = 150 + k * 46;
    let x: number;
    let y: number;
    if (u < 0.6) {
      const p = easeInOut(u / 0.6);
      x = lerp(sx, pore.x, p) + Math.sin(u * 30 + k) * 6;
      y = lerp(sy, pore.y, p) + Math.cos(u * 26 + k) * 6;
    } else {
      const p = easeOut((u - 0.6) / 0.4);
      x = lerp(pore.x, NUC.x - 20 + k * 8, p);
      y = lerp(pore.y, NUC.y - 50 + k * 14, p);
    }
    const a = Math.min(1, u * 8, (1 - u) * 6);
    glowDot(ctx, x, y, 6, C.amber, 0.9 * a);
    glowDot(ctx, x + 5, y + 2, 4, C.cyan, 0.8 * a);
  }
  ctx.restore();
  ctx.restore();

  // labels (screen space)
  const out = 1 - seg(t, 2.8, 3.4);
  const inA = seg(t, 0.8, 1.6) * out;
  const L = (txt: string, wx: number, wy: number, lx: number, ly: number, col: string, a: number) => {
    const [sx, sy] = toScreen(wx, wy);
    callout(ctx, txt, sx, sy, lx, ly, col, a);
  };
  L(tx.membrane, 230, 130, 190, 50, C.cyan, inA);
  L(tx.mito, 300, 250, 170, 300, C.orange, inA);
  L(tx.er, 530, 300, 400, 120, C.violet, inA);
  L(tx.nucleus, NUC.x + 80, NUC.y - 120, 930, 90, "#c4b5fd", inA);
  L(tx.cytoplasm, 900, 600, 1060, 650, C.blue, inA);
  const inB = seg(t, 6.4, 7.2);
  L(tx.nucleolus, NUC.x + 48, NUC.y + 40, 1060, 560, "#f0abfc", inB);
  L(tx.pore, NUC.x + Math.cos(-0.25) * NUC.r, NUC.y + Math.sin(-0.25) * NUC.r, 1080, 200, "#e0e7ff", inB);
  L(tx.chromatin, NUC.x - 40, NUC.y - 70, 420, 100, C.violet, inB);
  label(ctx, tx.rnp, W / 2, H - 46, { color: C.amber, size: 19, pill: true, alpha: inB });
  vignette(ctx);
}

/* =========================================================================
 * Step 2 · DNA: chromosome → chromatin → helix → base pairs
 * ========================================================================= */

function dnaScene(ctx: Ctx, f: Frame) {
  const { t, time, tx, m } = f;
  backdrop(ctx, time, "#141a3d");

  // A. chromosome
  const aOut = seg(t, 1.6, 2.4);
  const aA = easeOut(seg(t, 0, 0.8)) * (1 - aOut);
  if (aA > 0.01) {
    ctx.save();
    const s = 1 + easeIn(aOut) * 3.2;
    ctx.translate(W / 2, H / 2);
    ctx.scale(s, s);
    ctx.rotate(Math.sin(time * 0.4) * 0.04);
    ctx.globalAlpha = aA;
    for (const [rot, ph] of [
      [0.42, 0],
      [-0.42, 1],
    ] as const) {
      ctx.save();
      ctx.rotate(rot);
      blobPath(ctx, 0, 0, 46, 210, time + ph, 0.03, 3 + ph);
      const g = ctx.createLinearGradient(-46, 0, 46, 0);
      g.addColorStop(0, "#4c1d95");
      g.addColorStop(0.5, "#a78bfa");
      g.addColorStop(1, "#4c1d95");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = withAlpha("#ddd6fe", 0.8);
      ctx.lineWidth = 2;
      ctx.stroke();
      for (let k = -9; k <= 9; k++) {
        ctx.strokeStyle = withAlpha(k % 3 === 0 ? "#f0abfc" : "#c4b5fd", 0.35);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-40, k * 21);
        ctx.lineTo(40, k * 21 + 4);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    glowDot(ctx, 0, 0, 16, "#f0abfc", 0.9);
    ctx.restore();
    ctx.restore();
    label(ctx, tx.chromosome, W / 2, 70, { color: "#ddd6fe", size: 22, pill: true, alpha: aA });
  }

  // B. nucleosome fiber
  const bA = Math.min(easeOut(seg(t, 1.9, 2.7)), 1 - seg(t, 4.0, 4.7));
  if (bA > 0.01) {
    const zoomIn = easeIn(seg(t, 4.0, 4.7));
    ctx.save();
    ctx.globalAlpha = bA;
    ctx.translate(W / 2, H / 2);
    const s0 = lerp(0.6, 1, easeOut(seg(t, 1.9, 2.9))) * (1 + zoomIn * 2.5);
    ctx.scale(s0, s0);
    ctx.translate(-W / 2, -H / 2);
    const path = (u: number) => ({
      x: lerp(-40, W + 40, u),
      y: H / 2 + Math.sin(u * 9 + time * 0.5) * 70 + Math.sin(u * 23) * 16,
    });
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let k = 0; k <= 200; k++) {
      const p = path(k / 200);
      if (k === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = withAlpha(C.blue, 0.9);
    ctx.lineWidth = 5;
    ctx.stroke();
    for (let k = 0; k < 9; k++) {
      const u = (k + 0.5) / 9;
      const p = path(u);
      sphere(ctx, p.x, p.y, 40, "#8b5cf6");
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = withAlpha(C.cyan, 0.9);
      ctx.lineWidth = 5;
      for (const off of [-12, 12]) {
        ctx.beginPath();
        ctx.ellipse(
          p.x,
          p.y + off * 0.4,
          44,
          14,
          0.35 + Math.sin(time + k) * 0.05,
          Math.PI * 0.05,
          Math.PI * 0.95,
        );
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    label(ctx, tx.nucleosome, W / 2, 70, { color: C.cyan, size: 22, pill: true, alpha: bA * (1 - zoomIn) });
  }

  // C/D. helix, then untwist to a readable ladder
  const seq = m.guide;
  const cA = easeOut(seg(t, 4.3, 5.2));
  const untwist = easeInOut(seg(t, 6.4, 8.0));
  if (cA > 0.01 && untwist < 0.999) {
    const amp = lerp(110, 34, untwist);
    const twist = lerp((Math.PI * 2) / 10.5, 0, untwist);
    const phase = time * 1.1 * (1 - untwist) + (Math.PI / 2) * untwist;
    const hx = helix(ctx, {
      x0: 110,
      x1: W - 110,
      y: 380,
      amp,
      phase,
      pairs: 34,
      twist,
      seq: seq + complement(seq).split("").reverse().join(""),
      alpha: cA * (1 - easeIn(seg(t, 7.4, 8.2))),
      thick: lerp(1.25, 1, untwist),
    });
    void hx;
    const la = cA * (1 - seg(t, 6.2, 6.8));
    label(ctx, tx.helix, W / 2, 90, { color: C.ink, size: 24, pill: true, alpha: la });
    callout(ctx, tx.major, 420, 300, 330, 170, C.blue, la * seg(t, 5.0, 5.6));
    callout(ctx, tx.minor, 880, 460, 960, 600, C.violet, la * seg(t, 5.3, 5.9));
    label(ctx, tx.unwind, W / 2, 90, { color: C.cyan, size: 22, pill: true, alpha: window01(t, 6.6, 8.2) });
  }
  const dA = easeOut(seg(t, 7.4, 8.4));
  if (dA > 0.01) {
    ctx.save();
    ctx.globalAlpha = dA;
    const dx = 50;
    const x0 = W / 2 - (19 * dx) / 2;
    const L = ladder(ctx, {
      top: seq,
      bottom: complement(seq),
      x0,
      y: 380,
      dx,
      half: 52,
      maxS: 34,
      time,
      breathe: 0.6,
    });
    ctx.restore();
    label(ctx, "5′", x0 - 40, 328, { color: "#93c5fd", size: 20, alpha: dA });
    label(ctx, "3′", x0 + 19 * dx + 40, 328, { color: "#93c5fd", size: 20, alpha: dA });
    label(ctx, "3′", x0 - 40, 432, { color: "#c4b5fd", size: 20, alpha: dA });
    label(ctx, "5′", x0 + 19 * dx + 40, 432, { color: "#c4b5fd", size: 20, alpha: dA });
    const lb = seg(t, 8.0, 8.6);
    callout(ctx, tx.backbone, L.xs(4), L.yt(4), 360, 220, "#93c5fd", lb);
    label(ctx, tx.hbonds, W / 2, 560, { color: C.ink, size: 20, pill: true, alpha: lb });
  }
  vignette(ctx);
}

/* =========================================================================
 * Shared geometry for steps 3–5: the target track
 * ========================================================================= */

function trackLayout(m: SiteModel) {
  const n = m.track.length;
  const dx = Math.min(26, (W - 120) / (n - 1));
  const x0 = (W - (n - 1) * dx) / 2;
  return { n, dx, x0, y: 470 };
}

/** Index of the spacer base at distance k from the PAM (k = 0 is PAM-proximal). */
function fromPam(m: SiteModel, k: number) {
  return m.threePrime ? m.spacerStart + 19 - k : m.spacerStart + k;
}

function isPam(m: SiteModel, i: number) {
  return i >= m.pamStart && i < m.pamStart + m.pamLen;
}
function isSeed(m: SiteModel, i: number) {
  return i >= m.seedStart && i < m.seedStart + m.seedLen;
}
function isSpacer(m: SiteModel, i: number) {
  return i >= m.spacerStart && i < m.spacerStart + 20;
}

/** The Cas protein drawn as two glowing lobes (REC and NUC) around the site. */
function protein(ctx: Ctx, cx: number, cy: number, time: number, open: number, alpha: number, wide: number) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const lobes = [
    {
      dx: -wide * 0.22 - 150 * open,
      dy: -40 - 70 * open,
      rx: wide * 0.36,
      ry: 150,
      c0: "#5eead4",
      c1: "#0f3d3a",
      seed: 2,
    },
    {
      dx: wide * 0.26 + 150 * open,
      dy: -10 - 50 * open,
      rx: wide * 0.26,
      ry: 140,
      c0: "#fdba74",
      c1: "#4a1d0a",
      seed: 5,
    },
  ];
  for (const l of lobes) {
    const x = cx + l.dx;
    const y = cy + l.dy + Math.sin(time * 0.9 + l.seed) * 4;
    blobPath(ctx, x, y, l.rx, l.ry, time * 0.7, 0.05, l.seed);
    const g = ctx.createRadialGradient(x - l.rx * 0.3, y - l.ry * 0.4, 10, x, y, Math.max(l.rx, l.ry));
    g.addColorStop(0, withAlpha(l.c0, 0.55));
    g.addColorStop(1, withAlpha(l.c1, 0.25));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = withAlpha(l.c0, 0.55);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/* =========================================================================
 * Step 3 · gRNA and the PAM search
 * ========================================================================= */

interface Leg {
  t0: number;
  t1: number;
  from: number;
  to: number;
  pause: number;
  decoy: boolean;
}

function scanSchedule(m: SiteModel) {
  const stops = [...m.decoys, m.pamStart];
  const legs: Leg[] = [];
  let pos = -6;
  let time = 0.6;
  const speed = 15; // bases per second
  for (let k = 0; k < stops.length; k++) {
    const to = stops[k];
    const dur = Math.max(0.3, Math.abs(to - pos) / speed);
    const decoy = k < stops.length - 1;
    legs.push({ t0: time, t1: time + dur, from: pos, to, pause: decoy ? 0.9 : 0, decoy });
    time += dur + (decoy ? 0.9 : 0);
    pos = to;
  }
  return { legs, arrive: legs[legs.length - 1].t1 };
}

function scanScene(ctx: Ctx, f: Frame) {
  const { t, time, tx, m } = f;
  backdrop(ctx, time, "#0b2440");
  const { dx, x0, y } = trackLayout(m);
  const { legs, arrive } = scanSchedule(m);
  let pos = legs[0].from;
  let checking: Leg | null = null;
  let checkT = 0;
  for (const l of legs) {
    if (t >= l.t0) {
      pos = lerp(l.from, l.to, easeInOut(seg(t, l.t0, l.t1)));
      if (l.decoy && t >= l.t1 && t < l.t1 + l.pause) {
        checking = l;
        checkT = t - l.t1;
      }
    }
  }
  const arrived = t >= arrive;
  const zipStart = arrive + 0.5;
  const zip = (k: number) => easeOut(seg(t, zipStart + k * 0.07, zipStart + k * 0.07 + 0.25));
  const shift = (pos - m.pamStart) * dx;
  const siteMid = x0 + (m.spacerStart + 9.5) * dx;

  const fadeIn = easeOut(seg(t, 0, 0.7));
  ctx.save();
  ctx.globalAlpha = fadeIn;
  const L = ladder(ctx, {
    top: m.track,
    bottom: m.bottom,
    x0,
    y,
    dx,
    time,
    ring: (i) => {
      if (checking && i >= checking.to && i < checking.to + m.pamLen) return C.amber;
      if (arrived && isPam(m, i)) return C.rose;
      return null;
    },
    ringBottom: (i) => (arrived && isSeed(m, i) && t > zipStart + 0.9 ? C.green : null),
  });
  ctx.restore();

  // the RNP complex: glow body + guide RNA
  const gy = y - 150;
  const enter = easeOut(seg(t, 0.3, 1.0));
  const bodyX = siteMid + shift + (m.threePrime ? 30 : -30);
  ctx.save();
  ctx.globalAlpha = enter;
  blobPath(ctx, bodyX, y - 120, 20 * dx * 0.5 + 90, 150, time * 0.8, 0.04, 3);
  const g = ctx.createRadialGradient(bodyX, y - 170, 20, bodyX, y - 120, 360);
  g.addColorStop(0, "rgba(94,234,212,0.30)");
  g.addColorStop(1, "rgba(20,184,166,0.05)");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = withAlpha(C.cyan, arrived ? 0.8 : 0.45);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  const gx = (k: number) => x0 + (m.spacerStart + k) * dx + shift;
  // test pairing lines between guide and target strand
  if (checking) {
    for (let k = 0; k < 3; k++) {
      const i = m.threePrime ? checking.to - 1 - k : checking.to + m.pamLen + k;
      const a = window01(checkT, 0.15 + k * 0.08, 0.9, 0.15);
      ctx.strokeStyle = withAlpha(C.red, a);
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x0 + i * dx, gy + 30);
      ctx.lineTo(x0 + i * dx, L.yb(i) - 26);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    label(ctx, "✕ " + tx.decoy, x0 + checking.to * dx, y + 110, {
      color: C.rose,
      size: 17,
      pill: true,
      alpha: window01(checkT, 0.2, 1.0, 0.2),
    });
  }
  if (arrived) {
    for (let k = 0; k < 20; k++) {
      const i = fromPam(m, k);
      const a = zip(k);
      if (a <= 0.01) continue;
      const seed = isSeed(m, i);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = withAlpha(seed ? C.green : "#bae6fd", 0.8 * a);
      ctx.lineWidth = seed ? 2.6 : 1.6;
      ctx.beginPath();
      ctx.moveTo(x0 + i * dx, gy + 30);
      ctx.lineTo(x0 + i * dx, lerp(gy + 30, L.yb(i) - 26, a));
      ctx.stroke();
      ctx.restore();
    }
  }
  strand(
    ctx,
    m.guide,
    (k) => gx(k),
    (k) => gy + Math.sin(time * 2 + k * 0.4) * 2,
    {
      color: C.magenta,
      down: true,
      rna: true,
      s: Math.min(22, dx * 0.82),
      alpha: () => enter,
      ring: (k) =>
        arrived && isSeed(m, m.spacerStart + k) && zip(m.threePrime ? 19 - k : k) > 0.9 ? C.green : null,
    },
  );
  // scaffold hairpins on the PAM side of the spacer
  const sx = m.threePrime ? gx(19) + dx * 0.5 : gx(0) - dx * 0.5;
  const sd = m.threePrime ? 1 : -1;
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.lineCap = "round";
  ctx.strokeStyle = C.magenta;
  ctx.lineWidth = 5;
  ctx.shadowColor = C.magenta;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(sx - 4 * sd, gy);
  ctx.bezierCurveTo(sx + 40 * sd, gy - 10, sx + 50 * sd, gy - 90, sx + 20 * sd, gy - 120);
  ctx.bezierCurveTo(sx - 5 * sd, gy - 150, sx - 40 * sd, gy - 120, sx - 10 * sd, gy - 100);
  ctx.moveTo(sx + 36 * sd, gy - 60);
  ctx.bezierCurveTo(sx + 90 * sd, gy - 70, sx + 110 * sd, gy - 20, sx + 70 * sd, gy - 10);
  ctx.stroke();
  ctx.restore();

  label(ctx, tx.scan, W / 2, 46, {
    color: C.cyan,
    size: 19,
    pill: true,
    alpha: enter * (1 - seg(t, arrive, arrive + 0.4)),
  });
  label(
    ctx,
    "✓ " + tx.pamOk + " · 5′-" + m.spec.pamPattern + "-3′",
    x0 + (m.pamStart + m.pamLen / 2) * dx,
    y + 150,
    {
      color: C.rose,
      size: 18,
      pill: true,
      alpha: seg(t, arrive, arrive + 0.4),
    },
  );
  const lbl = seg(t, zipStart + 1.4, zipStart + 1.9);
  label(ctx, tx.zipper, W / 2, 46, {
    color: C.green,
    size: 19,
    pill: true,
    alpha: seg(t, zipStart, zipStart + 0.4),
  });
  callout(
    ctx,
    `${tx.spacer} (gRNA)`,
    gx(m.threePrime ? 4 : 15),
    gy - 4,
    m.threePrime ? 260 : 1020,
    150,
    C.magenta,
    lbl,
  );
  callout(
    ctx,
    m.nuclease === "Cas12a" ? tx.repeat : tx.scaffold,
    sx + 20 * sd,
    gy - 120,
    sx + 160 * sd,
    120,
    C.magenta,
    lbl,
  );
  const s0 = x0 + m.seedStart * dx - dx / 2;
  const s1 = x0 + (m.seedStart + m.seedLen) * dx - dx / 2;
  bracket(ctx, s0, s1, y + 70, 1, C.green, `${tx.seed} · 8–12 ${tx.nt}`, lbl);
  if (!m.hasSite) label(ctx, tx.noPam, W / 2, H - 30, { color: C.amber, size: 16, alpha: lbl });
  vignette(ctx);
}

/* =========================================================================
 * Step 4 · Cas9 binding and R-loop
 * ========================================================================= */

function rloopState(m: SiteModel, open: (k: number) => number) {
  const o = (i: number) =>
    isSpacer(m, i) ? open(m.threePrime ? m.spacerStart + 19 - i : i - m.spacerStart) : 0;
  return o;
}

function drawRloop(
  ctx: Ctx,
  f: Frame,
  opts: {
    open: (k: number) => number;
    lobes: number;
    proteinAlpha: number;
    guideAlpha: number;
    breakTop?: number[];
    breakBottom?: number[];
    shift?: (i: number) => number;
    flash?: number;
  },
) {
  const { time, m } = f;
  const { dx, x0, y } = trackLayout(m);
  const o = rloopState(m, opts.open);
  const siteMid = x0 + (m.spacerStart + 9.5) * dx;
  protein(
    ctx,
    siteMid + (m.threePrime ? 30 : -30),
    y - 60,
    time,
    opts.lobes,
    opts.proteinAlpha,
    20 * dx + 120,
  );
  const lift = 128;
  const L = ladder(ctx, {
    top: m.track,
    bottom: m.bottom,
    x0,
    y,
    dx,
    time,
    topOffset: (i) =>
      -lift * easeInOut(o(i)) - Math.sin(Math.PI * clamp((i - m.spacerStart) / 19)) * 26 * o(i),
    bond: (i) => 1 - o(i),
    ring: (i) => (isPam(m, i) ? C.rose : null),
    ringBottom: (i) => (isSeed(m, i) && o(i) > 0.9 ? C.green : null),
    breakTop: opts.breakTop,
    breakBottom: opts.breakBottom,
    shift: opts.shift,
  });
  // guide RNA drops into the gap and pairs with the target strand
  const gy = (i: number) =>
    lerp(
      y - 150,
      L.yt(i) + lift * easeInOut(o(i)) + Math.sin(Math.PI * clamp((i - m.spacerStart) / 19)) * 26 * o(i),
      easeInOut(clamp(o(i) * 1.15 - 0.15)),
    );
  for (let k = 0; k < 20; k++) {
    const i = m.spacerStart + k;
    const a = easeOut(clamp(o(i) * 1.3 - 0.3)) * opts.guideAlpha;
    if (a < 0.02) continue;
    const x = L.xs(i);
    const y1 = gy(i) + L.s + 4;
    const y2 = L.yb(i) - L.s - 4;
    ctx.strokeStyle = withAlpha("#fbcfe8", 0.7 * a);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    for (const off of [-3, 3]) {
      ctx.beginPath();
      ctx.moveTo(x + off, y1);
      ctx.lineTo(x + off, y2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  strand(
    ctx,
    m.guide,
    (k) => L.xs(m.spacerStart + k),
    (k) => gy(m.spacerStart + k),
    {
      color: C.magenta,
      down: true,
      rna: true,
      s: L.s,
      alpha: () => opts.guideAlpha,
    },
  );
  return { L, o, dx, x0, y, lift };
}

function bindScene(ctx: Ctx, f: Frame) {
  const { t, time, tx, m } = f;
  backdrop(ctx, time, "#0e1f3d");
  const close = easeInOut(seg(t, 0.3, 1.9));
  const R = drawRloop(ctx, f, {
    open: (k) => seg(t, 2.0 + k * 0.13, 2.0 + k * 0.13 + 0.6),
    lobes: 1 - close,
    proteinAlpha: lerp(0.5, 1, close),
    guideAlpha: 1,
  });
  const { L, dx, x0, y } = R;
  // nuclease domains take position
  const dom = easeOut(seg(t, 5.0, 6.2));
  const hnhI = m.cutBottom;
  const ruvI = m.cutTop;
  const hx = x0 + (hnhI - 0.5) * dx;
  const rx = x0 + (ruvI - 0.5) * dx;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  glowDot(ctx, hx, lerp(H + 60, L.yb(hnhI) + 70, dom), 18, C.teal, 0.5 * dom);
  glowDot(ctx, rx, lerp(-60, L.yt(ruvI) - 70, dom), 18, C.orange, 0.5 * dom);
  ctx.restore();
  sphere(ctx, hx, lerp(H + 60, L.yb(hnhI) + 70, dom), 26, C.teal, dom);
  sphere(ctx, rx, lerp(-60, L.yt(ruvI) - 70, dom), 26, C.orange, dom);
  label(ctx, m.spec.targetStrandNuclease, hx, L.yb(hnhI) + 70, {
    color: "#04201d",
    size: 13,
    weight: 800,
    alpha: dom,
  });
  label(ctx, m.spec.nonTargetStrandNuclease, rx, L.yt(ruvI) - 70, {
    color: "#2a1205",
    size: 13,
    weight: 800,
    alpha: dom,
  });

  label(ctx, tx.clamp, W / 2, 46, { color: C.cyan, size: 19, pill: true, alpha: window01(t, 0.3, 2.4) });
  const la = seg(t, 4.4, 5.0);
  const peak = m.spacerStart + 10;
  callout(ctx, tx.rloop, L.xs(peak), L.yt(peak) - 14, W / 2 - 200, 58, C.blue, la);
  callout(ctx, tx.hybrid, L.xs(peak - 4), L.yb(peak - 4) - 40, 230, 640, C.magenta, la);
  label(ctx, f.protein, x0 + (m.spacerStart + 4) * dx, 210, {
    color: C.cyan,
    size: 26,
    weight: 800,
    alpha: seg(t, 1.2, 2.0),
  });
  label(ctx, "REC", x0 + (m.spacerStart + 2) * dx, 250, {
    color: "#99f6e4",
    size: 15,
    alpha: seg(t, 1.2, 2.0) * 0.8,
  });
  label(ctx, "NUC", x0 + (m.pamStart + 1) * dx + (m.threePrime ? 40 : -40), 270, {
    color: "#fed7aa",
    size: 15,
    alpha: seg(t, 1.2, 2.0) * 0.8,
  });
  label(ctx, "PAM", x0 + (m.pamStart + m.pamLen / 2 - 0.5) * dx, y + 82, {
    color: C.rose,
    size: 17,
    alpha: seg(t, 0.5, 1.0),
  });
  vignette(ctx);
}

/* =========================================================================
 * Step 5 · the cut
 * ========================================================================= */

function cutScene(ctx: Ctx, f: Frame) {
  const { t, time, tx, m } = f;
  backdrop(ctx, time, "#1a1030");
  const CUT = 1.5;
  const relax = easeInOut(seg(t, 2.3, 4.2));
  const sep = (m.staggered ? 16 : 30) * easeOut(seg(t, 2.6, 4.4));
  const cutAt = Math.min(m.cutTop, m.cutBottom);
  const R = drawRloop(ctx, f, {
    open: () => 1 - relax,
    lobes: relax * 0.6,
    proteinAlpha: 1 - relax * 0.8,
    guideAlpha: 1 - relax,
    breakTop: t >= CUT ? [m.cutTop] : undefined,
    breakBottom: t >= CUT ? [m.cutBottom] : undefined,
    shift: (i) => (i < cutAt ? -sep : i >= Math.max(m.cutTop, m.cutBottom) ? sep : 0),
  });
  const { L, dx, x0, y } = R;
  const approach = easeInOut(seg(t, 0.2, 1.3));
  const leave = easeIn(seg(t, 2.2, 3.4));
  const bx = (i: number) => L.xs(i) - dx / 2 + (i < cutAt ? 0 : sep);
  const ht = { x: bx(m.cutBottom), y: L.yb(m.cutBottom) };
  const rt = { x: bx(m.cutTop), y: L.yt(m.cutTop) };
  const hy = lerp(ht.y + 70, ht.y + 26, approach) + leave * 220;
  const ry = lerp(rt.y - 70, rt.y - 26, approach) - leave * 220;
  const charge = seg(t, 0.6, CUT);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  glowDot(ctx, ht.x, hy, 18 + charge * 10, C.teal, (0.4 + charge * 0.5) * (1 - leave));
  glowDot(ctx, rt.x, ry, 18 + charge * 10, C.orange, (0.4 + charge * 0.5) * (1 - leave));
  ctx.restore();
  sphere(ctx, ht.x, hy, 26, C.teal, 1 - leave);
  sphere(ctx, rt.x, ry, 26, C.orange, 1 - leave);
  label(ctx, m.spec.targetStrandNuclease, ht.x, hy, {
    color: "#04201d",
    size: 13,
    weight: 800,
    alpha: 1 - leave,
  });
  label(ctx, m.spec.nonTargetStrandNuclease, rt.x, ry, {
    color: "#2a1205",
    size: 13,
    weight: 800,
    alpha: 1 - leave,
  });
  callout(
    ctx,
    `${m.spec.targetStrandNuclease}: ${tx.hnh}`,
    ht.x + 20,
    hy + 20,
    ht.x + 240,
    H - 60,
    C.teal,
    window01(t, 0.4, 2.4),
  );
  callout(
    ctx,
    `${m.spec.nonTargetStrandNuclease}: ${tx.ruvc}`,
    rt.x - 20,
    ry - 20,
    rt.x - 250,
    70,
    C.orange,
    window01(t, 0.4, 2.4),
  );

  // flash
  const e = t - CUT;
  shockwave(ctx, ht.x, (ht.y + rt.y) / 2, e, "#fecdd3", 260);
  burst(ctx, ht.x, ht.y, e, 3, [C.white, C.rose, C.amber], 40, 420);
  burst(ctx, rt.x, rt.y, e - 0.05, 5, [C.white, C.orange, C.amber], 34, 380);
  if (e > 0 && e < 0.12) {
    ctx.fillStyle = `rgba(255,240,245,${0.35 * (1 - e / 0.12)})`;
    ctx.fillRect(0, 0, W, H);
  }
  // break-site glow after the cut
  if (t > CUT) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 4);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    glowDot(ctx, bx(m.cutTop) - sep, L.yt(m.cutTop), 8, C.rose, 0.8 * pulse);
    glowDot(ctx, bx(m.cutTop) + sep, L.yt(m.cutTop), 8, C.rose, 0.8 * pulse);
    glowDot(ctx, bx(m.cutBottom) - sep, L.yb(m.cutBottom), 8, C.rose, 0.8 * pulse);
    glowDot(ctx, bx(m.cutBottom) + sep, L.yb(m.cutBottom), 8, C.rose, 0.8 * pulse);
    ctx.restore();
  }
  const fin = seg(t, 4.2, 4.8);
  label(ctx, "DSB · " + tx.dsb, W / 2, 60, { color: C.rose, size: 22, pill: true, alpha: fin });
  if (!m.staggered && m.threePrime) {
    bracket(
      ctx,
      bx(m.cutTop) + sep + 2,
      x0 + (m.pamStart - 0.5) * dx + sep,
      y + 72,
      1,
      C.rose,
      tx.bp3,
      fin,
      17,
    );
    label(ctx, tx.blunt, W / 2, H - 50, { color: C.ink, size: 19, pill: true, alpha: fin });
  } else {
    label(ctx, m.staggered ? tx.stagger : tx.blunt, W / 2, H - 50, {
      color: C.ink,
      size: 19,
      pill: true,
      alpha: fin,
    });
  }
  label(
    ctx,
    "PAM",
    x0 + (m.pamStart + m.pamLen / 2 - 0.5) * dx + sep,
    y + 82 + (m.threePrime && !m.staggered ? 46 : 0),
    { color: C.rose, size: 16, alpha: fin },
  );
  vignette(ctx);
}

/* =========================================================================
 * Step 6 · repair
 * ========================================================================= */

function ends(m: SiteModel) {
  const c = clamp(m.cutTop, 9, m.track.length - 9);
  return { left: m.track.slice(c - 9, c), right: m.track.slice(c, c + 9) };
}

/** Sweep of light along the joined backbones: the ligation moment. */
function ligation(ctx: Ctx, x1: number, x2: number, ys: number[], p: number) {
  if (p <= 0 || p >= 1) return;
  const x = lerp(x1, x2, p);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const yy of ys) {
    glowDot(ctx, x, yy, 10, C.green, 1 - Math.abs(p - 0.5));
    glowDot(ctx, x - 20, yy, 6, C.white, 0.6);
  }
  ctx.restore();
}

function kuRing(ctx: Ctx, x: number, y: number, a: number, front: boolean) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(x - 26, y - 60, x + 26, y + 60);
  g.addColorStop(0, "#fdba74");
  g.addColorStop(1, "#9a3412");
  ctx.strokeStyle = g;
  ctx.lineWidth = 14;
  ctx.beginPath();
  if (front) ctx.ellipse(x, y, 24, 64, 0, -Math.PI / 2, Math.PI / 2);
  else ctx.ellipse(x, y, 24, 64, 0, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();
  ctx.restore();
}

function repairScene(ctx: Ctx, f: Frame) {
  const { t, time, tx, m, repair } = f;
  backdrop(ctx, time, repair === "HDR" ? "#0a2a2a" : repair === "MMEJ" ? "#2a1f0a" : "#1d0f2e");
  const { left, right } = ends(m);
  const dx = 40;
  const y = 330;

  if (repair === null) {
    const S = left + right;
    const gap = 150 + Math.sin(time * 1.4) * 8;
    const x0 = W / 2 - 8.5 * dx;
    ladder(ctx, {
      top: S,
      bottom: complement(S),
      x0,
      y,
      dx,
      time,
      breakTop: [9],
      breakBottom: [9],
      shift: (i) => (i < 9 ? -gap / 2 : gap / 2),
    });
    const pulse = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    glowDot(ctx, x0 + 8.5 * dx - gap / 2, y, 16, C.rose, 0.6 * pulse);
    glowDot(ctx, x0 + 8.5 * dx + gap / 2, y, 16, C.rose, 0.6 * pulse);
    ctx.restore();
    const opts: [string, string, number][] = [
      ["NHEJ", C.orange, 330],
      ["MMEJ", C.amber, 640],
      ["HDR", C.teal, 950],
    ];
    opts.forEach(([name, col, ox], k) => {
      const a = easeOut(seg(t, 0.4 + k * 0.25, 1.0 + k * 0.25));
      const glow = 0.5 + 0.5 * Math.sin(time * 2.2 - k * 1.3);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = withAlpha(col, 0.5);
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -time * 30;
      ctx.beginPath();
      ctx.moveTo(W / 2, y + 60);
      ctx.bezierCurveTo(W / 2, y + 160, ox, y + 120, ox, 560);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalCompositeOperation = "lighter";
      glowDot(ctx, ox, 590, 22, col, 0.4 + 0.4 * glow);
      ctx.restore();
      sphere(ctx, ox, 590, 34, col, a);
      label(ctx, name, ox, 590, { color: "#0b1220", size: 17, weight: 800, alpha: a });
    });
    label(ctx, "DSB", W / 2, y - 90, { color: C.rose, size: 22, weight: 800, alpha: 0.9 });
    label(ctx, tx.choose, W / 2, 60, { color: C.ink, size: 21, pill: true, alpha: seg(t, 0.8, 1.4) });
    vignette(ctx);
    return;
  }

  if (repair === "NHEJ") {
    const ins = left[left.length - 1];
    const S = left + ins + right;
    const x0 = W / 2 - 9 * dx;
    const gap = 230 * (1 - easeInOut(seg(t, 3.0, 4.5)));
    const insA = easeOutBack(seg(t, 4.5, 5.1));
    const ligP = seg(t, 5.9, 6.7);
    const joined = t > 6.3;
    const shift = (i: number) =>
      i < 9 ? -gap / 2 - (1 - insA) * dx * 0.5 : i > 9 ? gap / 2 + (1 - insA) * dx * 0.5 : 0;
    const tipL = x0 + 8 * dx + shift(8) + dx * 0.5;
    const tipR = x0 + 10 * dx + shift(10) - dx * 0.5;
    const kuIn = easeOut(seg(t, 0.3, 1.5));
    const fadeOut = 1 - seg(t, 6.6, 7.4);
    const kuY = lerp(-120, y, kuIn);
    const pkA = easeOut(seg(t, 1.5, 2.6)) * fadeOut;
    // DNA-PKcs behind
    for (const [x, d] of [
      [tipL - 70, -1],
      [tipR + 70, 1],
    ] as const) {
      ctx.save();
      ctx.globalAlpha = pkA * 0.75;
      blobPath(ctx, x + d * 20, y - 10, 80, 120, time, 0.05, d + 3);
      const g = ctx.createRadialGradient(x, y - 60, 10, x, y, 140);
      g.addColorStop(0, "rgba(253,224,71,0.55)");
      g.addColorStop(1, "rgba(161,98,7,0.15)");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
    kuRing(ctx, tipL - 18, kuY, kuIn * fadeOut, false);
    kuRing(ctx, tipR + 18, kuY, kuIn * fadeOut, false);
    ladder(ctx, {
      top: S,
      bottom: complement(S),
      x0,
      y,
      dx,
      time,
      shift,
      topAlpha: (i) => (i === 9 ? clamp(insA) : 1),
      bottomAlpha: (i) => (i === 9 ? clamp(insA) : 1),
      breakTop: joined ? [] : [9, 10],
      breakBottom: joined ? [] : [9, 10],
      ring: (i) => (i === 9 && insA > 0.1 ? C.rose : null),
      ringBottom: (i) => (i === 9 && insA > 0.1 ? C.rose : null),
    });
    kuRing(ctx, tipL - 18, kuY, kuIn * fadeOut, true);
    kuRing(ctx, tipR + 18, kuY, kuIn * fadeOut, true);
    const ligA = easeOut(seg(t, 5.0, 5.8)) * fadeOut;
    sphere(ctx, W / 2 - 22, lerp(H + 60, y + 110, ligA), 24, C.green, ligA);
    sphere(ctx, W / 2 + 22, lerp(H + 60, y + 120, ligA), 20, "#22c55e", ligA);
    ligation(ctx, x0 - 20, x0 + 18 * dx + 20, [y - 44, y + 44], ligP);
    callout(ctx, tx.ku, tipL - 18, kuY - 60, 300, 120, C.orange, seg(t, 1.0, 1.6) * fadeOut);
    callout(ctx, tx.pk, tipR + 100, y - 100, 1000, 120, C.amber, seg(t, 2.0, 2.6) * fadeOut);
    callout(ctx, tx.lig, W / 2, y + 110, 860, 620, C.green, seg(t, 5.3, 5.9) * fadeOut);
    label(ctx, "+1", W / 2, y - 86, { color: C.rose, size: 26, weight: 800, alpha: insA });
    label(ctx, "NHEJ · " + tx.plus1, W / 2, 60, {
      color: C.ink,
      size: 21,
      pill: true,
      alpha: seg(t, 6.8, 7.4),
    });
    label(ctx, "NHEJ", W / 2, 60, { color: C.orange, size: 22, pill: true, alpha: window01(t, 0, 6.8) });
    vignette(ctx);
    return;
  }

  if (repair === "MMEJ") {
    const mh = left.slice(4, 7);
    const L1 = left.slice(0, 4);
    const F1 = left.slice(7, 9);
    const F2 = right.slice(0, 2);
    const R1 = right.slice(5, 9);
    const lt = L1 + mh + F1;
    const rt = F2 + mh + R1;
    const x0L = W / 2 - 5 * dx;
    const finalR = x0L + 2 * dx;
    const startR = x0L + 9 * dx + 80;
    const move = easeInOut(seg(t, 3.0, 4.5));
    const x0R = lerp(startR, finalR, move);
    const shiftL = -lerp(160, 0, move);
    const resect = (i: number, k0: number) => clamp((t - 0.4 - Math.abs(i - k0) * 0.12) / 0.5);
    const mhGlow = window01(t, 1.8, 5.2, 0.3);
    const flap = easeIn(seg(t, 4.6, 5.4));
    const ligP = seg(t, 5.6, 6.4);
    ladder(ctx, {
      top: lt,
      bottom: complement(lt),
      x0: x0L + shiftL,
      y,
      dx,
      time,
      bottomAlpha: (i) => (i >= 4 ? 1 - resect(i, 8) : 1),
      bond: (i) => (i >= 4 ? 1 - resect(i, 8) : 1),
      topOffset: (i) => (i >= 7 ? -60 * flap : 0),
      topAlpha: (i) => (i >= 7 ? 1 - flap : 1),
      ring: (i) => (i >= 4 && i < 7 && mhGlow > 0.05 ? C.amber : null),
    });
    ladder(ctx, {
      top: rt,
      bottom: complement(rt),
      x0: x0R,
      y,
      dx,
      time,
      topAlpha: (i) => (i <= 4 ? 1 - resect(i, 0) : 1),
      bond: (i) => (i <= 4 ? 1 - resect(i, 0) : 1),
      bottomOffset: (i) => (i < 2 ? 60 * flap : 0),
      bottomAlpha: (i) => (i < 2 ? 1 - flap : 1),
      ringBottom: (i) => (i >= 2 && i < 5 && mhGlow > 0.05 ? C.amber : null),
    });
    // annealed microhomology bonds
    const ann = seg(t, 4.2, 4.7);
    for (let k = 0; k < 3; k++) {
      const x = x0L + (4 + k) * dx;
      ctx.strokeStyle = withAlpha(C.amber, 0.8 * ann);
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    burst(ctx, x0L + 7.5 * dx, y - 90, t - 5.0, 21, [C.amber, C.orange], 22, 220);
    burst(ctx, x0L + 2.5 * dx, y + 90, t - 5.0, 22, [C.amber, C.orange], 22, 220);
    // sealed junctions: top strand left[6]→right[5], bottom strand left[3]→right[2]
    const seal = seg(t, 5.8, 6.2);
    if (seal > 0) {
      ctx.save();
      ctx.globalAlpha = seal;
      ctx.lineCap = "round";
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = "#93c5fd";
      ctx.beginPath();
      ctx.moveTo(x0L + 6 * dx, y - 34);
      ctx.lineTo(x0L + 7 * dx, y - 34);
      ctx.stroke();
      ctx.strokeStyle = "#c4b5fd";
      ctx.beginPath();
      ctx.moveTo(x0L + 3 * dx, y + 34);
      ctx.lineTo(x0L + 4 * dx, y + 34);
      ctx.stroke();
      ctx.restore();
    }
    ligation(ctx, x0L - 20, x0L + 11 * dx, [y - 44, y + 44], ligP);
    label(ctx, tx.resect, W / 2, 60, { color: C.amber, size: 21, pill: true, alpha: window01(t, 0.3, 1.9) });
    label(ctx, tx.mh, W / 2, 60, { color: C.amber, size: 21, pill: true, alpha: window01(t, 1.9, 4.6) });
    label(ctx, tx.flap, W / 2, 60, { color: C.orange, size: 21, pill: true, alpha: window01(t, 4.6, 6.4) });
    label(ctx, "MMEJ · " + tx.del(F1.length + mh.length + F2.length), W / 2, 60, {
      color: C.ink,
      size: 21,
      pill: true,
      alpha: seg(t, 6.4, 7.0),
    });
    vignette(ctx);
    return;
  }

  // HDR
  const E = "GAC";
  const S = left + E + right;
  const x0 = W / 2 - 10 * dx;
  const gap = 200 * (1 - easeInOut(seg(t, 3.8, 5.0)));
  const shift = (i: number) => (i < 9 ? -gap / 2 : i > 11 ? gap / 2 : 0);
  const resect = (i: number) => {
    if (i >= 5 && i < 9) return clamp((t - 0.4 - (8 - i) * 0.15) / 0.5);
    if (i > 11 && i <= 15) return clamp((t - 0.4 - (i - 12) * 0.15) / 0.5);
    return 0;
  };
  const synth = (i: number) => {
    if (i >= 9 && i <= 11) return easeOut(seg(t, 5.0 + (i - 9) * 0.25, 5.4 + (i - 9) * 0.25));
    return 1;
  };
  const refill = (i: number) => easeOut(seg(t, 5.8 + Math.abs(i - 10) * 0.06, 6.2 + Math.abs(i - 10) * 0.06));
  const donorIn = easeOut(seg(t, 2.8, 4.0)) * (1 - easeIn(seg(t, 6.6, 7.4)));
  // donor duplex underneath, carrying the edit between homology arms
  const D = S.slice(3, 18);
  ladder(ctx, {
    top: D,
    bottom: complement(D),
    x0: x0 + 3 * dx,
    y: lerp(H + 160, y + 190, donorIn),
    dx,
    time,
    backboneTop: "#f9a8d4",
    backboneBottom: "#f472b6",
    topAlpha: () => donorIn * 0.85,
    bottomAlpha: () => donorIn * 0.85,
    ring: (i) => (i >= 6 && i <= 8 ? C.magenta : null),
  });
  ladder(ctx, {
    top: S,
    bottom: complement(S),
    x0,
    y,
    dx,
    time,
    shift,
    topAlpha: (i) => (i >= 9 && i <= 11 ? synth(i) : i > 11 ? Math.max(1 - resect(i), refill(i)) : 1),
    bottomAlpha: (i) =>
      i >= 9 && i <= 11 ? synth(i) * refill(i) : i < 9 ? Math.max(1 - resect(i), refill(i)) : 1,
    bond: (i) => (i >= 9 && i <= 11 ? refill(i) : Math.max(1 - resect(i), refill(i))),
    ring: (i) => (i >= 9 && i <= 11 && synth(i) > 0.2 ? C.green : null),
    ringBottom: (i) => (i >= 9 && i <= 11 && refill(i) > 0.2 ? C.green : null),
    breakTop: t > 6.5 ? [] : [9, 12],
    breakBottom: t > 6.5 ? [] : [9, 12],
  });
  // RAD51 beads on the 3′ overhangs
  const radA = easeOut(seg(t, 1.6, 2.6)) * (1 - seg(t, 4.6, 5.2));
  for (let k = 0; k < 4; k++) {
    const a = radA * easeOutBack(seg(t, 1.6 + k * 0.15, 2.1 + k * 0.15));
    sphere(ctx, x0 + (5 + k) * dx + shift(5), y - 70 + Math.sin(time * 3 + k) * 3, 15, C.teal, clamp(a));
    sphere(ctx, x0 + (12 + k) * dx + shift(12), y + 70 + Math.sin(time * 3 + k) * 3, 15, C.teal, clamp(a));
  }
  ligation(ctx, x0 - 20, x0 + 20 * dx + 20, [y - 44, y + 44], seg(t, 6.3, 7.0));
  callout(ctx, tx.rad51, x0 + 6 * dx + shift(5), y - 82, 300, 130, C.teal, radA);
  callout(ctx, tx.donor, x0 + 4 * dx, y + 190, 240, 640, C.magenta, donorIn * seg(t, 3.4, 3.9));
  label(ctx, tx.resect, W / 2, 60, { color: C.teal, size: 21, pill: true, alpha: window01(t, 0.3, 1.8) });
  label(ctx, tx.synth, W / 2, 60, { color: C.green, size: 21, pill: true, alpha: window01(t, 4.4, 6.6) });
  label(ctx, "HDR · " + tx.precise, W / 2, 60, {
    color: C.ink,
    size: 21,
    pill: true,
    alpha: seg(t, 6.8, 7.4),
  });
  vignette(ctx);
}

/* =========================================================================
 * Step 7 · outcome pool
 * ========================================================================= */

const POOLS: Record<RepairPath, string[]> = {
  NHEJ: "iwiiiwiiwiiwiwiiwi".split(""),
  MMEJ: "dwidwdiwdwdiwdwddw".split(""),
  HDR: "pwipwwpiwpwipwwpiw".split(""),
};
const ALLELE: Record<string, string> = { w: "#94a3b8", i: C.rose, d: C.orange, p: C.green };

function outcomeScene(ctx: Ctx, f: Frame) {
  const { t, time, tx, repair } = f;
  backdrop(ctx, time, "#0c1d33");
  const pool = POOLS[repair ?? "NHEJ"];
  const cols = 6;
  pool.forEach((a, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = 190 + c * 180 + (r % 2) * 20;
    const yy = 180 + r * 170;
    const appear = easeOutBack(seg(t, 0.2 + i * 0.07, 0.8 + i * 0.07));
    if (appear <= 0.01) return;
    const edit = easeOut(seg(t, 2.2 + (c + r) * 0.12, 2.8 + (c + r) * 0.12));
    ctx.save();
    ctx.translate(x, yy);
    ctx.scale(appear, appear);
    blobPath(ctx, 0, 0, 74, 58, time * 0.8, 0.05, i);
    const g = ctx.createRadialGradient(-20, -20, 6, 0, 0, 80);
    g.addColorStop(0, "rgba(96,165,250,0.35)");
    g.addColorStop(1, "rgba(30,58,138,0.25)");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = withAlpha(C.cyan, 0.7);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const col = mix("#475569", ALLELE[a], edit);
    sphere(ctx, 0, 0, 26, col.startsWith("rgb") ? rgbToHex(col) : col);
    ctx.globalCompositeOperation = "lighter";
    if (a !== "w") glowDot(ctx, 0, 0, 12, ALLELE[a], 0.5 * edit * (0.7 + 0.3 * Math.sin(time * 3 + i)));
    ctx.restore();
  });
  label(ctx, tx.pool + (repair ? ` · ${repair}` : ""), W / 2, 56, {
    color: C.ink,
    size: 22,
    pill: true,
    alpha: seg(t, 0.2, 0.8),
  });
  const lg = seg(t, 3.4, 4.0);
  const items: [string, string][] = [
    [tx.wt, ALLELE.w],
    [tx.indel, ALLELE.i],
    ...(repair === "MMEJ" ? ([[tx.del(7).split(" ")[0], ALLELE.d]] as [string, string][]) : []),
    ...(repair === "HDR" ? ([[tx.preciseShort, ALLELE.p]] as [string, string][]) : []),
  ];
  items.forEach(([name, col], k) => {
    const x = W / 2 - ((items.length - 1) * 220) / 2 + k * 220;
    sphere(ctx, x - 60, 664, 11, col, lg);
    label(ctx, name, x - 42, 664, { color: C.ink, size: 17, align: "left", alpha: lg });
  });
  label(ctx, tx.schematic, W - 30, 700, { color: C.soft, size: 13, align: "right", weight: 500, alpha: lg });
  vignette(ctx);
}

function rgbToHex(rgb: string) {
  const m = rgb.match(/\d+/g) ?? ["0", "0", "0"];
  return (
    "#" +
    m
      .slice(0, 3)
      .map((v) => Number(v).toString(16).padStart(2, "0"))
      .join("")
  );
}

/* =========================================================================
 * Step 8 · on to the analysis panel
 * ========================================================================= */

function analysisScene(ctx: Ctx, f: Frame) {
  const { t, time, tx, repair } = f;
  backdrop(ctx, time, "#0b1f2e");
  const cards: [string, string][] = [
    [tx.onTarget, C.cyan],
    [tx.offTarget, C.violet],
    [tx.outcomes, C.amber],
  ];
  cards.forEach(([name, col], k) => {
    const a = easeOut(seg(t, 0.2 + k * 0.3, 0.9 + k * 0.3));
    if (a <= 0.01) return;
    const x = 130 + k * 360;
    const yy = 150 + (1 - a) * 40;
    ctx.save();
    ctx.globalAlpha = a;
    roundRect(ctx, x, yy, 300, 340, 22);
    ctx.fillStyle = "rgba(8,20,38,0.85)";
    ctx.fill();
    ctx.strokeStyle = withAlpha(col, 0.6);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    label(ctx, name, x + 150, yy + 40, { color: col, size: 20, alpha: a });
    const p = easeInOut(seg(t, 1.0 + k * 0.3, 2.4 + k * 0.3));
    ctx.save();
    ctx.globalAlpha = a;
    if (k === 0) {
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(148,163,184,0.25)";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(x + 150, yy + 200, 90, Math.PI * 0.75, Math.PI * 2.25);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(x + 150, yy + 200, 90, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * 0.72 * p));
      ctx.stroke();
    } else if (k === 1) {
      const r = rng(31);
      ctx.strokeStyle = "rgba(148,163,184,0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 30, yy + 280);
      ctx.lineTo(x + 270, yy + 280);
      ctx.stroke();
      for (let j = 0; j < 22; j++) {
        const px = x + 36 + j * 11;
        const h = j === 11 ? 170 : r() < 0.25 ? 20 + r() * 50 : 4 + r() * 10;
        const hh = h * p;
        ctx.fillStyle = j === 11 ? C.cyan : col;
        ctx.fillRect(px - 3, yy + 280 - hh, 6, hh);
      }
    } else {
      const pool = POOLS[repair ?? "NHEJ"];
      const counts: Record<string, number> = {};
      for (const c of pool) counts[c] = (counts[c] ?? 0) + 1;
      let acc = 0;
      for (const key of ["w", "i", "d", "p"]) {
        const n = counts[key] ?? 0;
        if (!n) continue;
        const h = (n / pool.length) * 220 * p;
        ctx.fillStyle = ALLELE[key];
        roundRect(ctx, x + 110, yy + 300 - acc - h, 80, Math.max(0, h - 3), 6);
        ctx.fill();
        acc += h;
      }
    }
    ctx.restore();
  });
  const pulse = 0.75 + 0.25 * Math.sin(time * 3);
  label(ctx, tx.toAnalysis, W / 2, 600, {
    color: C.ink,
    size: 24,
    pill: true,
    alpha: seg(t, 2.6, 3.2) * pulse,
  });
  arrow(ctx, W / 2 - 60, 650, W / 2 + 60, 650, C.cyan, seg(t, 2.8, 3.4) * pulse, 3);
  vignette(ctx);
}
