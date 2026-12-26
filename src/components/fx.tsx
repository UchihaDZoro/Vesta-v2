import { forwardRef, useEffect, useRef } from "react";
import { useInView, useReducedMotion, useScroll } from "motion/react";

type P = { x: number; y: number; hx: number; hy: number; vx: number; vy: number; sx: number; sy: number; c: string; s: number };

/**
 * Text drawn from thousands of particles. They gather from dust when the canvas enters view,
 * scatter away from the pointer, and disintegrate again as the section scrolls out.
 */
export const GOLD_DUST = ["#e2c784", "#f0dba0", "#b8913f", "#fbf8f1"];

export function ParticleText({ text, className = "", font = "600 180px 'Geist Variable', sans-serif", colors = GOLD_DUST, density = 3 }: {
  text: string; className?: string; font?: string; colors?: string[]; density?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: "0px 0px -10% 0px" });
  const inViewRef = useRef(false);
  inViewRef.current = inView;
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let parts: P[] = [];
    let w = 0, h = 0, dpr = 1;
    const mouse = { x: -9999, y: -9999 };
    let gather = 0;
    let stopRef = () => false;

    const build = async () => {
      await document.fonts.ready;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      const off = document.createElement("canvas");
      off.width = w; off.height = h;
      const o = off.getContext("2d")!;
      // fit font size to width
      let size = parseInt(font.match(/(\d+)px/)?.[1] || "160", 10);
      o.font = font.replace(/\d+px/, `${size}px`);
      const fit = Math.min((w * 0.98) / o.measureText(text).width, (h * 0.86) / size);
      size = Math.floor(size * fit);
      o.font = font.replace(/\d+px/, `${size}px`);
      o.fillStyle = "#fff"; o.textAlign = "left"; o.textBaseline = "middle";
      o.fillText(text, Math.max(0, (w - o.measureText(text).width) / 2), h / 2);
      const data = o.getImageData(0, 0, w, h).data;
      const step = Math.max(2, Math.round(density * (w < 500 ? 0.8 : 1)));
      parts = [];
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
        if (data[(y * w + x) * 4 + 3] > 140) {
          const a = Math.random() * Math.PI * 2, r = 200 + Math.random() * 500;
          parts.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, hx: x, hy: y, vx: 0, vy: 0,
            sx: Math.cos(a) * r, sy: Math.sin(a) * r - 120 - Math.random() * 200,
            c: colors[(Math.random() * colors.length) | 0], s: Math.random() * 1.1 + 0.7 });
        }
      }
      if (reduce) parts.forEach((p) => { p.x = p.hx; p.y = p.hy; });
    };

    let last = performance.now();
    const tick = (now: number = performance.now()) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const out = scrollYProgress.get();
      // disintegrate while the block leaves the top of the viewport
      const leave = Math.max(0, Math.min(1, (out - 0.62) / 0.3));
      const target = inViewRef.current ? 1 : 0;
      gather += (target - gather) * (1 - Math.exp(-dt * 1.8));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const g = Math.max(0, gather - leave * 1.1);
        const tx = p.hx + p.sx * (1 - g), ty = p.hy + p.sy * (1 - g);
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400) { const f = (6400 - d2) / 6400; p.vx += (dx / Math.sqrt(d2 + 0.01)) * f * 3; p.vy += (dy / Math.sqrt(d2 + 0.01)) * f * 3; }
        p.vx += (tx - p.x) * 0.06; p.vy += (ty - p.y) * 0.06;
        p.vx *= 0.82; p.vy *= 0.82;
        p.x += p.vx; p.y += p.vy;
        ctx.globalAlpha = Math.max(0.08, g);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      if (stopRef()) { running = false; return; }
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onLeave = () => { mouse.x = mouse.y = -9999; };
    const onResize = () => build();
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    // only animate while the canvas is on (or near) the screen
    let running = false, ready = false, onScreen = false;
    const start = () => { if (running || !ready || !onScreen) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) start(); }, { rootMargin: "120px" });
    io.observe(cv);
    stopRef = () => !onScreen;
    build().then(() => { ready = true; start(); });
    return () => { io.disconnect(); running = false; cancelAnimationFrame(raf); cv.removeEventListener("pointermove", onMove); cv.removeEventListener("pointerleave", onLeave); window.removeEventListener("resize", onResize); };
  }, [text, font, density, reduce, scrollYProgress, colors]);

  return (
    <div ref={box} className={className}>
      <canvas ref={canvas} className="h-full w-full" role="img" aria-label={text} />
    </div>
  );
}

/** Slowly drifting gold dust on a canvas, for dark backgrounds. */

/** Colours for the build agents, all from the logo. */
export const AGENT_COLORS = { ink: "#12283a", teal: "#1f6b68", coral: "#ef5b45", gold: "#b8913f" } as const;

/**
 * A collaborator style cursor with a name tag, used by the build agents.
 * Positioned by its parent through transforms only.
 */
export const AgentCursor = forwardRef<HTMLDivElement, { name: string; color: string; className?: string }>(
  function AgentCursor({ name, color, className = "" }, ref) {
    return (
      <div ref={ref} aria-hidden className={`pointer-events-none absolute left-0 top-0 z-30 will-change-transform ${className}`}>
        <svg width="20" height="22" viewBox="0 0 20 22" className="block drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
          <path d="M2 1.5 L2 18 L6.6 13.9 L9.6 20.4 L12.7 19 L9.8 12.6 L16 12.4 Z" fill={color} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
        <span
          data-tag
          className="caption-5 ml-4 -mt-1 inline-block whitespace-nowrap rounded-md px-2 py-0.5 font-medium text-white"
          style={{ background: color }}
        >
          {name}
        </span>
      </div>
    );
  },
);
