"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Elements that fade and rise into view as they scroll in. Content stays visible without JavaScript. */
const REVEAL = [
  ".reading > h1",
  ".reading > p",
  ".reading > section",
  ".reading > ol > li",
  ".reading > ul > li",
  ".reading article > h2",
  ".reading article > h3",
  ".reading article > p",
  ".reading article > ul",
  ".reading article > ol",
  ".reading article > table",
  ".reading article > blockquote",
  ".reading article > picture",
  ".chapters > li",
  ".stories > a",
  ".section-top",
  ".hero-copy > *",
  ".analysis-panel > *",
  ".reading [data-reveal]",
].join(",");

/** Cards that get a light spot following the pointer. */
const GLOW = ".chapters a, .stories > a, .reading .panel, .reading details, .explain, .about-card";

/**
 * Site-wide motion layer: scroll reveals with stagger, count-up numbers,
 * pointer-follow glow on cards and a reading-progress bar. Respects reduced motion.
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    root.classList.add("motion");

    // Scroll reveals.
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(REVEAL)).filter((el) => !el.closest(".simulation-player"));
    const vh = window.innerHeight;
    const io = new IntersectionObserver(
      (entries) => {
        let k = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty("--rv-delay", `${Math.min(k++, 8) * 70}ms`);
          el.classList.add("rv-in");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    nodes.forEach((el, i) => {
      if (el.classList.contains("rv-in")) return;
      el.classList.add("rv");
      // Above-the-fold elements animate right away, in order.
      if (el.getBoundingClientRect().top < vh * 0.92) {
        el.style.setProperty("--rv-delay", `${Math.min(i, 10) * 70}ms`);
        requestAnimationFrame(() => el.classList.add("rv-in"));
      } else io.observe(el);
    });

    // Count-up numbers.
    const counters = Array.from(document.querySelectorAll<HTMLElement>(".metrics strong, [data-count]"));
    const timers: number[] = [];
    counters.forEach((el, k) => {
      const target = Number(el.dataset.count ?? el.textContent);
      if (!Number.isFinite(target) || target <= 0 || el.dataset.counted) return;
      el.dataset.counted = "1";
      const t0 = performance.now() + 250 + k * 120;
      const dur = 1300;
      const tick = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - t0) / dur));
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) timers.push(requestAnimationFrame(tick));
      };
      el.textContent = "0";
      timers.push(requestAnimationFrame(tick));
    });

    // Pointer-follow glow.
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.(GLOW) as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });

    // Reading progress.
    const bar = document.querySelector<HTMLElement>(".read-progress");
    const onScroll = () => {
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      io.disconnect();
      timers.forEach(cancelAnimationFrame);
      document.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return <div className="read-progress" aria-hidden="true" />;
}
