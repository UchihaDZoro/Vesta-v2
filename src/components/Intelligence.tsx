import { useRef } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { BellRingingIcon, CheckIcon, MapPinIcon, MicrophoneIcon, NavigationArrowIcon, PersonSimpleWalkIcon, WarningIcon } from "@phosphor-icons/react";
import { AI_FEATURES } from "../data/content";
import { ScrollWords } from "./ui";
import { Avatars, IconTile, ShowCard } from "./elements";
import { Scrub, useSmoothProgress, useWindow } from "./motion";

const F = Object.fromEntries(AI_FEATURES.map((f) => [f.id, f]));

/** Waveform that swells as the card scrolls in, with one spike flagged as distress. */
function DistressVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref, ["start end", "center center"]);
  const bars = Array.from({ length: 34 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.35)) * 0.6);
  return (
    <div ref={ref} className="relative mb-10 w-full max-w-[460px] px-6">
      <div className="flex h-[150px] items-center gap-[5px]">
        {bars.map((h, i) => <Bar key={i} p={p} h={i === 21 ? 1 : h} i={i} hot={i >= 19 && i <= 23} />)}
      </div>
      <div className="mt-6 flex justify-center gap-2">
        <span className="flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] py-1.5 pl-1.5 pr-4 text-[13px]"><IconTile icon={MicrophoneIcon} tone="coral" size={24} /> Voice</span>
        <span className="flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] py-1.5 pl-1.5 pr-4 text-[13px]"><IconTile icon={PersonSimpleWalkIcon} tone="violet" size={24} /> Behaviour</span>
      </div>
      <motion.span style={{ opacity: useWindow(p, 0.7, 1) }} className="absolute left-[58%] top-[-14px] -translate-x-1/2 -rotate-6 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-black">Possible distress</motion.span>
    </div>
  );
}
function Bar({ p, h, i, hot }: { p: MotionValue<number>; h: number; i: number; hot: boolean }) {
  const s = useTransform(p, [i / 60, i / 60 + 0.45], [0.08, h]);
  return <motion.span className="flex-1 rounded-full" style={{ height: "100%", scaleY: s, background: hot ? "linear-gradient(#ff8a6e,#e2412b)" : "#2d2d2d" }} />;
}

/** Four signals drawn as arcs into one picture, with an outer orbit and labels set along the curve. */
function MultimodalVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref, ["start end", "center center"]);
  const spin = useTransform(p, [0, 1], [-40, 0]);
  const arcs = [
    { c: ["#ff7a5c", "#e2412b"], off: 0.0 },
    { c: ["#9d8cff", "#5b45e0"], off: 0.25 },
    { c: ["#f0d48f", "#b8913f"], off: 0.5 },
    { c: ["#7fd3cb", "#2f8f88"], off: 0.75 },
  ];
  const labels = ["Location", "Movement", "Physiological", "Context"];
  return (
    <div ref={ref} className="relative mb-6 aspect-square w-full max-w-[380px]">
      <motion.svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full" style={{ rotate: spin }} aria-hidden>
        <defs>
          {arcs.map((a, i) => <linearGradient key={i} id={`mm${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a.c[0]} /><stop offset="1" stopColor={a.c[1]} /></linearGradient>)}
          <path id="mm-orbit" d="M150 150 m -128 0 a 128 128 0 1 1 256 0 a 128 128 0 1 1 -256 0" />
        </defs>
        <circle cx="150" cy="150" r="128" fill="none" stroke="#2a2a2a" strokeWidth="1" />
        {[0, 90, 180, 270].map((d) => <circle key={d} cx={150 + 128 * Math.cos((d * Math.PI) / 180)} cy={150 + 128 * Math.sin((d * Math.PI) / 180)} r="4" fill="#111" stroke="#666" strokeWidth="1.5" />)}
        <text fontSize="13" fill="#8a8a8a" letterSpacing="1">
          {labels.map((l, i) => <textPath key={l} href="#mm-orbit" startOffset={`${4 + i * 25}%`}>{l}</textPath>)}
        </text>
        <circle cx="150" cy="150" r="86" fill="none" stroke="#1c1c1c" strokeWidth="18" />
        {arcs.map((a, i) => <Arc key={i} p={p} i={i} off={a.off} />)}
        <circle cx="150" cy="150" r="62" fill="none" stroke="#1f1f1f" />
        <circle cx="150" cy="150" r="46" fill="none" stroke="#1a1a1a" />
      </motion.svg>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-[#1a1a1a] px-5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
        <span className="title-3">Risk picture</span>
      </div>
    </div>
  );
}
function Arc({ p, i, off }: { p: MotionValue<number>; i: number; off: number }) {
  const len = useTransform(p, [0.1 + i * 0.1, 0.55 + i * 0.1], [0, 0.22]);
  const dash = useTransform(len, (l) => `${l} 1`);
  return (
    <motion.circle cx="150" cy="150" r="86" fill="none" stroke={`url(#mm${i})`} strokeWidth="18" strokeLinecap="round" pathLength={1}
      style={{ strokeDasharray: dash, rotate: off * 360 - 90, transformOrigin: "150px 150px" }} />
  );
}

/** Forecast line that climbs toward a threshold, drawn with the scroll. */
function PredictiveVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref, ["start end", "center center"]);
  const draw = useWindow(p, 0.15, 0.9);
  const tag = useWindow(p, 0.8, 1);
  return (
    <div ref={ref} className="relative mb-10 w-full max-w-[480px] px-6">
      <svg viewBox="0 0 420 200" className="w-full" aria-hidden>
        {[40, 80, 120, 160].map((y) => <line key={y} x1="0" x2="420" y1={y} y2={y} stroke="#1f1f1f" />)}
        <rect x="250" y="0" width="170" height="200" fill="url(#future)" />
        <defs><linearGradient id="future" x1="0" x2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0" /><stop offset="1" stopColor="#ffffff" stopOpacity="0.05" /></linearGradient></defs>
        <line x1="0" x2="420" y1="60" y2="60" stroke="#ef5b45" strokeDasharray="5 6" strokeOpacity="0.7" />
        <text x="8" y="52" fontSize="11" fill="#ef5b45">Unsafe</text>
        <line x1="250" x2="250" y1="0" y2="200" stroke="#3a3a3a" strokeDasharray="3 5" />
        <text x="258" y="190" fontSize="11" fill="#777">Ahead</text>
        <motion.path d="M0 170 C 50 165, 90 150, 140 150 S 220 130, 250 112 S 330 70, 410 42" stroke="#f0d48f" strokeWidth="3" fill="none" strokeLinecap="round" style={{ pathLength: draw }} />
        <motion.circle cx="352" cy="60" r="7" fill="#ef5b45" stroke="#111" strokeWidth="3" style={{ opacity: tag }} />
      </svg>
      <motion.div style={{ opacity: tag, y: useTransform(tag, [0, 1], [10, 0]) }} className="absolute right-6 top-[-8px] flex items-center gap-2 rounded-[14px] bg-white px-3 py-2 text-left text-black shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
        <IconTile icon={WarningIcon} tone="coral" size={26} />
        <span className="text-[12px] font-semibold leading-tight">Risk rising ahead<br /><span className="font-normal text-black/55">Alerting before it escalates</span></span>
      </motion.div>
    </div>
  );
}

/** Area safety map: scored cells, the usual route and the safer one, drawn in with the scroll. */
function RoutesVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref, ["start end", "center center"]);
  const a = useWindow(p, 0.15, 0.7);
  const b = useWindow(p, 0.35, 0.95);
  const cells = Array.from({ length: 9 }, (_, r) => Array.from({ length: 26 }, (_, c) => (Math.sin(c * 0.55 + r * 1.1) + Math.cos(c * 0.25 - r * 0.8)) / 2));
  return (
    <div ref={ref} className="relative w-full overflow-hidden px-6 pb-8 md:px-10 md:pb-10">
      <svg viewBox="0 0 1040 360" className="w-full rounded-[22px] bg-[#161616]" aria-hidden>
        {cells.map((row, r) => row.map((v, c) => (
          <rect key={`${r}-${c}`} x={c * 40 + 2} y={r * 40 + 2} width="36" height="36" rx="7"
            fill={v > 0.4 ? "#ef5b45" : v > -0.15 ? "#f0d48f" : "#5fb3ad"} opacity={0.1 + Math.abs(v) * 0.16} />
        )))}
        <motion.path d="M60 300 C 200 290, 330 250, 470 220 S 700 120, 980 70" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="4" strokeDasharray="8 10" fill="none" strokeLinecap="round" style={{ pathLength: a }} />
        <motion.path d="M60 300 C 160 330, 330 330, 520 300 S 760 230, 860 160 S 960 90, 980 70" stroke="#ffffff" strokeWidth="6" fill="none" strokeLinecap="round" style={{ pathLength: b }} />
        <circle cx="60" cy="300" r="10" fill="#fff" />
        <circle cx="980" cy="70" r="13" fill="#5fb3ad" stroke="#fff" strokeWidth="4" />
      </svg>
      <div className="absolute left-10 top-6 flex flex-wrap gap-2 md:left-16 md:top-8">
        <span className="flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-[12px] text-white backdrop-blur"><NavigationArrowIcon size={12} weight="fill" /> Safer route suggested</span>
        <span className="flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-[12px] text-white backdrop-blur"><span className="h-2 w-2 rounded-full bg-[#ef5b45]" /> Higher risk area</span>
        <span className="flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-[12px] text-white backdrop-blur"><span className="h-2 w-2 rounded-full bg-[#5fb3ad]" /> Lower risk area</span>
      </div>
    </div>
  );
}

/** A collage of journey widgets, each drifting at its own pace. */
function JourneyVisual() {
  return (
    <div className="relative mb-0 h-[360px] w-full max-w-[520px]">
      <Scrub y={60} rotate={-4} className="absolute left-4 top-6 w-[210px]">
        <div className="rounded-[18px] bg-[#1b1b1b] p-4 text-left">
          <p className="text-[12px] text-white/50">Live journey</p>
          <p className="mt-1 font-display text-[26px] font-medium">62% <span className="text-[14px] text-white/40">of the way</span></p>
          <div className="mt-3 h-1.5 rounded-full bg-[#2a2a2a]"><div className="h-full w-[62%] rounded-full bg-white" /></div>
        </div>
      </Scrub>
      <Scrub y={100} rotate={3} className="absolute right-4 top-0 w-[230px]">
        <div className="rounded-[18px] bg-[#1b1b1b] p-4 text-left">
          <p className="text-[12px] text-white/50">Check-ins</p>
          <div className="mt-3 flex items-center justify-between">
            {["21:00", "21:15", "21:30", "21:45"].map((t, i) => (
              <span key={t} className="flex flex-col items-center gap-1.5">
                <span className={`grid h-8 w-8 place-items-center rounded-full ${i < 2 ? "bg-white text-black" : i === 2 ? "border-2 border-white text-white" : "bg-[#2a2a2a] text-white/40"}`}>
                  {i < 2 ? <CheckIcon size={13} weight="bold" /> : <span className="text-[10px]">{i + 1}</span>}
                </span>
                <span className="text-[10px] text-white/45">{t}</span>
              </span>
            ))}
          </div>
        </div>
      </Scrub>
      <Scrub y={140} rotate={-2} className="absolute bottom-24 left-10 w-[250px]">
        <div className="flex items-center gap-3 rounded-[18px] bg-white p-3 text-left text-black">
          <IconTile icon={BellRingingIcon} tone="gold" size={36} />
          <span className="text-[13px] leading-tight"><span className="block font-semibold">Missed check-in</span><span className="text-black/55">Your circle has been told</span></span>
        </div>
      </Scrub>
      <Scrub y={180} rotate={4} className="absolute bottom-6 right-8">
        <span className="flex items-center gap-3 rounded-full bg-gradient-to-b from-[#8b7bff] to-[#5b45e0] py-2 pl-2 pr-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
          <Avatars names={["S", "P", "K"]} /><span className="text-[14px] font-medium">Travel together</span>
        </span>
      </Scrub>
      <Scrub y={120} className="absolute bottom-0 left-4">
        <span className="flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] py-1.5 pl-1.5 pr-4 text-[13px]"><IconTile icon={MapPinIcon} tone="teal" size={24} /> ETA 21:52</span>
      </Scrub>
    </div>
  );
}

export default function Intelligence() {
  const lineRef = useRef<HTMLSpanElement>(null);
  const lp = useSmoothProgress(lineRef, ["start 90%", "end 50%"]);
  return (
    <section id="intelligence" data-tone="dark" className="relative bg-night text-ivory">
      <div className="wrap section flex flex-col items-center text-center">
        <Scrub y={120} scale={0.92}>
          <h2 className="font-display text-[clamp(4rem,11vw,10rem)] font-medium leading-[0.9] tracking-[-0.045em]">Intelligence</h2>
        </Scrub>
        <Scrub y={60}>
          <p className="body-lead mx-auto mt-6 max-w-[560px] text-white/55">Glasses that notice, weigh the risk and look ahead, so help can start before a situation escalates.</p>
          <span className="mt-8 inline-block rounded-full border border-white/10 bg-[#1a1a1a] px-4 py-2 title-4">Features in development</span>
        </Scrub>
        <span ref={lineRef} className="relative mt-10 block h-40 w-px overflow-hidden bg-white/[0.08]" aria-hidden>
          <motion.span className="absolute inset-x-0 top-0 h-full origin-top bg-gradient-to-b from-white/0 via-white to-white/0" style={{ scaleY: lp }} />
        </span>
        <ScrollWords
          className="heading-3 mt-10 max-w-[920px] text-ivory"
          dim={0.15}
          accent="metal-gold"
          text="A panic button waits for you to act. VESTA is being built to *notice *first, reading voice, movement and place, and to guide you away from risk before it finds you."
        />
      </div>

      <div className="wrap grid grid-cols-1 gap-6 pb-24 md:grid-cols-2 md:pb-36">
        <div className="flex min-w-0 flex-col gap-6">
          <Scrub rotate={-2}><ShowCard title={F.distress.title} body={F.distress.body}><DistressVisual /></ShowCard></Scrub>
          <Scrub rotate={-2}><ShowCard title={F.predictive.title} body={F.predictive.body}><PredictiveVisual /></ShowCard></Scrub>
        </div>
        <div className="flex min-w-0 flex-col gap-6 md:mt-32">
          <Scrub rotate={2}><ShowCard title={F.multimodal.title} body={F.multimodal.body}><MultimodalVisual /></ShowCard></Scrub>
          <Scrub rotate={2}><ShowCard title={F.journey.title} body={F.journey.body}><JourneyVisual /></ShowCard></Scrub>
        </div>
        <Scrub className="md:col-span-2"><ShowCard title={F.routes.title} body={F.routes.body}><RoutesVisual /></ShowCard></Scrub>
      </div>
    </section>
  );
}
