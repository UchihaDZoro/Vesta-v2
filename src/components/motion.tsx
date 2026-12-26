import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";

/** Spring used to smooth every scroll-linked value, so motion trails the wheel like a weighted object. */
export const SCROLL_SPRING = { stiffness: 110, damping: 26, mass: 0.6 };

/** Smoothed scroll progress for an element passing through the viewport. */
export function useSmoothProgress(ref: React.RefObject<HTMLElement | null>, offset: [string, string] = ["start end", "end start"]) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { scrollYProgress } = useScroll({ target: ref, offset: offset as any });
  return useSpring(scrollYProgress, SCROLL_SPRING);
}

/**
 * Enters by scrubbing with the scroll rather than playing once: the element rises, untilts and
 * settles exactly as far as you have scrolled, and reverses if you scroll back.
 */
export function Scrub({ children, className = "", y = 90, rotate = 0, scale = 1, x = 0, start = "start end", end = "start 55%" }: {
  children: ReactNode; className?: string; y?: number; rotate?: number; scale?: number; x?: number; start?: string; end?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const p = useSmoothProgress(ref, [start, end]);
  const ty = useTransform(p, [0, 1], [reduce ? 0 : y, 0]);
  const tx = useTransform(p, [0, 1], [reduce ? 0 : x, 0]);
  const r = useTransform(p, [0, 1], [reduce ? 0 : rotate, 0]);
  const s = useTransform(p, [0, 1], [reduce ? 1 : scale, 1]);
  const o = useTransform(p, [0, 0.55], [reduce ? 1 : 0, 1]);
  return (
    <motion.div ref={ref} className={className} style={{ y: ty, x: tx, rotate: r, scale: s, opacity: o }}>
      {children}
    </motion.div>
  );
}

/** Parallax drift while in view: positive speed lags the page, negative leads it. */
export function Drift({ children, className = "", speed = 60, rotate = 0 }: { children: ReactNode; className?: string; speed?: number; rotate?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref);
  const y = useTransform(p, [0, 1], [speed, -speed]);
  const r = useTransform(p, [0, 1], [-rotate, rotate]);
  return <motion.div ref={ref} className={className} style={{ y, rotate: r }}>{children}</motion.div>;
}

/** Maps a progress value to 0..1 inside a window, for drawing things in with the scroll. */
export function useWindow(p: MotionValue<number>, a: number, b: number) {
  return useTransform(p, [a, b], [0, 1], { clamp: true });
}
