import { Scramble } from "./fx";
import { ReactNode, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "motion/react";

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts its content into view once. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "p" | "span";
}) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.1, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

const wordParent: Variants = {
  hidden: {},
  show: (stagger: number) => ({ transition: { staggerChildren: stagger } }),
};
const wordChild: Variants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 1.1, ease: EASE } },
};

/** Headline whose words rise out of a mask one after another. Segments in `italic` render in gold serif italic. */
export function SplitHeading({
  text,
  className = "",
  as = "h2",
  stagger = 0.06,
  immediate = false,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3";
  stagger?: number;
  immediate?: boolean;
}) {
  const H = motion[as];
  // *word* marks gold italic words; "/" forces a line break
  const tokens = text.split(" ");
  return (
    <H
      className={className}
      variants={wordParent}
      custom={stagger}
      initial="hidden"
      {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } })}
      aria-label={text.replace(/[*/]/g, "").replace(/\s+/g, " ").trim()}
    >
      {tokens.map((t, i) => {
        if (t === "/") return <br key={i} />;
        // a word is gold if it sits between an opening * and its closing *
        const before = tokens.slice(0, i).join(" ").split("*").length - 1;
        const gold = before % 2 === 1 || t.startsWith("*");
        const word = t.replace(/\*/g, "");
        return (
          <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <motion.span variants={wordChild} className={`inline-block ${gold ? "accent gold-text pr-[0.08em]" : ""}`}>
              {word}
            </motion.span>
            {i < tokens.length - 1 && tokens[i + 1] !== "/" ? "\u00a0" : ""}
          </span>
        );
      })}
    </H>
  );
}

/** Counts up to `to` when scrolled into view, formatted with Indian digit grouping. */
export function Counter({ to, duration = 2.2, className = "", locale = "en-IN", suffix = "" }: {
  to: number; duration?: number; className?: string; locale?: string; suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, duration, reduce]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {val.toLocaleString(locale)}
      {suffix}
    </span>
  );
}

/** Small section label with a gold rule before it. */
export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${light ? "text-gold-light" : ""}`}>
      <span className={`h-px w-8 ${light ? "bg-gold-light/60" : "bg-gold"}`} />
      <span className={`eyebrow ${light ? "!text-gold-light" : ""}`}>{typeof children === "string" ? <Scramble text={children} /> : children}</span>
    </div>
  );
}

/** Button that leans slightly toward the pointer. */
export function Magnetic({ children, className = "", href, onClick, ariaLabel }: {
  children: ReactNode; className?: string; href?: string; onClick?: () => void; ariaLabel?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });
  const reduce = useReducedMotion();
  return (
    <motion.a
      ref={ref}
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.22);
        y.set((e.clientY - r.top - r.height / 2) * 0.32);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
      className={className}
    >
      {children}
    </motion.a>
  );
}

/** The coral heartbeat line from the logo, drawn and then travelling as a glowing pulse. */
export function PulseLine({ className = "", width = 600, color = "#ef5b45", delay = 0.4 }: {
  className?: string; width?: number; color?: string; delay?: number;
}) {
  const reduce = useReducedMotion();
  const h = 60;
  const mid = width * 0.5;
  const d = `M0 ${h / 2} H${mid - 60} l14 -6 l10 12 l12 -34 l14 52 l12 -38 l10 14 H${width}`;
  return (
    <svg viewBox={`0 0 ${width} ${h}`} className={className} fill="none" aria-hidden>
      <motion.path
        d={d}
        stroke={color}
        strokeOpacity={0.35}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.8, ease: EASE, delay }}
      />
      {!reduce && (
        <motion.path
          d={d}
          stroke={color}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
          initial={{ pathLength: 0.12, pathOffset: -0.15, opacity: 0 }}
          animate={{ pathOffset: [-0.15, 1.05], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.2, delay: delay + 1.6 }}
        />
      )}
    </svg>
  );
}
