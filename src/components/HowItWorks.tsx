import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { BatteryHighIcon, BluetoothIcon, CheckIcon, MapPinIcon, MicrophoneIcon, ShareNetworkIcon, SirenIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { STEPS } from "../data/content";
import { EASE, ScrollWords } from "./ui";
import { Avatars, Chip, IconTile, MapFragment } from "./elements";

/** Phone frame for the app screens. */
function Phone({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative h-[min(560px,64svh)] w-[min(280px,32svh)] rounded-[44px] border-[7px] border-[#262623] bg-[#0b0b0a] p-4 pt-10"
      style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06), 0 60px 90px -40px rgba(0,0,0,0.95)" }}
    >
      <span className="absolute left-1/2 top-3 h-5 w-20 -translate-x-1/2 rounded-full bg-black" aria-hidden />
      {children}
    </div>
  );
}

function ScreenArmed() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <span className="font-display text-lg font-medium text-ivory">VESTA</span>
        <span className="flex items-center gap-1 text-teal-light"><BluetoothIcon size={14} weight="bold" /><BatteryHighIcon size={16} weight="fill" /></span>
      </div>
      <p className="caption-5 mt-1 text-ivory/45">Glasses connected</p>
      <div className="relative mx-auto mt-auto grid h-40 w-40 place-items-center">
        {[0, 0.8, 1.6].map((d) => (
          <span key={d} className="absolute inset-4 rounded-full border-2 border-coral" style={{ animation: `ripple 2.4s cubic-bezier(0.22,1,0.36,1) ${d}s infinite` }} />
        ))}
        <span className="relative grid h-28 w-28 place-items-center rounded-full bg-gradient-to-b from-[#ff7a5c] to-[#d63a24] shadow-[inset_0_2px_0_rgba(255,255,255,0.4),0_20px_40px_-12px_rgba(239,91,69,0.9)]">
          <span className="font-display text-2xl font-semibold tracking-wide text-white">SOS</span>
        </span>
      </div>
      <p className="title-4 mt-6 text-center text-ivory">Press on the temple</p>
      <p className="caption-5 mb-4 mt-1 text-center text-ivory/45">or a fall is detected</p>
    </div>
  );
}

function ScreenAlerted() {
  const people = [["M", "Mother"], ["A", "Aisha"], ["R", "Rahul"]];
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2">
        <IconTile icon={SirenIcon} tone="coral" size={30} />
        <span className="title-3 text-ivory">Alert sent</span>
      </div>
      <svg viewBox="0 0 200 110" className="w-full rounded-2xl bg-[#1a1a18]" aria-hidden>
        <g stroke="#2a2a26" strokeWidth="7" fill="none" strokeLinecap="round"><path d="M-10 80 L70 66 L130 90 L210 56" /><path d="M50 -10 L70 66 L80 120" /><path d="M150 -10 L130 90" /></g>
        <circle cx="130" cy="88" r="16" fill="#5fb3ad" opacity="0.2" /><circle cx="130" cy="88" r="6" fill="#5fb3ad" stroke="#fff" strokeWidth="2" />
      </svg>
      <p className="caption-3 mt-1 text-ivory/40">Trusted contacts</p>
      {people.map(([i, n]) => (
        <div key={n} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5">
          <Avatars names={[i]} />
          <span className="title-4 flex-1 text-ivory">{n}</span>
          <span className="grid h-5 w-5 place-items-center rounded-full bg-teal-light text-night"><CheckIcon size={11} weight="bold" /></span>
        </div>
      ))}
    </div>
  );
}

function ScreenLog() {
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-2">
        <IconTile icon={MicrophoneIcon} tone="gold" size={30} />
        <span className="title-3 text-ivory">Incident log</span>
      </div>
      <div className="rounded-2xl bg-white/[0.04] p-3">
        <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-coral [animation:blink_1.2s_ease-in-out_infinite]" /><span className="font-mono text-xs text-ivory">REC 00:42</span></div>
        <div className="mt-3 flex h-16 items-center gap-[3px]">
          {Array.from({ length: 26 }, (_, i) => (
            <span key={i} className="h-full flex-1 rounded-full bg-gold-light/80" style={{ animation: `wave ${0.8 + ((i * 7) % 5) * 0.16}s ease-in-out ${(i % 5) * 0.1}s infinite` }} />
          ))}
        </div>
      </div>
      {[["Time", "21:47"], ["Place", "Location saved"], ["Status", "Contacts alerted"]].map(([k, v]) => (
        <div key={k} className="flex justify-between border-b border-white/[0.06] py-2">
          <span className="caption-5 text-ivory/45">{k}</span><span className="caption-5 text-ivory">{v}</span>
        </div>
      ))}
      <span className="btn button-sm mt-auto bg-ivory text-night"><ShareNetworkIcon size={14} weight="bold" /> Share record</span>
    </div>
  );
}

const SCREENS = [ScreenArmed, ScreenAlerted, ScreenLog];
const SIDE = [
  <Chip key="a" icon={WarningCircleIcon} tone="gold">Fall detected</Chip>,
  <MapFragment key="b" />,
  <Chip key="c" icon={MapPinIcon} tone="teal">Time and place saved</Chip>,
];

/** Pinned story in three stages: titles stack on the left, the app screen changes on the right. */
export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)))));
  const S = SCREENS[step];

  return (
    <section id="how" data-tone="dark" className="relative z-10 -mt-12 rounded-t-[48px] bg-night text-ivory">
      <div className="wrap section text-center">
        <h2 className="heading-1 tone-dark">How it works</h2>
        <ScrollWords className="body-lead mx-auto mt-6 max-w-[560px] text-ivory/70" dim={0.25} text="Three steps, from the moment something goes wrong to the moment help knows where you are." />
      </div>

      <div ref={ref} className="relative h-[300vh]">
        <div className="sticky top-0 grid h-[100svh] grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1">
          <div className="flex flex-col justify-center px-5 pt-20 md:px-16 md:pt-0 xl:px-24">
            {STEPS.map((s, k) => {
              const on = k === step;
              return (
                <div key={s.n} className="py-2 md:py-3">
                  <motion.h3
                    className="heading-3 origin-left"
                    animate={{ opacity: on ? 1 : 0.18, scale: on ? 1 : 0.92 }}
                    transition={{ duration: 0.6, ease: EASE }}
                  >
                    {s.title}
                  </motion.h3>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <p className="body-lead max-w-[460px] pt-4 text-ivory/60">{s.body}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="relative grid place-items-center overflow-hidden md:bg-[#161614]">
            <AnimatePresence mode="popLayout">
              <motion.div
                key={step}
                initial={{ y: "70%", rotate: 8, opacity: 0 }}
                animate={{ y: 0, rotate: -3, opacity: 1 }}
                exit={{ y: "-60%", rotate: -12, opacity: 0 }}
                transition={{ duration: 0.9, ease: EASE }}
                className="relative origin-center scale-[0.72] md:scale-100"
              >
                <Phone><S /></Phone>
                <motion.div
                  className="absolute -right-24 top-16 hidden md:block lg:-right-36"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.35 }}
                >
                  {SIDE[step]}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
