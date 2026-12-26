import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { Check, Loader2, RotateCcw } from "lucide-react";
import { Eyebrow, SplitHeading } from "./ui";

const BuildScene = lazy(() => import("../three/BuildScene"));

const LOG = [
  { at: 0.0, text: "Initialising assembly agent" },
  { at: 0.02, text: "Placing main board", sub: "ESP32-S3 · motion sensor · mics" },
  { at: 0.1, text: "Placing power board", sub: "USB-C charger · fuel gauge" },
  { at: 0.18, text: "Fitting 250 mAh battery" },
  { at: 0.26, text: "Mounting open-ear speakers" },
  { at: 0.33, text: "Mounting haptic motors" },
  { at: 0.4, text: "Aligning front camera" },
  { at: 0.48, text: "Forming the front frame" },
  { at: 0.57, text: "Setting the lenses" },
  { at: 0.66, text: "Sealing the temples" },
  { at: 0.76, text: "Fitting SOS and control buttons" },
  { at: 0.84, text: "Flashing firmware", sub: "safety pulse online" },
  { at: 0.95, text: "Assembly complete. VESTA is ready." },
];

export default function Build() {
  const ref = useRef<HTMLElement>(null);
  // the build plays by itself: assembles when the section arrives, comes apart when it leaves
  const p = useMotionValue(0);
  const here = useInView(ref, { amount: 0.6 });
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);
  const [mode, setMode] = useState<"assemble" | "disassemble">("assemble");
  useEffect(() => {
    if (reduce) { p.set(here ? 1 : 0); return; }
    if (here) {
      setMode("assemble");
      const c = animate(p, 1, { duration: 6.2 * (1 - p.get()) + 0.4, ease: [0.45, 0.05, 0.35, 1] });
      return () => c.stop();
    }
    setMode("disassemble");
    const c = animate(p, 0, { duration: 1.6 * p.get() + 0.2, ease: [0.55, 0, 0.45, 1] });
    return () => c.stop();
  }, [here, run, reduce, p]);
  const replay = () => { p.set(0); setRun((n) => n + 1); };
  const [v, setV] = useState(0);
  useMotionValueEvent(p, "change", (x) => setV(Math.round(x * 200) / 200));
  const bar = useTransform(p, (x) => `${x * 100}%`);

  const visible = useMemo(() => LOG.filter((l) => v >= l.at - 0.001), [v]);
  const shown = visible.slice(-7);
  const parts = Math.min(11, LOG.slice(1, 12).filter((l) => v >= l.at + 0.1).length);

  return (
    <section id="build" ref={ref} className="snap-section relative h-[100svh] min-h-[640px] bg-ivory" aria-label="VESTA assembling itself">
      <div className="relative h-full overflow-hidden">
        {/* backdrop: warm light, blueprint grid, gold rings */}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(55%_60%_at_55%_50%,#fff6df_0%,rgba(251,248,241,0)_70%)]" />
        <div aria-hidden className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(184,145,63,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(184,145,63,0.18)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(60%_60%_at_55%_50%,#000,transparent)]" />

        <Suspense fallback={null}>
          <BuildScene p={p} />
        </Suspense>

        <div className="container-x pointer-events-none relative flex h-full flex-col justify-between py-24 md:py-28">
          <div className="max-w-md">
            <Eyebrow>The build</Eyebrow>
            <SplitHeading text="Watch VESTA *build itself.*" className="display mt-5 text-[clamp(40px,5.2vw,76px)] text-ink" />
            <p className="mt-5 hidden max-w-sm text-[16px] leading-relaxed text-ink-soft md:block">
              Every part we have designed, from the two custom boards to the frame that hides them, assembling on its own.
            </p>
          </div>

          <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-end">
            {/* agent log */}
            <div className="glass ring-gold pointer-events-auto w-full max-w-[400px] overflow-hidden rounded-3xl">
              <div className="flex items-center justify-between border-b border-white/60 px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-coral/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-gold/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-teal/70" />
                  <span className="ml-2 font-mono text-[12px] text-ink-soft">vesta-agent · {mode}</span>
                </div>
                <span className="flex items-center gap-3">
                  <span className="font-mono text-[12px] tabular-nums text-ink">{Math.round(v * 100)}%</span>
                  <button type="button" onClick={replay} aria-label="Replay the build" className="grid h-6 w-6 place-items-center rounded-full text-ink-soft transition hover:bg-white hover:text-ink">
                    <RotateCcw size={12} />
                  </button>
                </span>
              </div>
              <ul className="h-[188px] space-y-1.5 overflow-hidden px-5 py-4 font-mono text-[12.5px] md:h-[212px]" aria-live="off">
                {shown.map((l) => {
                  const done = v >= l.at + 0.1 || l.at === 0 || (l.at >= 0.95 && v >= 0.98);
                  return (
                    <motion.li key={l.text} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35 }} className="flex items-start gap-2.5">
                      <span className={`mt-[3px] grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full ${done ? "bg-teal text-white" : "text-gold-deep"}`}>
                        {done ? <Check size={9} strokeWidth={3.5} /> : <Loader2 size={13} className="animate-spin" />}
                      </span>
                      <span className={done ? "text-ink" : "text-gold-deep"}>
                        {l.text}
                        {l.sub && <span className="text-mute"> · {l.sub}</span>}
                      </span>
                    </motion.li>
                  );
                })}
              </ul>
              <div className="h-[3px] bg-white/50">
                <motion.div style={{ width: bar }} className="h-full bg-gradient-to-r from-gold via-gold-light to-coral" />
              </div>
            </div>

            <div className="glass pointer-events-auto hidden rounded-3xl px-6 py-5 md:block">
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-gold-deep">Parts locked in</p>
              <p className="display mt-1 text-6xl tabular-nums text-ink">
                {String(parts).padStart(2, "0")}
                <span className="text-2xl text-mute"> / 11</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
