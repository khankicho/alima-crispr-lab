"use client";

import { useEffect, useRef } from "react";

/**
 * Live 3D DNA double helix for the landing hero (three.js, loaded lazily).
 * Glassy teal backbones, base-pair rungs coloured by base, an orange edit site
 * where a glowing Cas9 complex pulses and "cuts", drifting particles and mouse parallax.
 */
export function Helix3D({ label }: { label: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};

    import("three").then((THREE) => {
      if (disposed) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      host.appendChild(renderer.domElement);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x041318, 0.045);
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 21);

      scene.add(new THREE.AmbientLight(0x5eead4, 0.35));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(5, 8, 10);
      scene.add(key);
      const rim = new THREE.PointLight(0x22d3ee, 60, 40);
      rim.position.set(-8, -4, 6);
      scene.add(rim);
      const warm = new THREE.PointLight(0xfb923c, 0, 14);
      scene.add(warm);

      // The whole helix lies diagonally, like the hero illustration.
      const root = new THREE.Group();
      root.rotation.z = -0.48;
      root.position.set(2.4, -0.3, 0);
      scene.add(root);
      const helix = new THREE.Group();
      root.add(helix);

      const PAIRS = 64;
      const RISE = 0.34;
      const RADIUS = 1.55;
      const TWIST = (Math.PI * 2) / 10.5;
      const GROOVE = Math.PI * 0.78;
      const length = PAIRS * RISE;
      const EDIT_FROM = 30;
      const EDIT_TO = 36;
      const seq = "ACGTTGCAGGCTAACGTAGCTTGACCGATCGGATCCATGGCAAGCTTGCATGCGTACGATCGAT";
      const BASE: Record<string, number> = { A: 0x60a5fa, T: 0xfb7185, G: 0x4ade80, C: 0xfbbf24 };
      const COMP: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

      const glass = new THREE.MeshPhysicalMaterial({
        color: 0x67e8f9,
        emissive: 0x0e7490,
        emissiveIntensity: 0.6,
        roughness: 0.18,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.92,
      });
      const hot = new THREE.MeshPhysicalMaterial({
        color: 0xfdba74,
        emissive: 0xf97316,
        emissiveIntensity: 0.9,
        roughness: 0.25,
        clearcoat: 1,
      });

      const beadGeo = new THREE.SphereGeometry(0.2, 20, 14);
      const smallGeo = new THREE.SphereGeometry(0.1, 12, 8);
      const beadCount = PAIRS * 2 * 3;
      const beads = new THREE.InstancedMesh(beadGeo, glass, beadCount);
      const hotBeads = new THREE.InstancedMesh(beadGeo, hot, (EDIT_TO - EDIT_FROM) * 2 * 3);
      const dots = new THREE.InstancedMesh(smallGeo, glass, PAIRS * 6);
      const rungGeo = new THREE.CylinderGeometry(0.075, 0.075, 1, 10);
      const rungMat = new THREE.MeshStandardMaterial({
        roughness: 0.35,
        metalness: 0.1,
        emissiveIntensity: 0.45,
      });
      const rungs = new THREE.InstancedMesh(rungGeo, rungMat, PAIRS * 2);
      const m4 = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      const up = new THREE.Vector3(0, 1, 0);
      const color = new THREE.Color();
      const TEAL = new THREE.Color(0x5eead4);

      const pos = (i: number, off: number) => {
        const th = i * TWIST + off;
        return new THREE.Vector3(i * RISE - length / 2, Math.sin(th) * RADIUS, Math.cos(th) * RADIUS);
      };

      let b = 0;
      let hb = 0;
      let d = 0;
      for (let i = 0; i < PAIRS; i++) {
        const edit = i >= EDIT_FROM && i < EDIT_TO;
        for (const off of [0, GROOVE]) {
          for (let k = 0; k < 3; k++) {
            const p = pos(i + k / 3, off);
            const s = k === 0 ? 1 : 0.72;
            m4.compose(p, q.identity(), new THREE.Vector3(s, s, s));
            if (edit) hotBeads.setMatrixAt(hb++, m4);
            else beads.setMatrixAt(b++, m4);
          }
          const p = pos(i, off).multiplyScalar(1.18);
          p.x = pos(i, off).x;
          m4.compose(p, q.identity(), new THREE.Vector3(1, 1, 1));
          dots.setMatrixAt(d++, m4);
        }
        // two half-rungs, one per base
        const a = pos(i, 0);
        const c = pos(i, GROOVE);
        const mid = a.clone().add(c).multiplyScalar(0.5);
        const letter = seq[i % seq.length];
        const halves = [
          [a, letter],
          [c, COMP[letter]],
        ] as const;
        halves.forEach(([from, base], j) => {
          const dir = mid.clone().sub(from);
          const len = dir.length();
          q.setFromUnitVectors(up, dir.clone().normalize());
          m4.compose(from.clone().add(dir.multiplyScalar(0.5)), q, new THREE.Vector3(1, len, 1));
          const idx = i * 2 + j;
          rungs.setMatrixAt(idx, m4);
          color.setHex(edit ? 0xfb923c : BASE[base]).lerp(TEAL, edit ? 0 : 0.35);
          rungs.setColorAt(idx, color);
        });
      }
      beads.count = b;
      dots.count = d;
      helix.add(beads, hotBeads, dots, rungs);

      // Cas9 complex: translucent glowing blob around the edit site.
      const editX = ((EDIT_FROM + EDIT_TO) / 2) * RISE - length / 2;
      const casGeo = new THREE.IcosahedronGeometry(2.3, 5);
      const basePos = casGeo.attributes.position.array.slice() as Float32Array;
      const cas = new THREE.Mesh(
        casGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0x99f6e4,
          emissive: 0x14b8a6,
          emissiveIntensity: 0.25,
          roughness: 0.3,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        }),
      );
      cas.position.set(editX, 0, 0);
      root.add(cas);
      warm.position.set(editX, 0, 2.5);
      root.add(warm);

      // Glow sprites and drifting particles.
      const spriteTex = (() => {
        const c = document.createElement("canvas");
        c.width = c.height = 64;
        const g = c.getContext("2d")!;
        const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        grd.addColorStop(0, "rgba(255,255,255,1)");
        grd.addColorStop(0.25, "rgba(255,255,255,0.45)");
        grd.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = grd;
        g.fillRect(0, 0, 64, 64);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      })();
      const flash = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: spriteTex,
          color: 0xffb37a,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      flash.position.set(editX, 0, 0.5);
      flash.scale.setScalar(6);
      root.add(flash);

      const N = 420;
      const pp = new Float32Array(N * 3);
      const seeds = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        pp[i * 3] = (Math.random() - 0.5) * 30;
        pp[i * 3 + 1] = (Math.random() - 0.5) * 16;
        pp[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
        seeds[i] = Math.random() * 10;
      }
      const pgeo = new THREE.BufferGeometry();
      pgeo.setAttribute("position", new THREE.BufferAttribute(pp, 3));
      const points = new THREE.Points(
        pgeo,
        new THREE.PointsMaterial({
          map: spriteTex,
          color: 0x5eead4,
          size: 0.18,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      scene.add(points);

      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      const onMove = (e: PointerEvent) => {
        mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver((es) => (visible = es.some((e) => e.isIntersecting)));
      io.observe(host);

      const clock = new THREE.Clock();
      let raf = 0;
      const frame = () => {
        const t = reduce ? 2.4 : clock.getElapsedTime();
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;
        helix.rotation.x = t * 0.35;
        root.rotation.y = mouse.x * 0.25;
        root.rotation.x = mouse.y * 0.15;
        root.position.y = -0.3 + Math.sin(t * 0.6) * 0.15;

        // Cas9 breathing: low-frequency noise on the sphere.
        const arr = casGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < arr.length; i += 3) {
          const x = basePos[i];
          const y = basePos[i + 1];
          const z = basePos[i + 2];
          const n =
            1 +
            0.08 * Math.sin(x * 1.7 + t * 1.3) * Math.cos(y * 1.9 - t) +
            0.05 * Math.sin(z * 2.3 + t * 1.7);
          arr[i] = x * n * 1.25;
          arr[i + 1] = y * n;
          arr[i + 2] = z * n;
        }
        casGeo.attributes.position.needsUpdate = true;

        // "Cut" pulse every 4 s.
        const ph = (t % 4) / 4;
        const pulse = ph > 0.82 ? Math.sin(((ph - 0.82) / 0.18) * Math.PI) : 0;
        (flash.material as InstanceType<typeof THREE.SpriteMaterial>).opacity = pulse * 0.95;
        flash.scale.setScalar(4 + pulse * 6);
        warm.intensity = 8 + pulse * 70;
        hot.emissiveIntensity = 0.7 + pulse * 1.6;

        const arrP = pgeo.attributes.position.array as Float32Array;
        for (let i = 0; i < N; i++) {
          arrP[i * 3] += 0.004 + Math.sin(t * 0.3 + seeds[i]) * 0.002;
          arrP[i * 3 + 1] += Math.cos(t * 0.4 + seeds[i]) * 0.002;
          if (arrP[i * 3] > 15) arrP[i * 3] = -15;
        }
        pgeo.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);
      };
      const loop = () => {
        if (visible && !document.hidden) frame();
        raf = requestAnimationFrame(loop);
      };
      if (reduce) frame();
      else raf = requestAnimationFrame(loop);
      host.classList.add("ready");

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        scene.traverse((o) => {
          const mesh = o as InstanceType<typeof THREE.Mesh>;
          mesh.geometry?.dispose?.();
          const mat = mesh.material as InstanceType<typeof THREE.Material> | undefined;
          mat?.dispose?.();
        });
        spriteTex.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={hostRef} className="helix3d" role="img" aria-label={label} />;
}
