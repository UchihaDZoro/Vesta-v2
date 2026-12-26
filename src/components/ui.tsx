import { ReactNode, useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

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
