import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Camera, Mic, ScanEye, Siren, Activity, Vibrate } from "lucide-react";
import GlassesArt, { ART_H, ART_W } from "./GlassesArt";
import { FEATURES } from "../data/content";
import { EASE, Eyebrow, Reveal, SplitHeading } from "./ui";

const ICONS: Record<string, typeof Siren> = {
  sos: Siren, camera: Camera, mics: Mic, sense: Activity, haptics: Vibrate, lens: ScanEye,
};

export default function Product() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { margin: "-20% 0px -20% 0px" });
  const seen = useInView(stage, { once: true, margin: "0px 0px -25% 0px" });
  const reduce = useReducedMotion();
  const f = FEATURES[i];
  const Icon = ICONS[f.id];

  useEffect(() => {
    if (!auto || !inView || reduce) return;
    const t = setTimeout(() => setI((v) => (v + 1) % FEATURES.length), 4200);
    return () => clearTimeout(t);
  }, [i, auto, inView, reduce]);

  const pick = (n: number) => { setAuto(false); setI(n); };

  return (
    <section id="product" className="relative overflow-hidden py-28 md:py-40">
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <div className="flex justify-center"><Eyebrow>Meet VESTA</Eyebrow></div>
          <SplitHeading text="Everyday glasses. / A *guardian* inside." className="display mt-6 text-[clamp(44px,6.4vw,92px)] text-ink" />
          <Reveal delay={0.1}>
            <p className="mx-auto mt-7 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
              Every sensor, speaker and circuit is hidden in the brow and two slim temples. Explore what sits where.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-16 md:mt-20">
          <div ref={stage} className="card relative overflow-hidden px-4 pb-8 pt-10 md:px-10 md:pb-12 md:pt-14">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_40%,#fff,transparent_70%)]" />
            <div className="relative mx-auto max-w-[980px]">
              <div className="aspect-[800/340] w-full">{seen && <GlassesArt className="w-full" delay={0} pulse={false} />}</div>
              {FEATURES.map((ft, n) => {
                const on = n === i;
                return (
                  <button
                    key={ft.id}
                    onClick={() => pick(n)}
                    aria-label={ft.title}
                    aria-pressed={on}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 p-3"
                    style={{ left: `${(ft.at[0] / ART_W) * 100}%`, top: `${(ft.at[1] / ART_H) * 100}%` }}
                  >
                    <AnimatePresence>
                      {on && (
                        <motion.span
                          initial={{ opacity: 0, y: 6, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.95 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          className={`pointer-events-none absolute left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[12px] font-semibold text-ivory shadow-lg sm:block ${ft.at[1] > 170 ? "top-full mt-1" : "bottom-full mb-1"}`}
                        >
                          {ft.title}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="relative grid h-6 w-6 place-items-center">
                      <span className={`absolute inset-0 rounded-full ${on ? "bg-coral/25" : "bg-teal/15"} ${reduce ? "" : "animate-ping"}`} />
                      <span className={`relative h-3 w-3 rounded-full ring-[3px] ring-white transition-all duration-500 ${on ? "scale-125 bg-coral" : "bg-teal group-hover:bg-coral"}`} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative mt-8 grid items-start gap-8 md:mt-10 md:grid-cols-[1fr_1.2fr] md:gap-14">
              <div className="min-h-[170px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={f.id}
                    initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                    transition={{ duration: 0.55, ease: EASE }}
                    aria-live="polite"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-gold-light"><Icon size={20} /></span>
                      <span className="text-[13px] font-semibold tabular-nums text-mute">0{i + 1} / 0{FEATURES.length}</span>
                    </div>
                    <h3 className="display mt-5 text-4xl text-ink md:text-5xl">{f.title}</h3>
                    <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-soft">{f.body}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {FEATURES.map((ft, n) => {
                  const I = ICONS[ft.id];
                  const on = n === i;
                  return (
                    <li key={ft.id}>
                      <button
                        onClick={() => pick(n)}
                        className={`relative flex w-full items-center gap-3 overflow-hidden rounded-2xl px-4 py-3.5 text-left text-[14px] font-semibold transition-colors duration-500 ${on ? "bg-ink text-ivory" : "bg-white/60 text-ink-soft ring-1 ring-line hover:text-ink"}`}
                      >
                        <I size={17} className={on ? "text-gold-light" : "text-gold"} />
                        <span className="leading-tight">{ft.title}</span>
                        {on && auto && inView && !reduce && (
                          <motion.span
                            key={`bar-${i}`}
                            className="absolute bottom-0 left-0 h-[2px] bg-gold-light"
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 4.2, ease: "linear" }}
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
