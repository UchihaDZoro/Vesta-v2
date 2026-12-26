import { ReactNode, useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "motion/react";

/** Guideline base curve: weighted, decelerating into place. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Rises 32px and fades in once when it enters the viewport (guideline B7). */
export function Reveal({ children, delay = 0, className = "", as = "div" }: {
  children: ReactNode; delay?: number; className?: string; as?: "div" | "li" | "p" | "span";
}) {
  const M = motion[as];
  const reduce = useReducedMotion();
  return (
    <M
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

/**
 * Heading whose lines slide up out of a mask, one after another.
 * Lines are passed explicitly so they break where the thought breaks.
 */
export function Lines({ lines, className = "", as = "h2", delay = 0, play, lineClass = "" }: {
  lines: ReactNode[]; className?: string; as?: "h1" | "h2" | "h3"; delay?: number; play?: boolean; lineClass?: string;
}) {
  const H = as;
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const go = play ?? seen;
  const reduce = useReducedMotion();
  return (
    <H ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
          <motion.span
            className={`block ${lineClass}`}
            initial={reduce ? { opacity: 0 } : { y: "105%" }}
            animate={go ? (reduce ? { opacity: 1 } : { y: "0%" }) : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * 0.08 }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </H>
  );
}

/** Small section label. */
export function Label({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <p className={`caption-3 ${dark ? "text-gold-light" : "text-gold-deep"}`}>{children}</p>;
}

/** Counts up to `to` when scrolled into view, with Indian digit grouping. */
export function Counter({ to, duration = 1.6, decimals = 0, className = "" }: {
  to: number; duration?: number; decimals?: number; className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration, ease: EASE, onUpdate: setVal });
    return () => c.stop();
  }, [inView, to, duration, reduce]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {val.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
}

/**
 * Tagline reveal (guideline B11): words start muted and turn to full colour one at a time,
 * in reading order, once the block is on screen.
 */
export function TaglineReveal({ lines, className = "" }: { lines: string[]; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();
  let k = 0;
  return (
    <h2 ref={ref} className={className} aria-label={lines.join(" ")}>
      {lines.map((line, li) => {
        const words = line.split(" ");
        return (
          <span key={li} className="block" aria-hidden>
            {words.map((w, wi) => {
              const i = k++;
              return (
                <span
                  key={wi}
                  className="inline-block transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ opacity: reduce || inView ? 1 : 0.28, transitionDelay: reduce ? "0ms" : `${250 + i * 120}ms` }}
                >
                  {w}
                  {wi < words.length - 1 ? "\u00a0" : ""}
                </span>
              );
            })}
          </span>
        );
      })}
    </h2>
  );
}

/**
 * Liquid edge between two tones. The previous section's colour hangs into this one as a soft
 * bulge, which drains flat as the section rises, and sways a little with scroll speed.
 * Place it as the first child of a `relative` section.
 */
export function LiquidEdge({ color }: { color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 30%"] });
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { stiffness: 90, damping: 18, mass: 0.6 });
  const depth = useTransform<number, number>([scrollYProgress, vel], ([p, v]) =>
    reduce ? 0 : Math.max(0, Math.min(100, (1 - p) * 100 + Math.abs(v) * 0.012)),
  );
  const d = useTransform(depth, (k) => `M0 0 H100 V0 C75 ${k * 1.34} 25 ${k * 1.34} 0 0 Z`);
  return (
    <div ref={ref} className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[10vw] max-h-[160px] min-h-[64px]" aria-hidden>
      <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <motion.path d={d} fill={color} />
      </svg>
    </div>
  );
}

function ScrollWord({ word, i, n, p, dim, accent }: { word: string; i: number; n: number; p: MotionValue<number>; dim: number; accent: string }) {
  const o = useTransform(p, [i / n, (i + 1) / n], [dim, 1]);
  const hot = word.startsWith("*");
  return <motion.span style={{ opacity: o }} className={`inline-block ${hot ? accent : ""}`}>{hot ? word.slice(1) : word}&nbsp;</motion.span>;
}

/** Words light up one by one as the reader scrolls through the block (scrubbed, so it can run backwards). */
export function ScrollWords({ text, className = "", as = "p", dim = 0.16, accent = "text-gold-light" }: { text: string; className?: string; as?: "p" | "h2"; dim?: number; accent?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 50%"] });
  const words = text.split(" ");
  const T = motion[as];
  return (
    <T ref={ref} className={className} aria-label={text.replace(/\*/g, "")}>
      <span aria-hidden>
        {words.map((w, i) => <ScrollWord key={i} word={w} i={i} n={words.length} p={scrollYProgress} dim={dim} accent={accent} />)}
      </span>
    </T>
  );
}

/** Moves its children against the scroll for depth. */
export function Parallax({ children, speed = 0.15, className = "" }: { children: ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : [`${speed * 100}%`, `${-speed * 100}%`]);
  return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
}
