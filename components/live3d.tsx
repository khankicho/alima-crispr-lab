"use client";

import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";

export type LiveKind = "cell" | "protein" | "blood" | "repair" | "offtarget";

type T3 = typeof ThreeNS;
type Built = { root: ThreeNS.Object3D; update: (t: number) => void; cam?: [number, number, number] };

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1e9) / 1e9;
  };
}

/** Smooth pseudo-noise on the unit sphere, cheap enough for geometry deformation. */
function wobble(x: number, y: number, z: number, f: number, k: number) {
  return Math.sin(x * f + k) * Math.cos(y * f * 1.3 - k) * Math.sin(z * f * 0.7 + k * 2.1);
}

function blobGeo(THREE: T3, r: number, detail: number, amp: number, f: number, k: number, stretch: [number, number, number] = [1, 1, 1]) {
  const geo = new THREE.SphereGeometry(r, 24 * detail, 16 * detail);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    const m = 1 + amp * (wobble(n.x, n.y, n.z, f, k) + 0.45 * wobble(n.z, n.x, n.y, f * 2.7, k + 1.7));
    p.setXYZ(i, n.x * r * m * stretch[0], n.y * r * m * stretch[1], n.z * r * m * stretch[2]);
  }
  geo.computeVertexNormals();
  return geo;
}

function rbcGeo(THREE: T3, R: number) {
  const geo = new THREE.SphereGeometry(1, 48, 32);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r2 = Math.min(1, x * x + z * z);
    const h = 0.5 * Math.sqrt(Math.max(0, 1 - r2)) * (0.207 + 2.003 * r2 - 1.123 * r2 * r2) + 0.015;
    p.setXYZ(i, x * R, Math.sign(y || 1) * h * R, z * R);
  }
  geo.computeVertexNormals();
  return geo;
}

function glowTexture(THREE: T3) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.25, "rgba(255,255,255,0.45)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function mat(THREE: T3, color: string, o: Partial<ThreeNS.MeshPhysicalMaterialParameters> = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25, ...o });
}

function glowSprite(THREE: T3, tex: ThreeNS.Texture, color: string, size: number, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size);
  return s;
}

function motes(THREE: T3, tex: ThreeNS.Texture, n: number, color: string, spread: [number, number, number], seed: number) {
  const r = rng(seed);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (r() - 0.5) * spread[0];
    pos[i * 3 + 1] = (r() - 0.5) * spread[1];
    pos[i * 3 + 2] = (r() - 0.5) * spread[2];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, map: tex, color, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
}

/* ---------------- scenes ---------------- */

function buildCell(THREE: T3, tex: ThreeNS.Texture): Built {
  const root = new THREE.Group();
  const membrane = new THREE.Mesh(blobGeo(THREE, 5.2, 3, 0.05, 2.2, 0.4), mat(THREE, "#2dd4bf", { transparent: true, opacity: 0.28, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide }));
  root.add(membrane);
  const nucleus = new THREE.Mesh(blobGeo(THREE, 2.1, 3, 0.07, 2.5, 1.2), mat(THREE, "#7c3aed", { emissive: "#3b0f7a", emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }));
  root.add(nucleus);
  const nucleolus = new THREE.Mesh(blobGeo(THREE, 0.75, 2, 0.12, 3, 2), mat(THREE, "#f472b6", { emissive: "#9d174d", emissiveIntensity: 0.8 }));
  nucleolus.position.set(0.6, -0.3, 0.9);
  root.add(nucleolus);
  const nGlow = glowSprite(THREE, tex, "#c084fc", 7, 0.55);
  root.add(nGlow);
  const r = rng(11);
  const mito: ThreeNS.Mesh[] = [];
  const mGeo = new THREE.CapsuleGeometry(0.28, 0.9, 8, 16);
  const mMat = mat(THREE, "#fb923c", { emissive: "#7c2d12", emissiveIntensity: 0.5 });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(mGeo, mMat);
    const a = r() * Math.PI * 2, b = (r() - 0.5) * 1.6, d = 3.2 + r() * 1.2;
    m.position.set(Math.cos(a) * d * Math.cos(b), Math.sin(b) * d, Math.sin(a) * d * Math.cos(b));
    m.rotation.set(r() * 3, r() * 3, r() * 3);
    mito.push(m);
    root.add(m);
  }
  // endoplasmic reticulum: wavy membrane folds hugging one side of the nucleus
  const er = new THREE.Group();
  const erMat = mat(THREE, "#60a5fa", { emissive: "#1e3a8a", emissiveIntensity: 0.6 });
  for (let k = 0; k < 4; k++) {
    const rad = 2.5 + k * 0.32;
    const pts = Array.from({ length: 50 }, (_, i) => {
      const a = -0.9 + (i / 49) * 1.9;
      return new THREE.Vector3(Math.cos(a) * rad, Math.sin(i * 0.9) * 0.18 + (k - 1.5) * 0.2, Math.sin(a) * rad);
    });
    er.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.07, 8), erMat));
  }
  er.rotation.set(0.3, 0.6, 0.2);
  root.add(er);
  const rnps: ThreeNS.Sprite[] = [];
  for (let i = 0; i < 14; i++) {
    const s = glowSprite(THREE, tex, i % 2 ? "#5eead4" : "#fde68a", 0.5, 0.95);
    rnps.push(s);
    root.add(s);
  }
  root.add(motes(THREE, tex, 160, "#99f6e4", [26, 16, 12], 4));
  return {
    root,
    cam: [0, 0, 19.5],
    update(t) {
      root.rotation.y = t * 0.12;
      root.rotation.x = Math.sin(t * 0.2) * 0.15;
      nucleus.scale.setScalar(1 + Math.sin(t * 1.3) * 0.02);
      nGlow.material.opacity = 0.45 + Math.sin(t * 1.3) * 0.12;
      mito.forEach((m, i) => (m.rotation.z += 0.004 + i * 0.0004));
      rnps.forEach((s, i) => {
        const ph = (t * 0.18 + i / rnps.length) % 1;
        const a = i * 2.39;
        const d = 5 - ph * 2.7;
        s.position.set(Math.cos(a) * d, Math.sin(a * 1.7) * d * 0.5, Math.sin(a) * d);
        s.material.opacity = Math.sin(ph * Math.PI) * 0.95;
      });
    },
  };
}

function buildProtein(THREE: T3, tex: ThreeNS.Texture): Built {
  const root = new THREE.Group();
  const r = rng(202);
  const cols = ["#6f63ff", "#9d7bff", "#5aa8ff", "#c06bff"].map((c) => mat(THREE, c, { metalness: 0.1, clearcoat: 1, emissive: c, emissiveIntensity: 0.12 }));
  const lobes = [new THREE.Group(), new THREE.Group()];
  ([[-1.6, 1.0, 2.5, 22], [1.7, -0.8, 2.2, 18]] as const).forEach(([cx, cy, R, n], li) => {
    for (let k = 0; k < n; k++) {
      const pts: ThreeNS.Vector3[] = [];
      let p = new THREE.Vector3((r() - 0.5) * R, (r() - 0.5) * R, (r() - 0.5) * R);
      for (let j = 0; j < 7; j++) {
        p = p.clone().add(new THREE.Vector3((r() - 0.5) * 1.6, (r() - 0.5) * 1.6, (r() - 0.5) * 1.6));
        if (p.length() > R) p.setLength(R * 0.9);
        pts.push(p);
      }
      lobes[li].add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.2, 8), cols[k % 4]));
    }
    lobes[li].position.set(cx, cy, 0);
    root.add(lobes[li]);
  });
  const rnaPts = Array.from({ length: 40 }, (_, i) => new THREE.Vector3(-4.5 + i * 0.24, 2.6 - i * 0.1 + Math.sin(i * 0.6) * 0.6, 2 + Math.cos(i * 0.45)));
  const rnaMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff8a3d").multiplyScalar(1.6) });
  root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rnaPts), 200, 0.12, 8), rnaMat));
  // DNA through the groove
  const dna = new THREE.Group();
  const curve = (ph: number) => new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => { const t = i / 89; const a = t * 3.2 * Math.PI * 2 + ph; return new THREE.Vector3(t * 22 - 11, Math.cos(a) * 0.8, Math.sin(a) * 0.8); }));
  dna.add(new THREE.Mesh(new THREE.TubeGeometry(curve(0), 300, 0.11, 8), mat(THREE, "#7ff3e4", { emissive: "#0f766e", emissiveIntensity: 0.5 })));
  dna.add(new THREE.Mesh(new THREE.TubeGeometry(curve(2.45), 300, 0.11, 8), mat(THREE, "#8fb8ff", { emissive: "#1e3a8a", emissiveIntensity: 0.5 })));
  dna.rotation.set(0.3, 0.2, -0.3);
  dna.position.z = 1.2;
  root.add(dna);
  const flash = glowSprite(THREE, tex, "#fb923c", 3, 0);
  flash.position.set(0, 0.1, 1.4);
  root.add(flash);
  root.add(motes(THREE, tex, 140, "#c4b5fd", [26, 16, 12], 9));
  return {
    root,
    update(t) {
      root.rotation.y = Math.sin(t * 0.25) * 0.5;
      root.rotation.x = Math.sin(t * 0.17) * 0.12;
      const close = 0.5 + 0.5 * Math.sin(t * 0.8);
      lobes[0].position.x = -1.6 - close * 0.35;
      lobes[1].position.x = 1.7 + close * 0.35;
      dna.position.x = Math.sin(t * 0.4) * 0.6;
      const ph = (t % 4) / 4;
      flash.material.opacity = ph > 0.8 ? Math.sin(((ph - 0.8) / 0.2) * Math.PI) * 0.9 : 0;
    },
  };
}

function buildBlood(THREE: T3, tex: ThreeNS.Texture): Built {
  const root = new THREE.Group();
  const geo = rbcGeo(THREE, 1.2);
  const m = mat(THREE, "#c8102e", { roughness: 0.38, sheen: 1, sheenColor: new THREE.Color("#ff8a9a"), clearcoat: 0.5, emissive: "#2a0006", emissiveIntensity: 1 });
  const r = rng(33);
  const cells = Array.from({ length: 28 }, () => {
    const c = new THREE.Mesh(geo, m);
    const s = 0.8 + r() * 0.6;
    c.scale.setScalar(s);
    root.add(c);
    return { c, x: (r() - 0.5) * 30, y: (r() - 0.5) * 12, z: -2 - r() * 14, v: 0.6 + r() * 0.9, rx: r() * 3, ry: r() * 3, w: (r() - 0.5) * 0.8 };
  });
  const lnpMat = mat(THREE, "#bfe8ff", { transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false });
  const lnps = Array.from({ length: 7 }, (_, i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), lnpMat));
    g.add(glowSprite(THREE, tex, i % 2 ? "#5eead4" : "#fb923c", 1.0, 0.9));
    root.add(g);
    return { g, x: (r() - 0.5) * 30, y: (r() - 0.5) * 10, z: -1 - r() * 8, v: 1.2 + r() };
  });
  root.add(motes(THREE, tex, 120, "#ff9ab0", [30, 16, 14], 3));
  return {
    root,
    update(t) {
      cells.forEach((o, i) => {
        const x = ((o.x + t * o.v + 15) % 30 + 30) % 30 - 15;
        o.c.position.set(x, o.y + Math.sin(t * 0.7 + i) * 0.4, o.z);
        o.c.rotation.set(o.rx + t * o.w, o.ry + t * 0.3 * o.w, 0.4);
      });
      lnps.forEach((o, i) => {
        const x = ((o.x + t * o.v + 15) % 30 + 30) % 30 - 15;
        o.g.position.set(x, o.y + Math.sin(t + i) * 0.5, o.z);
      });
    },
    cam: [0, 0, 16],
  };
}

function buildRepair(THREE: T3, tex: ThreeNS.Texture): Built {
  const root = new THREE.Group();
  const half = (sign: number) => {
    const g = new THREE.Group();
    const curve = (ph: number) => new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => { const t = i / 59; const a = t * 1.6 * Math.PI * 2 + ph; return new THREE.Vector3(sign * (0.4 + t * 10), Math.cos(a) * 1.05, Math.sin(a) * 1.05); }));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve(0), 200, 0.15, 10), mat(THREE, "#7ff3e4", { emissive: "#0f766e", emissiveIntensity: 0.5 })));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve(2.45), 200, 0.15, 10), mat(THREE, "#8fb8ff", { emissive: "#1e3a8a", emissiveIntensity: 0.5 })));
    const cols = ["#4c8dff", "#ff5c8a", "#3ddc84", "#ffb547"];
    for (let i = 0; i < 24; i++) {
      const t = (i + 0.5) / 24, a = t * 1.6 * Math.PI * 2;
      const p1 = new THREE.Vector3(sign * (0.4 + t * 10), Math.cos(a) * 1.05, Math.sin(a) * 1.05);
      const p2 = new THREE.Vector3(p1.x, Math.cos(a + 2.45) * 1.05, Math.sin(a + 2.45) * 1.05);
      const d = p2.clone().sub(p1);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, d.length(), 8), mat(THREE, cols[i % 4], { emissive: cols[i % 4], emissiveIntensity: 0.35 }));
      cyl.position.copy(p1.clone().add(p2).multiplyScalar(0.5));
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      g.add(cyl);
    }
    root.add(g);
    return g;
  };
  const L = half(-1), R = half(1);
  const kuMat = mat(THREE, "#ffcf6a", { metalness: 0.4, emissive: "#5a3200", emissiveIntensity: 0.6 });
  const ku = [new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.38, 20, 48), kuMat), new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.38, 20, 48), kuMat)];
  ku.forEach((k) => { k.rotation.y = Math.PI / 2; root.add(k); });
  const spark = glowSprite(THREE, tex, "#ffb15c", 4, 0.9);
  root.add(spark);
  const sparks = motes(THREE, tex, 90, "#ffcf8a", [3, 3, 3], 7);
  root.add(sparks);
  root.add(motes(THREE, tex, 140, "#ffd9a0", [28, 16, 12], 8));
  root.rotation.z = 0.12;
  return {
    root,
    update(t) {
      const cyc = (t % 8) / 8; // 0..1: break, Ku load, rejoin
      const open = cyc < 0.15 ? cyc / 0.15 : cyc < 0.7 ? 1 : cyc < 0.9 ? 1 - (cyc - 0.7) / 0.2 : 0;
      L.position.x = -open * 1.4;
      R.position.x = open * 1.4;
      const kuIn = cyc < 0.15 ? 0 : cyc < 0.35 ? (cyc - 0.15) / 0.2 : cyc < 0.9 ? 1 : 1 - (cyc - 0.9) / 0.1;
      ku[0].position.set(-1.6 * open, 5 * (1 - kuIn), 0);
      ku[1].position.set(1.6 * open, -5 * (1 - kuIn), 0);
      ku.forEach((k) => ((k.material as ThreeNS.MeshPhysicalMaterial).opacity = 1));
      ku[0].scale.setScalar(Math.max(0.001, kuIn));
      ku[1].scale.setScalar(Math.max(0.001, kuIn));
      const flash = cyc < 0.15 ? 1 - cyc / 0.15 : cyc > 0.85 && cyc < 0.95 ? Math.sin(((cyc - 0.85) / 0.1) * Math.PI) * 0.7 : 0.15;
      spark.material.opacity = flash;
      spark.material.color.set(cyc > 0.8 ? "#5eead4" : "#ffb15c");
      sparks.scale.setScalar(0.5 + open * 1.2);
      sparks.rotation.y = t * 0.6;
      (sparks.material as ThreeNS.PointsMaterial).opacity = 0.2 + open * 0.6;
      root.rotation.y = Math.sin(t * 0.3) * 0.35;
    },
  };
}

function buildOfftarget(THREE: T3, tex: ThreeNS.Texture): Built {
  const root = new THREE.Group();
  const cols = ["#4c8dff", "#ff5c8a", "#3ddc84", "#ffb547"];
  const strandA = mat(THREE, "#7ff3e4", { emissive: "#0f766e", emissiveIntensity: 0.5 });
  const strandB = mat(THREE, "#8fb8ff", { emissive: "#1e3a8a", emissiveIntensity: 0.5 });
  const rungMats = cols.map((c) => mat(THREE, c, { emissive: c, emissiveIntensity: 0.3 }));
  const helix = (len: number, turns: number, radius: number, pairs: number) => {
    const g = new THREE.Group();
    const curve = (ph: number) => new THREE.CatmullRomCurve3(Array.from({ length: 100 }, (_, i) => { const t = i / 99; const a = t * turns * Math.PI * 2 + ph; return new THREE.Vector3(t * len - len / 2, Math.cos(a) * radius, Math.sin(a) * radius); }));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve(0), 260, 0.1, 8), strandA));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve(2.45), 260, 0.1, 8), strandB));
    const rung = new THREE.CylinderGeometry(0.05, 0.05, 1, 6);
    for (let i = 0; i < pairs; i++) {
      const t = (i + 0.5) / pairs, a = t * turns * Math.PI * 2, x = t * len - len / 2;
      const p1 = new THREE.Vector3(x, Math.cos(a) * radius, Math.sin(a) * radius);
      const p2 = new THREE.Vector3(x, Math.cos(a + 2.45) * radius, Math.sin(a + 2.45) * radius);
      const d = p2.clone().sub(p1);
      const m = new THREE.Mesh(rung, rungMats[i % 4]);
      m.scale.y = d.length();
      m.position.copy(p1.clone().add(p2).multiplyScalar(0.5));
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      g.add(m);
    }
    return g;
  };
  // three genomic loci: the on-target one in front, two off-target look-alikes behind
  const rows = [
    { y: 0.4, z: 1, site: 0.15, ok: true },
    { y: -2.8, z: -4, site: -0.35, ok: false },
    { y: 3.4, z: -7, site: 0.45, ok: false },
  ].map((r) => {
    const h = helix(26, 3.4, 0.85, 64);
    h.position.set(0, r.y, r.z);
    h.rotation.x = 0.35;
    root.add(h);
    const glow = glowSprite(THREE, tex, r.ok ? "#3dffa0" : "#ff4d6d", r.ok ? 3.2 : 2.4, 0);
    glow.position.set(r.site * 26, r.y, r.z + 0.6);
    root.add(glow);
    return { ...r, glow };
  });
  // Cas9 scanner: a glowing ring with a lobed body that slides along the front locus
  const scanner = new THREE.Group();
  scanner.add(new THREE.Mesh(blobGeo(THREE, 1.25, 2, 0.12, 2.2, 3, [1, 1.1, 0.9]), mat(THREE, "#a78bfa", { transparent: true, opacity: 0.55, roughness: 0.15, depthWrite: false, emissive: "#4c1d95", emissiveIntensity: 0.6 })));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.05, 10, 80), new THREE.MeshBasicMaterial({ color: new THREE.Color("#5eead4").multiplyScalar(1.5) }));
  ring.rotation.y = Math.PI / 2;
  scanner.add(ring);
  scanner.add(glowSprite(THREE, tex, "#c4b5fd", 4, 0.5));
  scanner.position.set(-12, rows[0].y, rows[0].z);
  root.add(scanner);
  root.add(motes(THREE, tex, 160, "#9cc4ff", [30, 16, 16], 21));
  root.rotation.z = -0.08;
  return {
    root,
    update(t) {
      const cyc = (t % 10) / 10;
      // scan from left to the on-target site, pause and "cut", then restart
      const target = rows[0].site * 26;
      const scanEnd = 0.55;
      const x = cyc < scanEnd ? -12 + (target + 12) * (cyc / scanEnd) : target;
      scanner.position.x = x;
      scanner.position.y = rows[0].y + Math.sin(t * 2) * 0.05;
      ring.scale.setScalar(1 + Math.sin(t * 6) * 0.06);
      // on-target lights up when Cas9 arrives
      const hit = cyc > scanEnd ? Math.min(1, (cyc - scanEnd) / 0.08) * (cyc > 0.92 ? (1 - cyc) / 0.08 : 1) : 0;
      rows[0].glow.material.opacity = hit;
      // off-target sites flicker faintly: they are tested and rejected
      rows[1].glow.material.opacity = 0.25 + 0.25 * Math.max(0, Math.sin(t * 2.3));
      rows[2].glow.material.opacity = 0.2 + 0.2 * Math.max(0, Math.sin(t * 1.7 + 1));
      root.rotation.y = Math.sin(t * 0.2) * 0.18;
    },
  };
}

const BUILDERS: Record<LiveKind, (THREE: T3, tex: ThreeNS.Texture) => Built> = {
  cell: buildCell,
  protein: buildProtein,
  blood: buildBlood,
  repair: buildRepair,
  offtarget: buildOfftarget,
};

const TINT: Record<LiveKind, [number, number]> = {
  cell: [0x5eead4, 0x0a1f24],
  protein: [0xa78bfa, 0x0e0a24],
  blood: [0xff5c7a, 0x1a0508],
  repair: [0xffa94d, 0x1a0d06],
  offtarget: [0x5ab0ff, 0x060d1a],
};

/** Live three.js scene for a gallery slide: lazy-loaded, paused offscreen, static under reduced motion. */
export function Live3D({ kind, label }: { kind: LiveKind; label: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};
    Promise.all([import("three"), import("three/examples/jsm/environments/RoomEnvironment.js")]).then(([THREE, { RoomEnvironment }]) => {
      if (disposed) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      Object.assign(renderer.domElement.style, { width: "100%", height: "100%", display: "block" });
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pm = new THREE.PMREMGenerator(renderer);
      const envRT = pm.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.55;
      scene.fog = new THREE.FogExp2(TINT[kind][1], 0.035);
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      const tex = glowTexture(THREE);
      const built = BUILDERS[kind](THREE, tex);
      camera.position.set(...(built.cam ?? [0, 0, 17]));
      scene.add(built.root);
      const key = new THREE.DirectionalLight(0xffffff, 1.8);
      key.position.set(6, 8, 10);
      scene.add(key);
      const rim = new THREE.DirectionalLight(TINT[kind][0], 2.4);
      rim.position.set(-8, 3, -6);
      scene.add(rim);

      const resize = () => {
        const w = host.clientWidth || 1, h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      let visible = true;
      const io = new IntersectionObserver((es) => (visible = es.some((e) => e.isIntersecting)));
      io.observe(host);
      const clock = new THREE.Clock();
      let raf = 0;
      const base = camera.position.clone();
      const frame = (t: number) => {
        built.update(t);
        camera.position.x += (base.x + mx * 0.8 - camera.position.x) * 0.04;
        camera.position.y += (base.y - my * 0.5 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible || document.hidden) return;
        frame(clock.getElapsedTime());
      };
      if (reduce) frame(2.4);
      else raf = requestAnimationFrame(loop);
      host.classList.add("ready");

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        scene.traverse((o) => {
          const m = o as ThreeNS.Mesh;
          m.geometry?.dispose?.();
          const mt = m.material as ThreeNS.Material | ThreeNS.Material[] | undefined;
          if (Array.isArray(mt)) mt.forEach((x) => x.dispose());
          else mt?.dispose?.();
        });
        tex.dispose();
        envRT.dispose();
        pm.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [kind]);

  return <div ref={hostRef} className="helix3d" role="img" aria-label={label} />;
}
