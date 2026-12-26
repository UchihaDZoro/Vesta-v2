import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Activity, Camera, Mic, Move3d, ScanEye, ScanLine, Siren, Vibrate } from "lucide-react";
import { FEATURES } from "../data/content";
import { EASE, Eyebrow, Reveal, SplitHeading } from "./ui";
import { ClipReveal } from "./fx";
import { useSimpleGraphics } from "../three/shared";

const ProductScene = lazy(() => import("../three/ProductScene"));

const ICONS: Record<string, typeof Siren> = { sos: Siren, camera: Camera, mics: Mic, sense: Activity, haptics: Vibrate, lens: ScanEye };
export default function Product() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [xray, setXray] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { margin: "-20% 0px -20% 0px" });
  const reduce = useReducedMotion();
  const simple = useSimpleGraphics();
  const f = FEATURES[i];
  const Icon = ICONS[f.id];

  useEffect(() => {
    if (!auto || !inView || reduce) return;
    const t = setTimeout(() => setI((v) => (v + 1) % FEATURES.length), 4600);
    return () => clearTimeout(t);
  }, [i, auto, inView, reduce]);

  const pick = (n: number) => { setAuto(false); setI(n); };

  return (
    <section id="product" className="relative overflow-hidden bg-paper py-28 md:py-40">
      <div aria-hidden className="absolute left-1/2 top-[55%] h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff8e8_0%,transparent_65%)]" />
      <div className="container-x relative">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
          <div>
            <Eyebrow>Meet VESTA</Eyebrow>
            <SplitHeading text="Everyday glasses. / A *guardian* inside." className="display mt-6 text-[clamp(42px,6vw,88px)] text-ink" />
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-md text-[17px] leading-relaxed text-ink-soft lg:ml-auto">
              Every sensor, speaker and circuit hides in the brow and two slim temples. Drag to turn the glasses, pick a
              feature, or switch on X-ray to see inside.
            </p>
          </Reveal>
        </div>

        <ClipReveal shape="diamond" duration={1.8} className="mt-14 md:mt-20">
          <div ref={stage} className="glass relative overflow-hidden rounded-[36px]">
            <div className="relative h-[360px] cursor-grab active:cursor-grabbing sm:h-[460px] md:h-[560px]">
              <Suspense fallback={null}>
                <ProductScene focus={f.id} xray={xray} simple={simple} label={f.title} />
              </Suspense>
              <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 rounded-full bg-white/60 px-3 py-1.5 text-[12px] font-medium text-ink-soft backdrop-blur md:left-8 md:top-8">
                <Move3d size={14} /> Drag to rotate
              </div>
              <button
                onClick={() => setXray((x) => !x)}
                aria-pressed={xray}
                className={`absolute right-5 top-5 flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors md:right-8 md:top-8 ${xray ? "bg-ink text-gold-light" : "bg-white/70 text-ink ring-1 ring-line backdrop-blur"}`}
              >
                <ScanLine size={15} /> X-ray {xray ? "on" : "off"}
              </button>
            </div>

            <div className="relative grid items-start gap-8 border-t border-white/70 bg-white/35 p-6 md:grid-cols-[1fr_1.25fr] md:gap-12 md:p-10">
              <div className="min-h-[150px]">
                <AnimatePresence mode="wait">
                  <motion.div key={f.id}
                    initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                    transition={{ duration: 0.55, ease: EASE }} aria-live="polite">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-gold-light"><Icon size={20} /></span>
                      <span className="font-mono text-[12px] tabular-nums text-mute">0{i + 1} / 0{FEATURES.length}</span>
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
                      <button onClick={() => pick(n)} aria-pressed={on}
                        className={`relative flex w-full items-center gap-3 overflow-hidden rounded-2xl px-4 py-3.5 text-left text-[14px] font-medium transition-all duration-500 ${on ? "bg-ink text-ivory shadow-[0_14px_30px_-14px_rgba(18,40,58,0.7)]" : "bg-white/60 text-ink-soft ring-1 ring-white hover:bg-white hover:text-ink"}`}>
                        <I size={17} className={on ? "text-gold-light" : "text-gold"} />
                        <span className="leading-tight">{ft.title}</span>
                        {on && auto && inView && !reduce && (
                          <motion.span key={`bar-${i}`} className="absolute bottom-0 left-0 h-[2px] bg-gold-light" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 4.6, ease: "linear" }} />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </ClipReveal>
      </div>
    </section>
  );
}
