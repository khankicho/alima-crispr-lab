/**
 * Drawing kit for the cinematic Canvas 2D scenes: timing helpers, easing, glow,
 * labels and the shared DNA ladder. Everything draws in a fixed 1280×720 logical space.
 */

export const W = 1280;
export const H = 720;

export const FONT = 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
export const MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

export const C = {
  bg0: "#030814",
  bg1: "#0a1a33",
  ink: "#e6f1ff",
  soft: "#9fb3cc",
  cyan: "#5eead4",
  teal: "#14b8a6",
  blue: "#60a5fa",
  violet: "#a78bfa",
  magenta: "#f472b6",
  rose: "#fb7185",
  amber: "#fbbf24",
  orange: "#fb923c",
  green: "#4ade80",
  red: "#f43f5e",
  white: "#ffffff",
};

/** Base colours: A blue, T red, G green, C amber (same mapping as the static diagrams). */
export const BASE: Record<string, string> = {
  A: "#60a5fa",
  T: "#fb7185",
  U: "#fb7185",
  G: "#4ade80",
  C: "#fbbf24",
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of t through the window [a, b], clamped to 0..1. */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
export const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
/** Rises over [a, a+fade] and falls over [b-fade, b]. */
export const window01 = (t: number, a: number, b: number, fade = 0.4) =>
  Math.min(seg(t, a, a + fade), 1 - seg(t, b - fade, b));

/** Small deterministic PRNG so every frame and every visitor gets the same layout. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function withAlpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a)})`;
}

export function mix(hexA: string, hexB: string, t: number) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ch = (sh: number) => Math.round(lerp((a >> sh) & 255, (b >> sh) & 255, t));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

export type Ctx = CanvasRenderingContext2D;

/* ---------------- background ---------------- */

interface Mote {
  x: number;
  y: number;
  r: number;
  z: number;
  hue: string;
  ph: number;
}

const MOTES: Mote[] = (() => {
  const r = rng(7);
  const hues = [C.cyan, C.blue, C.violet, C.magenta];
  return Array.from({ length: 70 }, () => ({
    x: r() * W,
    y: r() * H,
    r: 0.6 + r() * 2.6,
    z: 0.2 + r() * 0.8,
    hue: hues[Math.floor(r() * hues.length)],
    ph: r() * Math.PI * 2,
  }));
})();

/** Deep-field backdrop: gradient, vignette and drifting bokeh motes with parallax. */
export function backdrop(ctx: Ctx, time: number, tint = C.bg1, drift = 1) {
  const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.5, W * 0.75);
  g.addColorStop(0, tint);
  g.addColorStop(1, C.bg0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const m of MOTES) {
    const x = ((((m.x + time * 9 * m.z * drift) % (W + 40)) + W + 40) % (W + 40)) - 20;
    const y = m.y + Math.sin(time * 0.4 + m.ph) * 10 * m.z;
    const a = 0.1 + 0.18 * m.z * (0.6 + 0.4 * Math.sin(time * 0.9 + m.ph));
    glowDot(ctx, x, y, m.r * (1 + m.z), m.hue, a);
  }
  ctx.restore();
}

export function vignette(ctx: Ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/** Soft additive light spot. Call inside globalCompositeOperation = "lighter" for best results. */
export function glowDot(ctx: Ctx, x: number, y: number, r: number, color: string, a = 1) {
  if (a <= 0.003 || r <= 0) return;
  const R = r * 4;
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, withAlpha(color, a));
  g.addColorStop(0.25, withAlpha(color, a * 0.45));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fill();
}

/** Shiny sphere with a highlight, the basic "molecule" primitive. */
export function sphere(ctx: Ctx, x: number, y: number, r: number, color: string, a = 1, dark = "#020617") {
  if (a <= 0.003 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, mix(color, "#ffffff", 0.6));
  g.addColorStop(0.45, color);
  g.addColorStop(1, mix(color, dark, 0.7));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Organic blob outline: a circle perturbed by a few travelling sine waves. */
export function blobPath(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  time: number,
  wobble = 0.04,
  seed = 1,
  n = 72,
) {
  ctx.beginPath();
  for (let k = 0; k <= n; k++) {
    const a = (k / n) * Math.PI * 2;
    const w =
      1 +
      wobble * Math.sin(a * 3 + time * 0.9 + seed) +
      wobble * 0.6 * Math.sin(a * 5 - time * 1.3 + seed * 2) +
      wobble * 0.35 * Math.sin(a * 8 + time * 1.7 + seed * 3);
    const x = cx + Math.cos(a) * rx * w;
    const y = cy + Math.sin(a) * ry * w;
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/* ---------------- text ---------------- */

export interface LabelOpts {
  color?: string;
  size?: number;
  weight?: number;
  align?: CanvasTextAlign;
  alpha?: number;
  pill?: boolean;
  mono?: boolean;
  baseline?: CanvasTextBaseline;
}

/** Text is drawn larger than its nominal size so it stays legible when the canvas is shown small. */
const TEXT_SCALE = 1.3;

export function label(ctx: Ctx, text: string, x: number, y: number, o: LabelOpts = {}) {
  const a = o.alpha ?? 1;
  const size = Math.round((o.size ?? 18) * TEXT_SCALE);
  if (a <= 0.01 || !text) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.font = `${o.weight ?? 600} ${size}px ${o.mono ? MONO : FONT}`;
  ctx.textAlign = o.align ?? "center";
  ctx.textBaseline = o.baseline ?? "middle";
  if (o.pill) {
    const m = ctx.measureText(text);
    const pw = m.width + 22;
    const ph = size + 14;
    const left =
      o.align === "left" || o.align === "start"
        ? x - 11
        : o.align === "right" || o.align === "end"
          ? x - m.width - 11
          : x - pw / 2;
    ctx.fillStyle = "rgba(4,12,26,0.78)";
    ctx.strokeStyle = withAlpha(o.color ?? C.ink, 0.45);
    ctx.lineWidth = 1;
    roundRect(ctx, left, y - ph / 2, pw, ph, ph / 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = o.color ?? C.ink;
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = o.pill ? 0 : 8;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Label with a thin leader line to the thing it names. */
export function callout(
  ctx: Ctx,
  text: string,
  tx: number,
  ty: number,
  lx: number,
  ly: number,
  color: string,
  alpha: number,
  size = 17,
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = withAlpha(color, 0.8);
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(lx, ly);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  label(ctx, text, lx, ly, { color, size, pill: true, alpha });
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function arrow(
  ctx: Ctx,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  alpha = 1,
  width = 2.5,
) {
  if (alpha <= 0.01) return;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - Math.cos(ang) * 8, y2 - Math.sin(ang) * 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(ang - 0.45) * 14, y2 - Math.sin(ang - 0.45) * 14);
  ctx.lineTo(x2 - Math.cos(ang + 0.45) * 14, y2 - Math.sin(ang + 0.45) * 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A bracket under/over a range of bases with a caption. */
export function bracket(
  ctx: Ctx,
  x1: number,
  x2: number,
  y: number,
  dir: 1 | -1,
  color: string,
  text: string,
  alpha: number,
  size = 16,
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x1, y + 8 * dir);
  ctx.lineTo(x2, y + 8 * dir);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
  label(ctx, text, (x1 + x2) / 2, y + 26 * dir, { color, size, alpha });
}

/* ---------------- particles ---------------- */

export interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  r: number;
}

/** Deterministic burst: positions are a pure function of elapsed time, so scrubbing works. */
export function burst(
  ctx: Ctx,
  x: number,
  y: number,
  elapsed: number,
  seed: number,
  colors: string[],
  count = 36,
  speed = 320,
  life = 1.1,
) {
  if (elapsed < 0 || elapsed > life) return;
  const r = rng(seed);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const ang = r() * Math.PI * 2;
    const sp = speed * (0.3 + r() * 0.7);
    const drag = 1 - Math.exp(-elapsed * 3);
    const d = (sp / 3) * drag;
    const px = x + Math.cos(ang) * d;
    const py = y + Math.sin(ang) * d + 40 * elapsed * elapsed;
    const a = 1 - elapsed / life;
    glowDot(ctx, px, py, 1.6 + r() * 2.2, colors[i % colors.length], a);
  }
  ctx.restore();
}

export function shockwave(
  ctx: Ctx,
  x: number,
  y: number,
  elapsed: number,
  color: string,
  maxR = 220,
  life = 0.9,
) {
  if (elapsed < 0 || elapsed > life) return;
  const p = elapsed / life;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = withAlpha(color, (1 - p) * 0.9);
  ctx.lineWidth = 10 * (1 - p) + 1;
  ctx.beginPath();
  ctx.arc(x, y, easeOut(p) * maxR, 0, Math.PI * 2);
  ctx.stroke();
  const g = ctx.createRadialGradient(x, y, 0, x, y, 140);
  g.addColorStop(0, withAlpha("#ffffff", (1 - p) * 0.9));
  g.addColorStop(0.3, withAlpha(color, (1 - p) * 0.5));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - 140, y - 140, 280, 280);
  ctx.restore();
}

/* ---------------- DNA ladder ---------------- */

export interface LadderSpec {
  /** Top strand 5'→3' left to right (non-target strand). */
  top: string;
  /** Bottom strand, complementary, 3'→5' left to right (target strand). */
  bottom: string;
  x0: number;
  y: number;
  dx: number;
  /** Half distance between the two backbones. */
  half?: number;
  time: number;
  /** Vertical displacement of each top base (negative lifts it). */
  topOffset?: (i: number) => number;
  bottomOffset?: (i: number) => number;
  /** 0..1 opacity of each top/bottom base. */
  topAlpha?: (i: number) => number;
  bottomAlpha?: (i: number) => number;
  /** 0..1 strength of the hydrogen bonds at i. */
  bond?: (i: number) => number;
  /** Outline highlight colour per base index (top strand). */
  ring?: (i: number) => string | null;
  ringBottom?: (i: number) => string | null;
  /** Backbone breaks: the backbone is not drawn between i-1 and i. */
  breakTop?: number[];
  breakBottom?: number[];
  /** Horizontal shift of each index (used to pull broken ends apart). */
  shift?: (i: number) => number;
  breathe?: number;
  backboneTop?: string;
  backboneBottom?: string;
  letters?: boolean;
  /** Largest base block size in px. */
  maxS?: number;
}

/** Flat, readable DNA ladder with glowing backbones, base blocks and H-bonds. */
export function ladder(ctx: Ctx, L: LadderSpec) {
  const n = L.top.length;
  const half = L.half ?? 34;
  const s = Math.min(L.maxS ?? 24, L.dx * 0.82);
  const br = L.breathe ?? 1;
  const xs = (i: number) => L.x0 + i * L.dx + (L.shift?.(i) ?? 0);
  const wav = (i: number, ph: number) => Math.sin(L.time * 1.6 + i * 0.55 + ph) * 2.2 * br;
  const yt = (i: number) => L.y - half + wav(i, 0) + (L.topOffset?.(i) ?? 0);
  const yb = (i: number) => L.y + half + wav(i, 0.4) + (L.bottomOffset?.(i) ?? 0);
  const ta = (i: number) => (L.topAlpha ? L.topAlpha(i) : 1);
  const ba = (i: number) => (L.bottomAlpha ? L.bottomAlpha(i) : 1);

  // hydrogen bonds
  for (let i = 0; i < n; i++) {
    const b = L.bond ? L.bond(i) : 1;
    const a = b * Math.min(ta(i), ba(i));
    if (a <= 0.02) continue;
    const x = xs(i);
    const y1 = yt(i) + s + 4;
    const y2 = yb(i) - s - 4;
    if (y2 - y1 < 2 || y2 - y1 > 60) continue;
    const gc = L.top[i] === "G" || L.top[i] === "C";
    const offs = gc ? [-4, 0, 4] : [-2.5, 2.5];
    ctx.strokeStyle = withAlpha("#cfe3ff", 0.55 * a);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    for (const o of offs) {
      ctx.beginPath();
      ctx.moveTo(x + o, y1);
      ctx.lineTo(x + o, y2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  const backbone = (
    yf: (i: number) => number,
    af: (i: number) => number,
    breaks: number[] | undefined,
    color: string,
  ) => {
    ctx.save();
    ctx.lineCap = "round";
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass === 0 ? withAlpha(color, 0.25) : color;
      ctx.lineWidth = pass === 0 ? 12 : 4.5;
      for (let i = 0; i < n - 1; i++) {
        if (breaks?.includes(i + 1)) continue;
        const a = Math.min(af(i), af(i + 1));
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.moveTo(xs(i), yf(i));
        ctx.lineTo(xs(i + 1), yf(i + 1));
        ctx.stroke();
      }
    }
    ctx.restore();
  };
  backbone((i) => yt(i), ta, L.breakTop, L.backboneTop ?? "#93c5fd");
  backbone((i) => yb(i), ba, L.breakBottom, L.backboneBottom ?? "#c4b5fd");

  const block = (i: number, letter: string, y: number, a: number, ring: string | null, down: boolean) => {
    if (a <= 0.02) return;
    const x = xs(i);
    const col = BASE[letter] ?? "#64748b";
    ctx.save();
    ctx.globalAlpha *= a;
    // stem from the backbone
    ctx.strokeStyle = withAlpha(col, 0.9);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + (down ? 4 : -4));
    ctx.stroke();
    const by = down ? y + 4 : y - 4 - s;
    const g = ctx.createLinearGradient(x, by, x, by + s);
    g.addColorStop(0, mix(col, "#ffffff", 0.35));
    g.addColorStop(1, mix(col, "#0b1220", 0.35));
    ctx.fillStyle = g;
    roundRect(ctx, x - s / 2, by, s, s, 5);
    ctx.fill();
    if (ring) {
      ctx.shadowColor = ring;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = ring;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    if (L.letters !== false && letter !== "·") {
      ctx.fillStyle = "#06121f";
      ctx.font = `800 ${Math.round(s * 0.62)}px ${MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(letter, x, by + s / 2 + 1);
    }
    ctx.restore();
    // phosphate bead
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    glowDot(ctx, x, y, 2.4, "#e0f2fe", 0.55 * a);
    ctx.restore();
  };
  for (let i = 0; i < n; i++) {
    block(i, L.top[i], yt(i), ta(i), L.ring?.(i) ?? null, true);
    block(i, L.bottom[i] ?? "·", yb(i), ba(i), L.ringBottom?.(i) ?? null, false);
  }
  return { xs, yt, yb, s };
}

/** Single RNA/DNA strand drawn as beads with letters (used for the guide RNA and donor). */
export function strand(
  ctx: Ctx,
  seq: string,
  xs: (i: number) => number,
  ys: (i: number) => number,
  opts: {
    alpha?: (i: number) => number;
    color: string;
    down: boolean;
    rna?: boolean;
    ring?: (i: number) => string | null;
    s?: number;
  },
) {
  const n = seq.length;
  const s = opts.s ?? 22;
  ctx.save();
  ctx.lineCap = "round";
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? withAlpha(opts.color, 0.28) : opts.color;
    ctx.lineWidth = pass === 0 ? 12 : 4.5;
    for (let i = 0; i < n - 1; i++) {
      const a = Math.min(opts.alpha?.(i) ?? 1, opts.alpha?.(i + 1) ?? 1);
      if (a <= 0.02) continue;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(xs(i), ys(i));
      ctx.lineTo(xs(i + 1), ys(i + 1));
      ctx.stroke();
    }
  }
  ctx.restore();
  for (let i = 0; i < n; i++) {
    const a = opts.alpha?.(i) ?? 1;
    if (a <= 0.02) continue;
    let letter = seq[i];
    if (opts.rna && letter === "T") letter = "U";
    const col = BASE[letter] ?? "#64748b";
    const x = xs(i);
    const y = ys(i);
    const by = opts.down ? y + 4 : y - 4 - s;
    ctx.save();
    ctx.globalAlpha *= a;
    const g = ctx.createLinearGradient(x, by, x, by + s);
    g.addColorStop(0, mix(col, "#ffffff", 0.35));
    g.addColorStop(1, mix(col, "#0b1220", 0.35));
    ctx.fillStyle = g;
    roundRect(ctx, x - s / 2, by, s, s, opts.rna ? s / 2 : 5);
    ctx.fill();
    const ring = opts.ring?.(i);
    if (ring) {
      ctx.shadowColor = ring;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = ring;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.fillStyle = "#06121f";
    ctx.font = `800 ${Math.round(s * 0.62)}px ${MONO}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, x, by + s / 2 + 1);
    ctx.restore();
  }
}

/* ---------------- 3D helix ---------------- */

export interface HelixSpec {
  x0: number;
  x1: number;
  y: number;
  amp: number;
  /** Rotation angle about the long axis, radians. */
  phase: number;
  /** Base pairs drawn along the length. */
  pairs: number;
  /** Helical twist per base pair, radians (B-DNA ≈ 2π/10.5). Lower values untwist. */
  twist: number;
  seq?: string;
  alpha?: number;
  /** Width scale of backbones. */
  thick?: number;
}

/** Pseudo-3D B-DNA: two backbones with depth shading and coloured base-pair rungs, back to front. */
export function helix(ctx: Ctx, h: HelixSpec) {
  const a0 = h.alpha ?? 1;
  if (a0 <= 0.01) return;
  const n = h.pairs;
  const dx = (h.x1 - h.x0) / (n - 1);
  const thick = h.thick ?? 1;
  const groove = Math.PI * 0.78; // strands are offset by less than 180°: major and minor grooves
  const pt = (i: number, off: number) => {
    const th = h.phase + i * h.twist + off;
    return { x: h.x0 + i * dx, y: h.y + Math.sin(th) * h.amp, z: Math.cos(th) };
  };
  type Item = { z: number; draw: () => void };
  const items: Item[] = [];
  const seq = h.seq ?? "";
  for (let i = 0; i < n; i++) {
    const p = pt(i, 0);
    const q = pt(i, groove);
    const b = seq[i % Math.max(1, seq.length)] ?? "ACGT"[i % 4];
    const comp = ({ A: "T", T: "A", G: "C", C: "G" } as Record<string, string>)[b] ?? "A";
    const zMid = (p.z + q.z) / 2;
    items.push({
      z: zMid - 0.01,
      draw: () => {
        const mx = (p.x + q.x) / 2;
        const my = (p.y + q.y) / 2;
        const shade = 0.45 + 0.55 * ((zMid + 1) / 2);
        ctx.globalAlpha = a0 * shade;
        ctx.lineCap = "round";
        ctx.lineWidth = 6 * thick;
        ctx.strokeStyle = BASE[b];
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.strokeStyle = BASE[comp];
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      },
    });
  }
  const sub = 6;
  for (const [off, color] of [
    [0, "#93c5fd"],
    [groove, "#c4b5fd"],
  ] as const) {
    for (let k = 0; k < (n - 1) * sub; k++) {
      const i0 = k / sub;
      const i1 = (k + 1) / sub;
      const p0 = pt(i0, off);
      const p1 = pt(i1, off);
      const z = (p0.z + p1.z) / 2;
      items.push({
        z,
        draw: () => {
          const shade = 0.35 + 0.65 * ((z + 1) / 2);
          ctx.globalAlpha = a0 * shade;
          ctx.lineCap = "round";
          ctx.strokeStyle = mix(color, "#0b1220", 0.55 * (1 - (z + 1) / 2));
          ctx.lineWidth = (7 + 5 * ((z + 1) / 2)) * thick;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
          if (z > 0.55) {
            ctx.strokeStyle = "rgba(255,255,255,0.35)";
            ctx.lineWidth = 2 * thick;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y - 3 * thick);
            ctx.lineTo(p1.x, p1.y - 3 * thick);
            ctx.stroke();
          }
        },
      });
    }
  }
  items.sort((a, b) => a.z - b.z);
  ctx.save();
  for (const it of items) it.draw();
  ctx.restore();
  return { pt, groove, dx };
}
