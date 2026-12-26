import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowsClockwiseIcon, BatteryChargingIcon, CameraIcon, CpuIcon, LightningIcon, MicrophoneIcon, PowerIcon, SirenIcon, SpeakerHighIcon,
  SunIcon, VibrateIcon, WaveformIcon,
} from "@phosphor-icons/react";
import { SPECS } from "../data/content";
import { EASE, ScrollWords } from "./ui";
import { IconTile, type Tone } from "./elements";
import type { Icon } from "@phosphor-icons/react";

function Card({ title, body, children, className = "", delay = 0 }: { title: string; body: string; children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.article
      className={`group relative flex flex-col overflow-hidden rounded-[32px] border border-white/[0.06] bg-[#111110] pt-10 text-center md:pt-14 ${className}`}
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      <h3 className="heading-2 px-6">{title}</h3>
      <p className="body-3 mx-auto mt-4 max-w-[380px] px-6 text-ivory/50">{body}</p>
      <div className="relative mt-10 flex flex-1 items-end justify-center">{children}</div>
    </motion.article>
  );
}

function Boards() {
  const [b, setB] = useState<"main" | "power">("main");
  const src = b === "main" ? "/media/pcb-main-top.webp" : "/media/pcb-power-top.webp";
  return (
    <div className="w-full px-6 pb-8 md:px-10 md:pb-10">
      <div className="mx-auto mb-6 inline-flex rounded-full border border-white/10 p-1">
        {(["main", "power"] as const).map((k) => (
          <button key={k} onClick={() => setB(k)} className={`button-sm relative rounded-full px-4 py-1.5 transition-colors duration-300 ${b === k ? "text-night" : "text-ivory/60 hover:text-ivory"}`}>
            {b === k && <motion.span layoutId="board-pill" className="absolute inset-0 rounded-full bg-ivory" transition={{ duration: 0.5, ease: EASE }} />}
            <span className="relative">{k === "main" ? "Main board" : "Power board"}</span>
          </button>
        ))}
      </div>
      <div className="relative grid h-[150px] place-items-center rounded-2xl bg-[#191917] md:h-[190px]">
        <AnimatePresence mode="wait">
          <motion.img
            key={b}
            src={src}
            alt={b === "main" ? "Main board, 80 by 11 mm" : "Power board, 50 by 11 mm"}
            loading="lazy"
            className={b === "main" ? "w-[88%]" : "w-[58%]"}
            initial={{ opacity: 0, x: 40, rotate: 2 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -40, rotate: -2 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
        </AnimatePresence>
        <span className="caption-5 absolute bottom-3 right-4 font-mono text-gold-light">{b === "main" ? "80 × 11 mm" : "50 × 11 mm"} · 4 layers</span>
      </div>
    </div>
  );
}

/** Gradient ring chart: each arc is one sense. Arcs draw in when the card arrives. */
function SenseRing() {
  const arcs: { c: [string, string]; len: number; off: number; label: string; icon: Icon; pos: string }[] = [
    { c: ["#ff7a5c", "#e2412b"], len: 0.22, off: 0.02, label: "Motion", icon: WaveformIcon, pos: "right-[6%] top-[14%]" },
    { c: ["#f0d48f", "#b8913f"], len: 0.22, off: 0.27, label: "Light", icon: SunIcon, pos: "right-[4%] bottom-[18%]" },
    { c: ["#4fb6ad", "#17605d"], len: 0.22, off: 0.52, label: "Microphones", icon: MicrophoneIcon, pos: "left-[2%] bottom-[18%]" },
    { c: ["#9d8cff", "#5b45e0"], len: 0.2, off: 0.77, label: "Camera", icon: CameraIcon, pos: "left-[6%] top-[14%]" },
  ];
  return (
    <div className="relative mb-8 h-[280px] w-full max-w-[460px] md:h-[320px]">
      <svg viewBox="0 0 200 200" className="absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 -rotate-90 md:h-[250px] md:w-[250px]" aria-hidden>
        <defs>
          {arcs.map((a, i) => (
            <linearGradient key={i} id={`arc${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a.c[0]} /><stop offset="1" stopColor={a.c[1]} /></linearGradient>
          ))}
        </defs>
        <circle cx="100" cy="100" r="80" fill="none" stroke="#1d1d1a" strokeWidth="14" />
        {arcs.map((a, i) => (
          <motion.circle
            key={i} cx="100" cy="100" r="80" fill="none" stroke={`url(#arc${i})`} strokeWidth="14" strokeLinecap="round"
            pathLength={1} strokeDasharray={`${a.len} 1`} style={{ rotate: a.off * 360, transformOrigin: "100px 100px" }}
            initial={{ strokeDashoffset: a.len }} whileInView={{ strokeDashoffset: 0 }} viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.2 + i * 0.15 }}
          />
        ))}
      </svg>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-[#161614] px-5 py-2.5">
        <span className="title-3 text-ivory">Senses</span>
      </div>
      {arcs.map((a) => (
        <span key={a.label} className={`absolute flex items-center gap-2 ${a.pos}`}>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-white/[0.06]"><a.icon size={14} className="text-ivory/80" /></span>
          <span className="caption-5 text-ivory/60">{a.label}</span>
        </span>
      ))}
    </div>
  );
}

/** Controls as a grid of lit tiles among quiet ones. */
function ControlGrid() {
  const lit: Record<number, { icon: Icon; tone: Tone; label: string }> = {
    1: { icon: SirenIcon, tone: "coral", label: "SOS" },
    6: { icon: PowerIcon, tone: "ink", label: "Power" },
    8: { icon: WaveformIcon, tone: "violet", label: "Assistant" },
    13: { icon: SpeakerHighIcon, tone: "teal", label: "Volume" },
  };
  const quiet = [CpuIcon, VibrateIcon, LightningIcon, ArrowsClockwiseIcon];
  return (
    <div className="mb-10 grid grid-cols-5 gap-3 px-6 md:gap-4">
      {Array.from({ length: 15 }, (_, i) => {
        const l = lit[i];
        const Q = quiet[i % quiet.length];
        return (
          <motion.div
            key={i}
            className="grid aspect-square w-[52px] place-items-center rounded-2xl border border-white/[0.06] bg-[#161614] md:w-[64px]"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.1 + ((i * 7) % 15) * 0.03 }}
            title={l?.label}
          >
            {l ? <IconTile icon={l.icon} tone={l.tone} size={44} /> : <Q size={18} className="text-ivory/15" />}
          </motion.div>
        );
      })}
    </div>
  );
}

function PowerGauge() {
  return (
    <div className="mb-10 w-full max-w-[380px] px-6">
      <div className="flex items-end justify-between">
        <span className="display-num !text-[clamp(3rem,5vw,4.5rem)] text-ivory">250<span className="ml-1 text-2xl text-ivory/40">mAh</span></span>
        <IconTile icon={BatteryChargingIcon} tone="teal" size={48} />
      </div>
      <div className="mt-6 flex h-4 gap-1.5">
        {Array.from({ length: 12 }, (_, i) => (
          <motion.span
            key={i}
            className="flex-1 rounded-[3px]"
            style={{ background: i < 9 ? "linear-gradient(#7fd3cb,#2f8f88)" : "#22221f" }}
            initial={{ opacity: 0, scaleY: 0.3 }}
            whileInView={{ opacity: 1, scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: EASE, delay: 0.2 + i * 0.05 }}
          />
        ))}
      </div>
      <div className="mt-4 flex justify-between">
        <span className="caption-5 text-ivory/50">3 to 5 days standby</span>
        <span className="caption-5 text-ivory/50">Type C charging</span>
      </div>
    </div>
  );
}

export default function Inside() {
  return (
    <section id="inside" data-tone="dark" className="relative bg-night text-ivory">
      <div className="wrap section flex flex-col items-center text-center">
        <motion.h2
          className="font-display text-[clamp(4.5rem,11vw,10rem)] font-medium leading-[0.9] tracking-[-0.04em]"
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          Inside
        </motion.h2>
        <p className="body-lead mt-6 max-w-[540px] text-ivory/55">Everything a safety device needs, built into a frame you would wear anyway.</p>
        <span className="mt-8 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 title-4">Designed in house</span>
        {/* glowing line that leads the eye down */}
        <span className="relative mt-10 block h-40 w-px overflow-hidden bg-white/10" aria-hidden>
          <motion.span className="absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-gold-light to-transparent" animate={{ y: [-64, 160] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} />
        </span>
        <ScrollWords
          className="heading-3 mt-10 max-w-[900px] text-ivory"
          dim={0.15}
          text="We did not adapt a gadget. We designed *our *own *electronics, two boards each about as wide as a fingernail, to hide inside the temples of a normal frame."
        />
      </div>

      <div className="wrap grid gap-6 pb-24 md:grid-cols-2 md:pb-36">
        <Card title="Two custom boards" body="Four layer circuit boards, 11 mm wide, one in each temple. 114 components between them.">
          <Boards />
        </Card>
        <Card title="Senses" body="Motion and light sensing, two microphones and a front camera, always ready to act." delay={0.1}>
          <SenseRing />
        </Card>
        <Card title="Controls" body="Four physical buttons you can find without looking, and two haptic motors that answer back." delay={0.05}>
          <ControlGrid />
        </Card>
        <Card title="Power" body="A 250 mAh cell with a fuel gauge and Type C charging. Battery life figures are our current estimate." delay={0.15}>
          <PowerGauge />
        </Card>

        <motion.div
          className="rounded-[32px] border border-white/[0.06] bg-[#111110] p-8 md:col-span-2 md:p-12"
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease: EASE }}
        >
          <h3 className="heading-5">Full specification</h3>
          <dl className="mt-6 grid gap-x-12 md:grid-cols-2">
            {SPECS.map((s) => (
              <div key={s.k} className="flex gap-6 border-b border-white/[0.07] py-4">
                <dt className="body-6 w-28 shrink-0 text-ivory/45">{s.k}</dt>
                <dd className="body-6 text-ivory">{s.v}</dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
