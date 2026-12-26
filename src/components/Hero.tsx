import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, MapPin, ShieldCheck, Activity, Check } from "lucide-react";
import { EASE, Magnetic } from "./ui";
import { FlipText, VelocityMarquee } from "./fx";
import { useIntroDone } from "./Intro";

const HeroScene = lazy(() => import("../three/HeroScene"));

const FACTS = [
  { icon: ShieldCheck, k: "One press", v: "SOS to trusted contacts" },
  { icon: Activity, k: "Automatic", v: "fall and impact alerts" },
  { icon: MapPin, k: "Live", v: "location and evidence" },
];

/** Letters rise and unfold one by one. */
function Kinetic({ text, delay, go, className = "" }: { text: string; delay: number; go: boolean; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.1em] [perspective:800px] ${className}`} aria-hidden>
      {text.split("").map((ch, k) => (
        <motion.span
          key={k}
          className="inline-block origin-bottom"
          initial={{ y: "110%", rotateX: -80, opacity: 0 }}
          animate={go ? { y: "0%", rotateX: 0, opacity: 1 } : {}}
          transition={{ duration: 1.1, ease: EASE, delay: delay + k * 0.035 }}
        >
          {ch === " " ? "\u00a0" : ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function Hero() {
  const go = useIntroDone();
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const textO = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 120]);

  // the hero model assembles itself once the preloader lifts
  const build = useMotionValue(0);
  const [pct, setPct] = useState(0);
  useMotionValueEvent(build, "change", (x) => setPct(Math.round(x * 100)));
  useEffect(() => {
    if (!go) return;
    if (reduce) { build.set(1); return; }
    const c = animate(build, 1, { duration: 3.4, ease: [0.5, 0, 0.2, 1], delay: 0.35 });
    return () => c.stop();
  }, [go, reduce, build]);

  return (
    <section id="top" ref={ref} className="snap-section relative h-[100svh] min-h-[680px] overflow-hidden bg-ivory">
      {/* living backdrop: drifting light, blueprint grid */}
      <motion.div aria-hidden style={{ y: bgY }} className="absolute inset-0">
        <div className="aurora aurora-a" />
        <div className="aurora aurora-b" />
        <div className="aurora aurora-c" />
        <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(rgba(184,145,63,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(184,145,63,0.14)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(55%_60%_at_70%_50%,#000,transparent)]" />
      </motion.div>

      {/* kinetic outline type behind the model */}
      <motion.div aria-hidden initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={{ duration: 1.6, delay: 0.6 }}
        className="pointer-events-none absolute inset-x-0 bottom-[6%] md:bottom-[4%]">
        <VelocityMarquee base={28}>
          {["Safety you can wear", "One press", "Always on you"].map((t) => (
            <span key={t} className="display flex items-center whitespace-nowrap pr-[0.5em] text-[clamp(90px,15vw,240px)] text-transparent [-webkit-text-stroke:1.2px_rgba(184,145,63,0.28)]">
              {t}<span className="ml-[0.5em] text-[0.4em] [-webkit-text-stroke:1.2px_rgba(239,91,69,0.35)]">✦</span>
            </span>
          ))}
        </VelocityMarquee>
      </motion.div>

      <Suspense fallback={null}>
        <HeroScene build={build} out={scrollYProgress} />
      </Suspense>

      {/* agent status chip near the model */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={go ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
        style={{ opacity: textO }}
        className="glass absolute right-[clamp(20px,6vw,90px)] top-[22%] hidden items-center gap-2.5 rounded-full py-2 pl-2 pr-4 font-mono text-[12px] text-ink-soft lg:flex"
      >
        <span className={`grid h-5 w-5 place-items-center rounded-full ${pct >= 100 ? "bg-teal text-white" : "bg-ink text-gold-light"}`}>
          {pct >= 100 ? <Check size={11} strokeWidth={3} /> : <span className="h-1.5 w-1.5 animate-ping rounded-full bg-gold-light" />}
        </span>
        vesta-agent · {pct >= 100 ? "ready" : "assembling"}
        <span className="tabular-nums text-ink">{String(pct).padStart(3, "\u2007")}%</span>
      </motion.div>

      <motion.div style={{ y: textY, opacity: textO }} className="container-x pointer-events-none relative flex h-full flex-col justify-start pb-16 pt-28 md:justify-center md:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={go ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 1, ease: EASE, delay: 0.3 }}
          className="glass pointer-events-auto inline-flex w-fit items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-[13px] font-medium text-ink-soft"
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-light">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-coral" />
            </span>
            In development
          </span>
          <span className="whitespace-nowrap"><span className="hidden sm:inline">Supported by </span>MeitY Genesis EIR 3.0</span>
        </motion.div>

        <motion.p initial={{ opacity: 0, letterSpacing: "0.5em" }} animate={go ? { opacity: 1, letterSpacing: "0.2em" } : {}} transition={{ delay: 0.45, duration: 1.4, ease: EASE }} className="eyebrow mt-7">
          AI smart glasses for women's safety
        </motion.p>
        <h1 className="display mt-4 text-[clamp(52px,7vw,116px)] text-ink" aria-label="Safety you can wear.">
          <Kinetic go={go} delay={0.45} text="Safety" />
          <Kinetic go={go} delay={0.65} text="you can" />
          <motion.span
            aria-hidden
            className="block pb-[0.12em]"
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={go ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
            transition={{ duration: 1.1, ease: EASE, delay: 0.95 }}
          >
            <FlipText words={["wear.", "trust.", "feel."]} start={go} interval={2800} className="accent gold-text pr-[0.1em]" />
          </motion.span>
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={go ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.1, ease: EASE, delay: 1.15 }}
          className="mt-6 max-w-md text-[16px] leading-relaxed text-ink-soft md:text-[18px]"
        >
          Everyday-looking glasses with a guardian inside. One press, or a sudden fall, alerts the people you trust
          with your live location and starts recording evidence.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={go ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.1, ease: EASE, delay: 1.3 }}
          className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3"
        >
          <Magnetic href="#contact" className="btn btn-primary">Talk to the founders <ArrowUpRight size={17} /></Magnetic>
          <Magnetic href="#build" className="btn glass !h-[52px] text-ink">Watch it assemble</Magnetic>
        </motion.div>
      </motion.div>

      <motion.div
        initial="h"
        animate={go ? "s" : "h"}
        style={{ opacity: textO }}
        variants={{ h: {}, s: { transition: { staggerChildren: 0.1, delayChildren: 1.6 } } }}
        className="absolute inset-x-[clamp(20px,4vw,40px)] bottom-8 hidden md:block"
      >
        <ul className="flex gap-3">
          {FACTS.map((f) => (
            <motion.li key={f.k} variants={{ h: { opacity: 0, y: 20 }, s: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } }}
              className="glass flex items-center gap-3 rounded-2xl px-4 py-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-gold-light"><f.icon size={16} /></span>
              <span className="text-[13px] leading-tight text-ink-soft"><b className="block text-[14px] font-semibold text-ink">{f.k}</b>{f.v}</span>
            </motion.li>
          ))}
          <motion.li variants={{ h: { opacity: 0 }, s: { opacity: 1 } }} className="ml-auto self-end">
            <a href="#problem" className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-ink-soft">
              <motion.span animate={reduce ? {} : { y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 2 }}><ArrowDown size={14} /></motion.span>
              Scroll
            </a>
          </motion.li>
        </ul>
      </motion.div>
    </section>
  );
}
