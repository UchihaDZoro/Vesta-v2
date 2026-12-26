import { ReactNode, useEffect, useRef, useState } from "react";
import {
  AnimatePresence, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring,
  useTransform, useVelocity,
} from "motion/react";
import { EASE } from "./ui";

const SHAPES = {
  up: ["inset(100% 0% 0% 0% round 28px)", "inset(0% 0% 0% 0% round 28px)"],
  down: ["inset(0% 0% 100% 0% round 28px)", "inset(0% 0% 0% 0% round 28px)"],
  left: ["inset(0% 100% 0% 0% round 28px)", "inset(0% 0% 0% 0% round 28px)"],
  circle: ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"],
  diamond: ["polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)", "polygon(50% -60%, 160% 50%, 50% 160%, -60% 50%)"],
  blinds: ["inset(48% 0% 48% 0% round 28px)", "inset(0% 0% 0% 0% round 28px)"],
} as const;

/** Reveals its content through an animated clip-path when scrolled into view. */
export function ClipReveal({ children, shape = "up", delay = 0, duration = 1.4, className = "" }: {
  children: ReactNode; shape?: keyof typeof SHAPES; delay?: number; duration?: number; className?: string;
}) {
  const [from, to] = SHAPES[shape];
  return (
    <motion.div
      className={className}
      initial={{ clipPath: from }}
      whileInView={{ clipPath: to }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Image that is revealed by a clip-path and settles from a slight zoom. */
export function RevealImage({ src, alt, className = "", imgClass = "", shape = "up", delay = 0, width, height }: {
  src: string; alt: string; className?: string; imgClass?: string; shape?: keyof typeof SHAPES; delay?: number; width?: number; height?: number;
}) {
  return (
    <ClipReveal shape={shape} delay={delay} className={`overflow-hidden ${className}`}>
      <motion.img
        src={src} alt={alt} loading="lazy" width={width} height={height}
        initial={{ scale: 1.25 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
        transition={{ duration: 1.8, ease: EASE, delay }}
        className={`h-full w-full object-cover ${imgClass}`}
      />
    </ClipReveal>
  );
}

/** Dark section that rises over the previous one like a sheet, with rounded corners easing to square. */
export function Sheet({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 20%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [56, 0]);
  return (
    <section ref={ref} id={id} className="relative">
      <motion.div style={{ scale, borderTopLeftRadius: radius, borderTopRightRadius: radius }} className={`origin-top overflow-hidden ${className}`}>
        {children}
      </motion.div>
    </section>
  );
}

type P = { x: number; y: number; hx: number; hy: number; vx: number; vy: number; sx: number; sy: number; c: string; s: number };

/**
 * Text drawn from thousands of particles. They gather from dust when the canvas enters view,
 * scatter away from the pointer, and disintegrate again as the section scrolls out.
 */
const GOLD_DUST = ["#e2c784", "#f0dba0", "#b8913f", "#fbf8f1"];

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
export function Dust({ className = "", count = 70 }: { className?: string; count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const cv = ref.current!; const ctx = cv.getContext("2d")!;
    let raf = 0, w = 0, h = 0;
    const dots = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.4, v: Math.random() * 0.00025 + 0.00008, p: Math.random() * 6 }));
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w; cv.height = h; };
    size(); window.addEventListener("resize", size);
    let on = false;
    const io = new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) raf = requestAnimationFrame(t); });
    io.observe(cv);
    const t = (time: number) => {
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.y -= d.v; if (d.y < -0.02) d.y = 1.02;
        const a = 0.25 + 0.35 * Math.sin(time / 900 + d.p);
        ctx.beginPath(); ctx.arc(d.x * w + Math.sin(time / 2000 + d.p) * 8, d.y * h, d.r, 0, 7);
        ctx.fillStyle = `rgba(226,199,132,${a})`; ctx.fill();
      }
      raf = requestAnimationFrame(t);
    };
    return () => { io.disconnect(); on = false; cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [count, reduce]);
  return <canvas ref={ref} aria-hidden className={`pointer-events-none ${className}`} />;
}

/* ------------------------------------------------------------------ */
/* Kinetic typography                                                  */
/* ------------------------------------------------------------------ */

/** Cycles through words; each letter flips over on its own hinge, staggered, like a split-flap board. */
export function FlipText({ words, className = "", interval = 2600, start = true }: {
  words: string[]; className?: string; interval?: number; start?: boolean;
}) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!start || reduce) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => window.clearInterval(id);
  }, [start, reduce, interval, words.length]);
  const word = words[i];
  return (
    <span className={`relative inline-grid [perspective:900px] ${className}`} aria-live="off">
      <span className="sr-only">{words[0]}</span>
      <AnimatePresence initial={false}>
        <motion.span key={word} aria-hidden className="col-start-1 row-start-1 inline-flex whitespace-nowrap [transform-style:preserve-3d]"
          initial="in" animate="show" exit="out">
          {word.split("").map((ch, k) => (
            <motion.span
              key={k}
              className="inline-block origin-[50%_60%] [backface-visibility:hidden]"
              variants={{
                in: { rotateX: -100, y: "0.35em", opacity: 0, filter: "blur(6px)" },
                show: { rotateX: 0, y: "0em", opacity: 1, filter: "blur(0px)", transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.34 + k * 0.04 } },
                out: { rotateX: 100, y: "-0.35em", opacity: 0, filter: "blur(6px)", transition: { duration: 0.32, ease: [0.55, 0, 0.75, 0], delay: k * 0.02 } },
              }}
            >
              {ch === " " ? "\u00a0" : ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>+*#";

/** Decodes text from random glyphs when it scrolls into view. */
export function Scramble({ text, className = "", speed = 28 }: { text: string; className?: string; speed?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const reduce = useReducedMotion();
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!inView || reduce) { setOut(text); return; }
    let frame = 0;
    const total = text.length + 10;
    const id = window.setInterval(() => {
      frame++;
      setOut(text.split("").map((c, k) => (c === " " || k < frame - 10 ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""));
      if (frame >= total) { window.clearInterval(id); setOut(text); }
    }, speed);
    return () => window.clearInterval(id);
  }, [inView, reduce, text, speed]);
  return <span ref={ref} className={className} aria-label={text}><span aria-hidden>{out}</span></span>;
}

/** Endless row that speeds up and leans with scroll velocity, and reverses with scroll direction. */
export function VelocityMarquee({ children, base = 40, className = "" }: { children: ReactNode; base?: number; className?: string }) {
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(vel, [-2000, 0, 2000], [-5, 0, 5], { clamp: false });
  const skew = useTransform(vel, [-2500, 0, 2500], [8, 0, -8]);
  const dir = useRef(1);
  const row = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box);
  useAnimationFrame((_, delta) => {
    if (reduce || !inView || !row.current) return;
    const b = boost.get();
    if (b < 0) dir.current = -1; else if (b > 0) dir.current = 1;
    const half = row.current.scrollWidth / 2;
    let v = x.get() - dir.current * (base / 1000) * delta * (1 + Math.abs(b));
    if (v <= -half) v += half; if (v > 0) v -= half;
    x.set(v);
  });
  return (
    <div ref={box} className={`overflow-hidden ${className}`}>
      <motion.div ref={row} style={{ x, skewX: skew }} className="flex w-max will-change-transform">
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden>{children}</div>
      </motion.div>
    </div>
  );
}
