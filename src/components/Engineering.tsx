import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { SPECS } from "../data/content";
import { Counter, EASE, Eyebrow, Reveal, SplitHeading } from "./ui";
import { Dust, Sheet } from "./fx";

const BOARDS = [
  { id: "main", label: "Main board", size: "80 × 11 mm", note: "Processor, sensors, microphones, camera link and SOS button. Sits in the left temple.", top: "/media/pcb-main-top.webp", bottom: "/media/pcb-main-bottom.webp", iso: "/media/pcb-main-iso.webp" },
  { id: "power", label: "Power board", size: "50 × 11 mm", note: "USB-C charging, battery protection, fuel gauge and the control buttons. Sits in the right temple.", top: "/media/pcb-power-top.webp", bottom: "/media/pcb-power-bottom.webp", iso: "/media/pcb-power-iso.webp" },
] as const;

const STATS = [
  { n: 11, suffix: " mm", label: "board width, to fit a slim temple" },
  { n: 4, suffix: "", label: "copper layers on each board" },
  { n: 114, suffix: "", label: "components across two boards" },
  { n: 2, suffix: "", label: "custom boards, one in each temple" },
];

function BoardViewer() {
  const [b, setB] = useState<(typeof BOARDS)[number]["id"]>("main");
  const [side, setSide] = useState<"top" | "bottom">("top");
  const board = BOARDS.find((x) => x.id === b)!;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rot = useTransform(scrollYProgress, [0, 1], [-6, 4]);
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <div ref={ref} className="glass-dark ring-gold relative overflow-hidden rounded-[28px] p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Board" className="flex rounded-full bg-white/5 p-1 ring-1 ring-white/10">
          {BOARDS.map((x) => (
            <button key={x.id} role="tab" aria-selected={b === x.id} onClick={() => setB(x.id)} className="relative rounded-full px-4 py-2 text-[13px] font-semibold text-ivory/70 aria-selected:text-ink">
              {b === x.id && <motion.span layoutId="board-pill" className="absolute inset-0 -z-0 rounded-full bg-gold-light" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="relative">{x.label}</span>
            </button>
          ))}
        </div>
        <div role="tablist" aria-label="Side" className="flex rounded-full bg-white/5 p-1 ring-1 ring-white/10">
          {(["top", "bottom"] as const).map((s) => (
            <button key={s} role="tab" aria-selected={side === s} onClick={() => setSide(s)} className="relative rounded-full px-4 py-2 text-[13px] font-semibold capitalize text-ivory/70 aria-selected:text-ink">
              {side === s && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-full bg-ivory" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="relative">{s}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-6 grid min-h-[130px] place-items-center px-0 sm:min-h-[200px] sm:px-2 md:min-h-[260px] md:px-6">
        <div aria-hidden className="absolute inset-x-10 top-1/2 h-24 -translate-y-1/2 rounded-full bg-teal-bright/20 blur-3xl" />
        <AnimatePresence mode="wait">
          <motion.img
            key={`${b}-${side}`}
            src={side === "top" ? board.top : board.bottom}
            alt={`${board.label}, ${side} side`}
            loading="lazy"
            style={{ rotate: rot, y }}
            initial={{ clipPath: "inset(0% 100% 0% 0%)", filter: "brightness(2.2) saturate(0)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", filter: "brightness(1) saturate(1)" }}
            exit={{ clipPath: "inset(0% 0% 0% 100%)", filter: "brightness(1.8) saturate(0)" }}
            transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
            className={`relative ${b === "main" ? "w-full" : "w-[68%]"} drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)]`}
          />
        </AnimatePresence>
        {/* laser scan line that sweeps across as each board is revealed */}
        <motion.span
          key={`scan-${b}-${side}`}
          aria-hidden
          className="pointer-events-none absolute inset-y-6 w-[2px] bg-gold-light shadow-[0_0_18px_4px_rgba(226,199,132,0.75)]"
          initial={{ left: "0%", opacity: 1 }}
          animate={{ left: "100%", opacity: [1, 1, 0] }}
          transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
        />
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
        <div>
          <p className="display text-3xl text-ivory">{board.label}</p>
          <p className="mt-1 max-w-md text-[14px] text-ivory/60">{board.note}</p>
        </div>
        <p className="rounded-full bg-white/5 px-4 py-2 font-mono text-[13px] text-gold-light ring-1 ring-white/10">{board.size} · 0.8 mm thick</p>
      </div>
    </div>
  );
}

export default function Engineering() {
  return (
    <Sheet id="engineering" className="grain relative isolate bg-night py-28 text-ivory md:py-40">
      <Dust className="absolute inset-0 -z-10 h-full w-full" count={50} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(45%_45%_at_15%_20%,rgba(31,107,104,0.4),transparent_70%),radial-gradient(40%_40%_at_90%_80%,rgba(184,145,63,0.18),transparent_70%)]" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(rgba(226,199,132,1)_1px,transparent_1px),linear-gradient(90deg,rgba(226,199,132,1)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)]" />
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <Eyebrow light>Engineering</Eyebrow>
            <SplitHeading text="A whole safety device, / *eleven millimetres* wide." className="display mt-6 text-[clamp(40px,4.6vw,72px)] text-ivory" />
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-lg text-[17px] leading-relaxed text-ivory/70 lg:ml-auto">
              We designed our own electronics from the ground up. Two custom circuit boards, each about as wide as a
              fingernail, carry everything the glasses need, and fit inside the temples of a normal frame.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-[28px] bg-white/10 ring-1 ring-white/10 grid-cols-2 lg:grid-cols-4">
          {STATS.map((s, k) => (
            <Reveal key={s.label} delay={k * 0.08} className="bg-night/90 p-5 sm:p-7 md:p-8">
              <p className="display text-5xl text-gold-light sm:text-6xl md:text-7xl"><Counter to={s.n} suffix={s.suffix} duration={1.6} /></p>
              <p className="mt-3 text-[14px] leading-snug text-ivory/60">{s.label}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <Reveal><BoardViewer /></Reveal>
          <Reveal delay={0.1}>
            <div className="glass-dark h-full rounded-[28px] p-7 md:p-9">
              <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-gold-light/80">Inside the frame</p>
              <dl className="mt-5 divide-y divide-white/10">
                {SPECS.map((s) => (
                  <div key={s.k} className="grid grid-cols-[110px_1fr] gap-4 py-3.5 text-[14px]">
                    <dt className="text-ivory/50">{s.k}</dt>
                    <dd className="text-ivory/90">{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </Sheet>
  );
}
