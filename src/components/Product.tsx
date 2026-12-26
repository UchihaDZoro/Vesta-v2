import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import {
  CameraIcon, EyeglassesIcon, HandGrabbingIcon, MicrophoneIcon, PulseIcon, ScanIcon, SirenIcon, VibrateIcon, type Icon,
} from "@phosphor-icons/react";
import { FEATURES } from "../data/content";
import { EASE, Label, Lines, Reveal } from "./ui";
import { useSimpleGraphics } from "../three/shared";

const ProductScene = lazy(() => import("../three/ProductScene"));

const ICONS: Record<string, Icon> = { sos: SirenIcon, camera: CameraIcon, mics: MicrophoneIcon, sense: PulseIcon, haptics: VibrateIcon, lens: EyeglassesIcon };
const CYCLE = 5000;

export default function Product() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [xray, setXray] = useState(false);
  const box = useRef<HTMLElement>(null);
  const inView = useInView(box, { amount: 0.5 });
  const reduce = useReducedMotion();
  const simple = useSimpleGraphics();
  const f = FEATURES[i];

  useEffect(() => {
    if (!auto || !inView || reduce) return;
    const t = setTimeout(() => setI((v) => (v + 1) % FEATURES.length), CYCLE);
    return () => clearTimeout(t);
  }, [i, auto, inView, reduce]);

  return (
    <section id="product" ref={box} className="panel relative z-10 -mt-12 overflow-hidden rounded-t-[48px] bg-[#ffffff]">
      <div className="wrap grid flex-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-5">
          <Label>Meet VESTA</Label>
          <Lines lines={["Everyday glasses.", "A guardian inside."]} className="heading-2 mt-4 text-ink" lineClass="tone-light" />
          <Reveal delay={0.1}>
            <p className="body-3 mt-4 max-w-[520px] text-ink-soft">
              Every sensor, speaker and circuit sits in the brow and two slim temples. Pick a feature to see where it lives.
            </p>
          </Reveal>

          <Reveal delay={0.15} className="mt-8">
            <ul className="grid grid-cols-2 gap-2" role="tablist" aria-label="Features">
              {FEATURES.map((x, n) => {
                const I = ICONS[x.id];
                const on = n === i;
                return (
                  <li key={x.id}>
                    <button
                      role="tab"
                      aria-selected={on}
                      onClick={() => { setAuto(false); setI(n); }}
                      className={`relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-3 py-3 text-left transition-colors duration-300 ${on ? "border-ink bg-ink text-ivory" : "glass-light text-ink hover:bg-white"}`}
                    >
                      <I size={18} weight={on ? "fill" : "regular"} className={on ? "text-gold-light" : "text-gold-deep"} />
                      <span className="title-4">{x.title}</span>
                      {on && auto && !reduce && (
                        <motion.span
                          key={`bar-${n}`}
                          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gold-light"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: inView ? 1 : 0 }}
                          transition={{ duration: CYCLE / 1000, ease: "linear" }}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 min-h-[96px]" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={f.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: EASE }}>
                  <h3 className="heading-6 text-ink">{f.title}</h3>
                  <p className="body-3 mt-2 max-w-[520px] text-ink-soft">{f.body}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <div className="relative min-h-[360px] cursor-grab overflow-hidden rounded-[32px] bg-[#f1f1f3] active:cursor-grabbing sm:min-h-[460px] lg:col-span-7 lg:min-h-0">
          <Suspense fallback={null}>
            <ProductScene focus={f.id} xray={xray} simple={simple} label={f.title} />
          </Suspense>
          <p className="caption-5 pointer-events-none absolute left-4 top-4 flex items-center gap-2 text-mute md:left-6 md:top-6">
            <HandGrabbingIcon size={14} /> Drag to turn
          </p>
          <button
            onClick={() => setXray((x) => !x)}
            aria-pressed={xray}
            className={`btn button-sm absolute right-4 top-4 border md:right-6 md:top-6 ${xray ? "border-ink bg-ink text-ivory" : "glass-light text-ink hover:bg-white"}`}
          >
            <ScanIcon size={16} /> X ray {xray ? "on" : "off"}
          </button>
        </div>
      </div>
    </section>
  );
}
