import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { BatteryHighIcon, BluetoothIcon, CheckIcon, HeartbeatIcon, MapPinIcon, MicrophoneIcon, PersonSimpleWalkIcon, SirenIcon, SunHorizonIcon, WarningIcon } from "@phosphor-icons/react";
import { STEPS } from "../data/content";
import { EASE, ScrollWords } from "./ui";
import { Avatars, Chip, IconTile } from "./elements";
import { SCROLL_SPRING } from "./motion";

function Phone({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative h-[min(580px,66svh)] w-[min(290px,33svh)] rounded-[46px] border-[7px] border-[#262626] bg-[#0b0b0b] p-4 pt-11"
      style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06), 0 70px 100px -50px rgba(0,0,0,1)" }}
    >
      <span className="absolute left-1/2 top-3 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black" aria-hidden />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

function ScreenNotice() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <span className="font-display text-lg font-medium">VESTA</span>
        <span className="flex items-center gap-1 text-[#7fd3cb]"><BluetoothIcon size={14} weight="bold" /><BatteryHighIcon size={16} weight="fill" /></span>
      </div>
      <p className="caption-5 mt-1 text-white/45">Listening for distress</p>
      <div className="mt-6 flex h-16 items-center gap-[3px]">
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} className="h-full flex-1 rounded-full" style={{ background: i > 15 && i < 21 ? "#ff7a5c" : "#333", animation: `wave ${0.9 + ((i * 7) % 5) * 0.15}s ease-in-out ${(i % 6) * 0.08}s infinite` }} />
        ))}
      </div>
      <div className="relative mx-auto mt-auto grid h-36 w-36 place-items-center">
        {[0, 0.8, 1.6].map((d) => <span key={d} className="absolute inset-3 rounded-full border border-[#ef5b45]/70" style={{ animation: `ripple 2.4s cubic-bezier(0.22,1,0.36,1) ${d}s infinite` }} />)}
        <span className="relative grid h-24 w-24 place-items-center rounded-full bg-gradient-to-b from-[#ff7a5c] to-[#d63a24] shadow-[inset_0_2px_0_rgba(255,255,255,0.4),0_16px_30px_-12px_rgba(0,0,0,0.8)]">
          <span className="font-display text-xl font-semibold tracking-wide text-white">SOS</span>
        </span>
      </div>
      <p className="title-4 mt-5 text-center">Press, fall, or a distress signal</p>
      <p className="caption-5 mb-3 mt-1 text-center text-white/45">any of them starts an alert</p>
    </div>
  );
}

function ScreenRisk() {
  const sig = [
    { i: MapPinIcon, l: "Location", v: "Quiet street", t: "teal" as const },
    { i: PersonSimpleWalkIcon, l: "Movement", v: "Sudden stop", t: "violet" as const },
    { i: HeartbeatIcon, l: "Physiological", v: "Elevated", t: "coral" as const },
    { i: SunHorizonIcon, l: "Context", v: "Late, low light", t: "gold" as const },
  ];
  return (
    <div className="flex h-full flex-col gap-3">
      <span className="title-3">Risk assessment</span>
      <div className="relative mx-auto grid h-32 w-32 place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r="42" fill="none" stroke="#222" strokeWidth="9" />
          <motion.circle cx="50" cy="50" r="42" fill="none" stroke="#ef5b45" strokeWidth="9" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 0.78 }} transition={{ duration: 1.4, ease: EASE, delay: 0.2 }} />
        </svg>
        <span className="text-center"><span className="block font-display text-3xl font-medium">High</span><span className="caption-5 text-white/45">act now</span></span>
      </div>
      {sig.map((s, k) => (
        <motion.div key={s.l} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-3 py-2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.3 + k * 0.08 }}>
          <IconTile icon={s.i} tone={s.t} size={26} />
          <span className="caption-5 flex-1 text-white/55">{s.l}</span>
          <span className="caption-5">{s.v}</span>
        </motion.div>
      ))}
    </div>
  );
}

function ScreenCircle() {
  const people = [["M", "Mother"], ["A", "Aisha"], ["R", "Rahul"]];
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2"><IconTile icon={SirenIcon} tone="coral" size={28} /><span className="title-3">Alert sent</span>
        <span className="ml-auto flex items-center gap-1.5 font-mono text-[11px]"><span className="h-2 w-2 rounded-full bg-[#ef5b45] [animation:blink_1.2s_ease-in-out_infinite]" />REC</span>
      </div>
      <svg viewBox="0 0 200 110" className="w-full rounded-2xl bg-[#1a1a1a]" aria-hidden>
        <g stroke="#2a2a2a" strokeWidth="7" fill="none" strokeLinecap="round"><path d="M-10 80 L70 66 L130 90 L210 56" /><path d="M50 -10 L70 66 L80 120" /><path d="M150 -10 L130 90" /></g>
        <motion.path d="M20 74 L70 66 L130 88" stroke="#7fd3cb" strokeWidth="3" fill="none" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: EASE }} />
        <circle cx="130" cy="88" r="6" fill="#5fb3ad" stroke="#fff" strokeWidth="2" />
      </svg>
      <p className="caption-3 mt-1 text-white/40">Live location shared with</p>
      {people.map(([i, n], k) => (
        <motion.div key={n} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.3 + k * 0.1 }}>
          <Avatars names={[i]} />
          <span className="title-4 flex-1">{n}</span>
          <span className="grid h-5 w-5 place-items-center rounded-full bg-[#7fd3cb] text-black"><CheckIcon size={11} weight="bold" /></span>
        </motion.div>
      ))}
    </div>
  );
}

const SCREENS = [ScreenNotice, ScreenRisk, ScreenCircle];
const SIDE = [
  <Chip key="a" icon={MicrophoneIcon} tone="coral">Distress in voice</Chip>,
  <Chip key="b" icon={WarningIcon} tone="gold">Risk is high</Chip>,
  <Chip key="c" icon={MapPinIcon} tone="teal">Journey shared</Chip>,
];

/**
 * Pinned story. The phone stays put and only its screen changes; titles brighten and their text unfolds;
 * a rail on the left fills with the scroll.
 */
export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, SCROLL_SPRING);
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length * 0.999)))));
  const phoneY = useTransform(p, [0, 1], [30, -30]);
  const phoneR = useTransform(p, [0, 1], [-4, 3]);
  const S = SCREENS[step];

  return (
    <section id="how" data-tone="dark" className="relative bg-night text-ivory">
      <div className="wrap section text-center">
        <h2 className="heading-1 tone-dark">How it works</h2>
        <ScrollWords className="body-lead mx-auto mt-6 max-w-[560px] text-white/70" dim={0.25} text="Three moments, from the first sign that something is wrong to the moment your people know where you are." />
      </div>

      <div ref={ref} className="relative h-[300vh]">
        <div className="sticky top-0 grid h-[100svh] grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1">
          <div className="flex items-center px-5 pt-20 md:px-16 md:pt-0 xl:px-24">
            <div className="relative pl-6 md:pl-10">
              <span className="absolute bottom-1 left-0 top-1 w-[2px] overflow-hidden rounded-full bg-white/10" aria-hidden>
                <motion.span className="absolute inset-0 origin-top bg-white" style={{ scaleY: p }} />
              </span>
              {STEPS.map((s, k) => {
                const on = k === step;
                return (
                  <div key={s.n} className="py-2 md:py-3">
                    <div className="flex items-baseline gap-4">
                      <span className={`font-mono text-sm transition-colors duration-700 ${on ? "metal-gold" : "text-white/20"}`}>{s.n}</span>
                      <h3 className={`heading-3 transition-colors duration-700 ${on ? "text-white" : "text-white/20"}`}>{s.title}</h3>
                    </div>
                    <div className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                      <p className="body-lead max-w-[460px] overflow-hidden pl-9 text-white/60"><span className="block pt-3">{s.body}</span></p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative grid place-items-center overflow-hidden md:bg-[#111111]">
            <motion.div style={{ y: phoneY, rotate: phoneR }} className="relative origin-center scale-[0.72] md:scale-100">
              <Phone>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    className="absolute inset-0"
                    initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <S />
                  </motion.div>
                </AnimatePresence>
              </Phone>
              <div className="absolute -right-28 top-20 hidden md:block lg:-right-40">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={step} initial={{ opacity: 0, x: 24, rotate: 6 }} animate={{ opacity: 1, x: 0, rotate: -3 }} exit={{ opacity: 0, x: -12, rotate: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                    {SIDE[step]}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
