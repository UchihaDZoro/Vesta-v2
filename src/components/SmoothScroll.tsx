import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Inertial smooth scrolling with gentle section snapping.
 * When scrolling comes to rest close to the top of a section (within ~30% of the screen), the page glides
 * the last few pixels so the section sits exactly in frame. Far from a section edge nothing happens,
 * so long sections can still be read freely. Skipped entirely for reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true, anchors: { offset: 0 } });
    const ease = (t: number) => 1 - Math.pow(1 - t, 4);

    let timer = 0;
    let snapping = false;
    let pointerDown = false;
    const points = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("main section[id], footer"));
      return els.map((el) => Math.round(el.getBoundingClientRect().top + lenis.scroll));
    };
    const settle = () => {
      if (snapping || pointerDown) return;
      const y = lenis.scroll;
      const vh = window.innerHeight;
      const max = lenis.limit;
      let best = Infinity, target = y;
      for (const p of points()) {
        const d = Math.abs(p - y);
        if (d < best) { best = d; target = Math.min(p, max); }
      }
      if (best < 2 || best > vh * 0.3) return;
      snapping = true;
      lenis.scrollTo(target, { duration: 0.9, easing: ease, onComplete: () => { snapping = false; } });
      window.setTimeout(() => { snapping = false; }, 1200);
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      if (snapping) return;
      timer = window.setTimeout(() => { if (Math.abs(lenis.velocity) < 0.2) settle(); else onScroll(); }, 160);
    };
    lenis.on("scroll", onScroll);
    const down = () => { pointerDown = true; };
    const up = () => { pointerDown = false; onScroll(); };
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);

    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      lenis.destroy();
    };
  }, []);
  return null;
}
