import { useRef } from "react";
import { AnimatePresence, motion, useTransform } from "motion/react";
import { BellRingingIcon, CheckIcon, MapPinIcon, MicrophoneIcon, NavigationArrowIcon, PersonSimpleWalkIcon, UsersThreeIcon, WarningIcon } from "@phosphor-icons/react";
import { AI_FEATURES } from "../data/content";
import { ScrollWords } from "./ui";
import { Avatars, IconTile, ShowCard } from "./elements";
import { Scrub, useSmoothProgress, useWindow } from "./motion";
import { RiskRing, useClock, useNumber, waveHeights } from "./viz";
import NavMap from "./NavMap";

const F = Object.fromEntries(AI_FEATURES.map((f) => [f.id, f]));

const chip = "flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] py-1.5 pl-1.5 pr-4 text-[13px] transition-[border-color,background-color,color] duration-500";

/** Live voice and movement trace. Every few seconds a spike builds, gets flagged, then settles again. */
function DistressVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useNumber(useSmoothProgress(ref, ["start end", "center center"]));
  const t = useClock(ref);
  const cyc = t % 6;
  const spike = Math.max(0, Math.min(1, (cyc - 2.2) / 0.6)) * (1 - Math.max(0, Math.min(1, (cyc - 4.6) / 0.8)));
  const flagged = spike > 0.6;
  const bars = waveHeights(38, t * 1.3, spike);
  const move = Array.from({ length: 38 }, (_, i) => 0.5 + Math.sin(i * 0.45 + t * 2.4) * 0.12 + (i > 22 && i < 28 ? spike * 0.35 * Math.sin(i + t * 9) : 0));
  return (
    <div ref={ref} className="relative mb-10 w-full max-w-[470px] px-6">
      <div className="mb-3 flex items-center justify-between text-[12px] text-white/45">
        <span className="flex items-center gap-2"><span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-[#ef5b45] opacity-60" /><span className="relative h-2 w-2 rounded-full bg-[#ef5b45]" /></span>Listening on device</span>
        <span className="font-mono tabular-nums">{String(Math.floor(t / 60)).padStart(2, "0")}:{String(Math.floor(t % 60)).padStart(2, "0")}</span>
      </div>
      <div className="flex h-[120px] items-center gap-[4px]">
        {bars.map((h, i) => {
          const hot = i > 21 && i < 28 && spike > 0.05;
          return <span key={i} className="flex-1 rounded-full" style={{ height: `${Math.max(6, h * 100 * Math.min(1, p * 1.4 - i / 80))}%`, background: hot ? "linear-gradient(#ff8a6e,#e2412b)" : "#2f2f2f" }} />;
        })}
      </div>
      <svg viewBox="0 0 380 50" className="mt-3 w-full" aria-hidden>
        <polyline points={move.map((v, i) => `${i * 10},${50 - v * 50}`).join(" ")} fill="none" stroke={flagged ? "#a89bff" : "#4a4a4a"} strokeWidth={2} strokeLinejoin="round" style={{ transition: "stroke .5s" }} />
      </svg>
      <div className="mt-5 flex justify-center gap-2">
        <span className={`${chip} ${flagged ? "border-[#ef5b45]/60 text-white" : "text-white/70"}`}><IconTile icon={MicrophoneIcon} tone="coral" size={24} /> Voice</span>
        <span className={`${chip} ${flagged ? "border-[#8b7bff]/60 text-white" : "text-white/70"}`}><IconTile icon={PersonSimpleWalkIcon} tone="violet" size={24} /> Behaviour</span>
      </div>
      <AnimatePresence>
        {flagged && (
          <motion.span key="flag" initial={{ opacity: 0, y: 10, scale: 0.9, rotate: -6 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: -6 }} exit={{ opacity: 0, y: -8 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="absolute left-[60%] top-[14px] -translate-x-1/2 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-black shadow-[0_14px_30px_-12px_rgba(0,0,0,0.9)]">Possible distress</motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

const SIGNALS = [
  { l: "Location", v: "Quiet street" },
  { l: "Movement", v: "Sudden stop" },
  { l: "Physiological", v: "Heart rate up" },
  { l: "Context", v: "Late, low light" },
];

/** Four signals drawn into one picture. The ring cycles through each signal while its orbit turns slowly. */
function MultimodalVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useNumber(useSmoothProgress(ref, ["start end", "center 45%"]));
  const t = useClock(ref);
  const step = Math.floor(t / 2.2);
  const settled = p > 0.95;
  const active = settled ? step % 5 : undefined;
  const all = active === 4;
  return (
    <div ref={ref} className="mb-8 aspect-square w-full max-w-[400px] px-4" style={{ transform: `rotate(${(1 - p) * -30}deg)` }}>
      <RiskRing p={p} id="mm" spin={t * 6} active={all ? undefined : active}
        center={active === undefined || all ? "Risk picture" : SIGNALS[active].l}
        sub={active === undefined ? undefined : all ? "Combined: elevated" : SIGNALS[active].v} />
    </div>
  );
}

/** Forecast line that climbs toward a threshold. A scanner keeps sweeping the hour ahead once it is drawn. */
function PredictiveVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref, ["start end", "center center"]);
  const draw = useWindow(p, 0.15, 0.9);
  const tag = useWindow(p, 0.8, 1);
  const t = useClock(ref);
  const scan = 250 + ((t * 40) % 170);
  const pulse = 7 + Math.sin(t * 3) * 2;
  const mins = Math.max(1, 9 - Math.floor((t % 18) / 2));
  return (
    <div ref={ref} className="relative mb-10 w-full max-w-[480px] px-6">
      <svg viewBox="0 0 420 200" className="w-full" aria-hidden>
        <defs>
          <linearGradient id="future" x1="0" x2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0" /><stop offset="1" stopColor="#ffffff" stopOpacity="0.05" /></linearGradient>
          <linearGradient id="scan" x1="0" x2="1"><stop offset="0" stopColor="#f0d48f" stopOpacity="0" /><stop offset="1" stopColor="#f0d48f" stopOpacity="0.22" /></linearGradient>
          <linearGradient id="fc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0d48f" stopOpacity="0.18" /><stop offset="1" stopColor="#f0d48f" stopOpacity="0" /></linearGradient>
        </defs>
        {[40, 80, 120, 160].map((y) => <line key={y} x1="0" x2="420" y1={y} y2={y} stroke="#1f1f1f" />)}
        <rect x="250" y="0" width="170" height="200" fill="url(#future)" />
        <rect x={scan - 40} y="0" width="40" height="200" fill="url(#scan)" />
        <line x1={scan} x2={scan} y1="0" y2="200" stroke="#f0d48f" strokeOpacity="0.5" />
        <line x1="0" x2="420" y1="60" y2="60" stroke="#ef5b45" strokeDasharray="5 6" strokeOpacity={0.5 + Math.sin(t * 3) * 0.25} />
        <text x="8" y="52" fontSize="11" fill="#ef5b45">Unsafe</text>
        <line x1="250" x2="250" y1="0" y2="200" stroke="#3a3a3a" strokeDasharray="3 5" />
        <text x="258" y="190" fontSize="11" fill="#777">Ahead</text>
        <text x="8" y="190" fontSize="11" fill="#555">Now</text>
        <motion.path d="M0 170 C 50 165, 90 150, 140 150 S 220 130, 250 112 S 330 70, 410 42 L410 200 L0 200 Z" fill="url(#fc-fill)" style={{ opacity: tag }} />
        <motion.path d="M0 170 C 50 165, 90 150, 140 150 S 220 130, 250 112" stroke="#f0d48f" strokeWidth="3" fill="none" strokeLinecap="round" style={{ pathLength: draw }} />
        <motion.path d="M250 112 S 330 70, 410 42" stroke="#f0d48f" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="2 7" style={{ opacity: tag }} />
        <motion.g style={{ opacity: tag }}>
          <circle cx="352" cy="60" r={pulse + 8} fill="#ef5b45" opacity="0.18" />
          <circle cx="352" cy="60" r="7" fill="#ef5b45" stroke="#111" strokeWidth="3" />
        </motion.g>
      </svg>
      <motion.div style={{ opacity: tag, y: useTransform(tag, [0, 1], [10, 0]) }} className="absolute right-6 top-[-8px]">
        <div className="flex animate-[bob_5s_ease-in-out_infinite] items-center gap-2 rounded-[14px] bg-white px-3 py-2 text-left text-black shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)]">
          <IconTile icon={WarningIcon} tone="coral" size={26} />
          <span className="text-[12px] font-semibold leading-tight">Risk rising in ~{mins} min<br /><span className="font-normal text-black/55">Suggesting a safer way now</span></span>
        </div>
      </motion.div>
    </div>
  );
}

const FACTORS = [
  { l: "Street lighting", d: "Lit", s: "Patchy" },
  { l: "Open shops", d: "12 open", s: "3 open" },
  { l: "Footfall now", d: "Busy", s: "Quiet" },
  { l: "Reported incidents", d: "None", s: "2 this month" },
];

/**
 * Wide card for safer routes: copy and a live comparison on the left, the real-place map on the right.
 * The map tilts flat as it scrolls in, then drifts slowly while the arrow walks the safer route.
 */
function RoutesCard({ title, body }: { title: string; body: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const sp = useSmoothProgress(ref, ["start 90%", "center 50%"]);
  const p = useNumber(sp);
  const t = useClock(ref);
  const score = Math.min(8.4, p * 9.2);
  const on = Math.floor(t / 2.2) % FACTORS.length;
  const tilt = (1 - p) * 34;
  const drift = Math.sin(t * 0.18);
  const bar = (v: number, c: string) => (
    <span className="relative block h-1.5 overflow-hidden rounded-full bg-white/[0.07]"><span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${v * Math.min(1, p * 1.15) * 100}%`, background: c }} /></span>
  );
  return (
    <article ref={ref} className="relative grid overflow-hidden rounded-[32px] border border-white/[0.06] bg-[#111111] text-left text-ivory shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:min-h-[600px] md:grid-cols-[0.9fr_1.1fr]">
      <div className="flex flex-col p-6 pt-10 md:p-12 md:pt-14">
        <h3 className="heading-2">{title}</h3>
        <p className="body-3 mt-4 max-w-[420px] text-ivory/50">{body}</p>

        <div className="mt-8 grid gap-3 md:mt-auto">
          {[
            { c: "#ff5c8a", l: "Direct, through quiet lanes", m: "26 min", v: 0.42, sc: "4.1" },
            { c: "#3aa8ff", l: "Safer, along main roads", m: "30 min", v: 0.84, sc: score.toFixed(1) },
          ].map((r, i) => (
            <div key={r.l} className={`rounded-[18px] border p-4 transition-colors duration-500 ${i === 1 ? "border-[#3aa8ff]/30 bg-[#3aa8ff]/[0.06]" : "border-white/[0.06] bg-white/[0.02]"}`}>
              <div className="flex items-center gap-2 text-[13px]">
                <span className="h-2 w-2 rounded-full" style={{ background: r.c }} />{r.l}
                <span className="ml-auto text-white/45">{r.m}</span>
                <span className="w-9 text-right font-medium tabular-nums">{r.sc}</span>
              </div>
              <div className="mt-3">{bar(r.v, r.c)}</div>
            </div>
          ))}
          <div className="rounded-[18px] border border-white/[0.06] bg-white/[0.02] p-2">
            <div className="flex px-3 pb-1 pt-1.5 text-[10.5px] uppercase tracking-[0.12em] text-white/30"><span>Why it picks main roads</span><span className="ml-auto text-[#a9dcff]/70">Safer</span><span className="w-24 text-right text-[#ff8fb0]/60">Direct</span></div>
            {FACTORS.map((f, i) => (
              <div key={f.l} className="flex items-center gap-3 rounded-[12px] px-3 py-2 text-[12.5px] transition-colors duration-500" style={{ background: i === on ? "rgba(255,255,255,0.06)" : "transparent", color: i === on ? "#fff" : "rgba(255,255,255,0.5)" }}>
                <span className="h-1.5 w-1.5 rounded-full transition-colors duration-500" style={{ background: i === on ? "#3aa8ff" : "rgba(255,255,255,0.2)" }} />
                {f.l}
                <span className="ml-auto text-[#a9dcff]">{f.d}</span>
                <span className="w-24 text-right text-[#ff8fb0]/80">{f.s}</span>
              </div>
            ))}
          </div>
          <p className="caption-5 text-white/35">Illustrative comparison on real streets</p>
        </div>
      </div>

      <div className="relative min-h-[420px] overflow-hidden [perspective:1400px] md:min-h-0">
        <div className="absolute inset-0 origin-bottom" style={{ transform: `rotateX(${tilt}deg) scale(${1.04 + (1 - p) * 0.1})` }}>
          <div className="absolute -inset-[6%]" style={{ transform: `translate(${drift * 1.6}%, ${Math.cos(t * 0.14) * 1.2}%) scale(1.02)` }}>
            <NavMap p={p} className="h-full w-full" legend={false} />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-[#111111] to-transparent md:block" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#111111] to-transparent md:hidden" />
        <div className="absolute bottom-5 right-5 w-[190px] rounded-[18px] border border-white/10 bg-black/85 p-4 backdrop-blur md:bottom-8 md:right-8 md:w-[220px]">
          <p className="caption-5 text-white/50">Area safety · Connaught Place</p>
          <p className="mt-1 font-display text-[30px] font-medium leading-none tabular-nums">{score.toFixed(1)}<span className="text-[14px] text-white/40"> /10</span></p>
          <div className="mt-3 flex gap-1">{Array.from({ length: 10 }, (_, i) => <span key={i} className="h-1.5 flex-1 rounded-full transition-colors duration-500" style={{ background: i < Math.round(score) ? (i === Math.floor(t * 2) % 10 ? "#a9dcff" : "#3aa8ff") : "#2a2a2a" }} />)}</div>
        </div>
        <span className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-black/80 px-3 py-1.5 text-[12px] backdrop-blur md:left-auto md:right-8 md:top-8"><span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-ping rounded-full bg-[#3aa8ff]" /><span className="relative h-2 w-2 rounded-full bg-[#3aa8ff]" /></span> Rerouting live</span>
        <span className="absolute bottom-1.5 left-3 text-[10px] text-white/35 md:left-auto md:right-3">© OpenStreetMap contributors</span>
      </div>
    </article>
  );
}

const ISLAND = [
  { k: "eta", tone: "#7fd3cb", title: "Journey home", meta: "14 min", body: "1.2 km left · shared with Mother and Aisha", bar: 0.62 },
  { k: "check", tone: "#f0d48f", title: "Check-in due", meta: "in 2 min", body: "Tap the temple to say you are fine", bar: 0.8 },
  { k: "together", tone: "#a89bff", title: "Travel together", meta: "2 nearby", body: "Riya is heading the same way", bar: 0.4 },
  { k: "missed", tone: "#ef5b45", title: "Missed check-in", meta: "now", body: "Your circle has your live location", bar: 1 },
];

/** A phone on the lock screen; the island opens into journey updates one after another. */
function JourneyVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref);
  const cyc = t % 4;
  const i = Math.floor(t / 4) % ISLAND.length;
  const open = cyc > 0.5 && cyc < 3.5;
  const s = ISLAND[i];
  return (
    <div ref={ref} className="relative mb-0 flex h-[400px] w-full max-w-[520px] items-end justify-center overflow-hidden">
      <div className="relative h-[370px] w-[250px] translate-y-6 rounded-[46px] border-[6px] border-[#2a2a2a] bg-black p-1.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,1),inset_0_0_0_1px_rgba(255,255,255,0.08)]">
        <div className="relative h-full w-full overflow-hidden rounded-[38px]" style={{ background: "conic-gradient(from 210deg at 40% 60%, #b8913f, #2f8f88, #5b45e0, #e2412b, #b8913f)" }}>
          <div className="absolute inset-0 bg-black/25" />
          <p className="absolute inset-x-0 top-[120px] text-center font-display text-[56px] font-medium leading-none text-white/90 tabular-nums">21:{String(14 + (Math.floor(t / 4) % 40)).padStart(2, "0")}</p>
          <motion.div
            layout
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute left-1/2 top-2.5 -translate-x-1/2 overflow-hidden bg-black text-left text-white"
            style={{ width: open ? 226 : 92, height: open ? 140 : 28, borderRadius: open ? 30 : 16 }}
          >
            <AnimatePresence mode="wait">
              {open && (
                <motion.div key={s.k} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.35 }} className="p-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: s.tone }}>
                      {s.k === "together" ? <UsersThreeIcon size={16} weight="bold" color="#111" /> : s.k === "missed" ? <BellRingingIcon size={16} weight="bold" color="#111" /> : s.k === "check" ? <CheckIcon size={16} weight="bold" color="#111" /> : <NavigationArrowIcon size={16} weight="fill" color="#111" />}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{s.title}</span>
                    <span className="whitespace-nowrap text-[11px] font-medium" style={{ color: s.tone }}>{s.meta}</span>
                  </div>
                  <p className="mt-2 truncate text-[11px] text-white/55">{s.body}</p>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div className="h-full rounded-full" style={{ background: s.tone }} initial={{ width: 0 }} animate={{ width: `${s.bar * 100}%` }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <Avatars names={["M", "A"]} />
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px]">Live</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
      <span className="absolute left-2 top-16 hidden animate-[bob_6s_ease-in-out_infinite] items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] py-1.5 pl-1.5 pr-4 text-[13px] sm:flex"><IconTile icon={MapPinIcon} tone="teal" size={24} /> ETA 21:52</span>
      <span className="absolute right-0 top-36 hidden animate-[bob_7s_ease-in-out_infinite_1s] items-center gap-2 rounded-full sm:flex bg-gradient-to-b from-[#8b7bff] to-[#5b45e0] py-1.5 pl-1.5 pr-4 text-[13px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"><Avatars names={["S", "P"]} /> Travel together</span>
    </div>
  );
}

export default function Intelligence() {
  const lineRef = useRef<HTMLSpanElement>(null);
  const lp = useSmoothProgress(lineRef, ["start 90%", "end 50%"]);
  return (
    <section id="intelligence" data-tone="dark" style={{ ["--sx" as string]: "50%", ["--sy" as string]: "4%" }} className="sheen sheen-line relative bg-night text-ivory">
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
        <Scrub className="md:col-span-2" y={80}><RoutesCard title={F.routes.title} body={F.routes.body} /></Scrub>
      </div>
    </section>
  );
}
