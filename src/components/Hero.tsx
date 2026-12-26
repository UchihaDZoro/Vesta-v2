import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import GlassesArt from "./GlassesArt";
import { EASE, Magnetic, SplitHeading } from "./ui";

/** Concentric gold rings echoing the ring around the logo. */
function Rings() {
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-[58%] -z-10 -translate-x-1/2 -translate-y-1/2">
      <svg width="1100" height="1100" viewBox="0 0 1100 1100" className="max-w-none opacity-80">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e2c784" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="#b8913f" stopOpacity="0.15" />
            <stop offset="1" stopColor="#e2c784" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <g className="origin-center animate-spin-slow" style={{ transformBox: "fill-box" }}>
          <circle cx="550" cy="550" r="540" fill="none" stroke="url(#ring)" strokeWidth="1" strokeDasharray="2 10" />
        </g>
        <g className="origin-center animate-spin-slower" style={{ transformBox: "fill-box" }}>
          <circle cx="550" cy="550" r="430" fill="none" stroke="url(#ring)" strokeWidth="1.2" />
          <circle cx="550" cy="120" r="4" fill="#b8913f" />
        </g>
        <circle cx="550" cy="550" r="320" fill="none" stroke="#e6dcc8" strokeWidth="1" />
      </svg>
    </div>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const artY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const artScale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 120, damping: 20 });

  return (
    <section
      id="top"
      ref={ref}
      className="grain relative isolate overflow-hidden pt-28 pb-16 md:pt-44 md:pb-28"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      {/* warm light */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(60%_55%_at_50%_60%,#fff7e4_0%,rgba(251,248,241,0)_70%),radial-gradient(40%_40%_at_85%_15%,rgba(52,163,154,0.10),transparent_70%),radial-gradient(35%_35%_at_10%_30%,rgba(226,199,132,0.25),transparent_70%)]" />
      <Rings />

      <motion.div style={{ y: textY, opacity: fade }} className="container-x relative text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
          className="mx-auto inline-flex items-center gap-2.5 rounded-full bg-white/70 py-1.5 pl-1.5 pr-4 text-[13px] font-medium text-ink-soft ring-1 ring-line backdrop-blur"
        >
          <span className="relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-light">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-coral" />
            </span>
            In development
          </span>
          <span className="whitespace-nowrap"><span className="hidden sm:inline">Supported by </span>MeitY Genesis EIR 3.0</span>
        </motion.div>

        <p className="eyebrow mt-7 md:mt-8">AI smart glasses for women's safety</p>
        <SplitHeading
          as="h1"
          immediate
          stagger={0.08}
          text="Safety you can *wear.*"
          className="display mx-auto mt-5 max-w-5xl text-[clamp(56px,10vw,148px)] text-ink"
        />
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.7 }}
          className="mx-auto mt-7 max-w-xl text-[17px] leading-relaxed text-ink-soft md:text-[19px]"
        >
          VESTA looks like an everyday pair of glasses. One press, or a sudden fall, alerts the people you trust with your
          live location and starts recording evidence. No phone in hand needed.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.85 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Magnetic href="#contact" className="btn btn-primary">
            Talk to the founders <ArrowUpRight size={17} />
          </Magnetic>
          <Magnetic href="#how" className="btn btn-ghost">
            See how it works
          </Magnetic>
        </motion.div>
      </motion.div>

      <motion.div style={{ y: artY, scale: artScale }} className="container-x relative mt-10 md:mt-20" >
        <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 1400 }} className="mx-auto max-w-[920px]">
          <GlassesArt className="w-full drop-shadow-[0_30px_40px_rgba(138,106,38,0.12)]" delay={0.5} />
        </motion.div>
      </motion.div>

      <motion.a
        href="#problem"
        aria-label="Scroll to next section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.4, duration: 1 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-mute md:flex"
      >
        <motion.span animate={reduce ? {} : { y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}>
          <ArrowDown size={14} />
        </motion.span>
        Scroll
      </motion.a>
    </section>
  );
}
