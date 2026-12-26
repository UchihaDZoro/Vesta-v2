import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, MapPin, ShieldCheck, Activity } from "lucide-react";
import { EASE, Magnetic } from "./ui";
import { useIntroDone } from "./Intro";

const FACTS = [
  { icon: ShieldCheck, k: "One press", v: "SOS to trusted contacts" },
  { icon: Activity, k: "Automatic", v: "fall and impact alerts" },
  { icon: MapPin, k: "Live", v: "location and evidence" },
];

function Line({ children, delay, go }: { children: React.ReactNode; delay: number; go: boolean }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span className="block" initial={{ y: "105%", rotate: 3 }} animate={go ? { y: "0%", rotate: 0 } : {}} transition={{ duration: 1.3, ease: EASE, delay }}>
        {children}
      </motion.span>
    </span>
  );
}

export default function Hero() {
  const go = useIntroDone();
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // as you scroll away, the film recedes into a rounded card
  const inset = useTransform(scrollYProgress, [0, 0.8], [0, 6]);
  const radius = useTransform(scrollYProgress, [0, 0.8], [0, 44]);
  const clip = useTransform([inset, radius], ([i, r]: number[]) => `inset(${i}% ${i}% ${i}% ${i}% round ${r}px)`);
  const vidScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const textO = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[640px] bg-ivory">
      <motion.div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: clip }}
        initial={{ opacity: 0 }}
        animate={go ? { opacity: 1 } : {}}
        transition={{ duration: 0.6 }}
      >
        {/* film opens from a circle, like the ring around the logo */}
        <motion.div
          className="absolute inset-0"
          initial={{ clipPath: "circle(8% at 72% 48%)" }}
          animate={go ? { clipPath: "circle(120% at 72% 48%)" } : {}}
          transition={{ duration: 2, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.video
            style={{ scale: vidScale }}
            className="h-full w-full object-cover object-[70%_50%]"
            src="/media/film.mp4"
            poster="/media/film-poster.webp"
            autoPlay={!reduce}
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
          />
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(251,248,241,0.96)_0%,rgba(251,248,241,0.82)_32%,rgba(251,248,241,0.15)_62%,rgba(251,248,241,0)_80%)] max-md:bg-[linear-gradient(180deg,rgba(251,248,241,0.95)_0%,rgba(251,248,241,0.85)_55%,rgba(251,248,241,0.35)_100%)]" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ivory/70 to-transparent" />
      </motion.div>

      <motion.div style={{ y: textY, opacity: textO }} className="container-x relative flex h-full flex-col justify-center pb-16 pt-20">
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={go ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 1, ease: EASE, delay: 0.5 }}
          className="glass inline-flex w-fit items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-[13px] font-medium text-ink-soft"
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

        <motion.p initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : {}} transition={{ delay: 0.7, duration: 1 }} className="eyebrow mt-7">
          AI smart glasses for women's safety
        </motion.p>
        <h1 className="display mt-4 max-w-[11ch] text-[clamp(54px,7.2vw,118px)] text-ink" aria-label="Safety you can wear.">
          <Line go={go} delay={0.55}>Safety</Line>
          <Line go={go} delay={0.68}>you can</Line>
          <Line go={go} delay={0.81}><span className="accent gold-text pr-[0.1em]">wear.</span></Line>
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={go ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.1, ease: EASE, delay: 1.1 }}
          className="mt-7 max-w-md text-[17px] leading-relaxed text-ink-soft md:text-[18px]"
        >
          Everyday-looking glasses with a guardian inside. One press, or a sudden fall, alerts the people you trust
          with your live location and starts recording evidence.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={go ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.1, ease: EASE, delay: 1.25 }}
          className="mt-9 flex flex-wrap items-center gap-3"
        >
          <Magnetic href="#contact" className="btn btn-primary">Talk to the founders <ArrowUpRight size={17} /></Magnetic>
          <Magnetic href="#build" className="btn glass !h-[52px] text-ink">Watch it assemble</Magnetic>
        </motion.div>

        <motion.div
          initial="h"
          animate={go ? "s" : "h"}
          variants={{ h: {}, s: { transition: { staggerChildren: 0.1, delayChildren: 1.5 } } }}
          className="absolute bottom-8 inset-x-[clamp(20px,4vw,40px)] hidden md:block"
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
      </motion.div>
    </section>
  );
}
