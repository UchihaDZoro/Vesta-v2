import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { BluetoothIcon, CheckIcon, HandTapIcon, HeartbeatIcon, MapPinIcon, MicrophoneIcon, PersonSimpleWalkIcon, ShareNetworkIcon, SirenIcon, SunHorizonIcon, WarningIcon, WaveformIcon } from "@phosphor-icons/react";
import { STEPS } from "../data/content";
import { ScrollWords } from "./ui";
import { Avatars, IconTile } from "./elements";
import { SCROLL_SPRING } from "./motion";
import { AreaChart, RiskRing, useNumber, waveHeights } from "./viz";
import NavMap from "./NavMap";

/** Landscape app screen: a slim title bar over a dark canvas. */
function Screen({ title, status, children }: { title: string; status: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full w-full flex-col rounded-[22px] border border-white/[0.08] bg-[#0d0d0d] p-4 text-left text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_60px_90px_-40px_rgba(0,0,0,1)] md:p-5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2"><span className="text-[13px] font-semibold tracking-[0.18em]">VESTA</span><span className="text-[12px] text-white/40">{title}</span></span>
        <span className="flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-[11px] text-white/70">{status}</span>
      </div>
      <div className="mt-4 grid min-h-0 flex-1 grid-cols-[1.35fr_1fr] gap-3">{children}</div>
    </div>
  );
}
const panel = "min-h-0 rounded-[16px] bg-[#161616] p-3";

function NoticeScreen({ k }: { k: number }) {
  const t = k * 6;
  const bars = waveHeights(40, t, Math.min(1, k * 1.6));
  return (
    <Screen title="Listening" status={<><BluetoothIcon size={12} weight="bold" className="text-[#7fd3cb]" /> Glasses connected</>}>
      <div className={`${panel} flex flex-col`}>
        <div className="flex items-center justify-between text-[12px] text-white/60"><span className="flex items-center gap-2"><MicrophoneIcon size={13} /> Voice</span><span>live</span></div>
        <div className="relative mt-3 flex flex-1 items-center gap-[3px]">
          {bars.map((h, i) => (
            <span key={i} className="flex-1 rounded-full" style={{ height: `${h * 100}%`, background: i > 21 && i < 29 ? "linear-gradient(#ff8a6e,#e2412b)" : "#323232" }} />
          ))}
          <span className="absolute left-[56%] top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-black" style={{ opacity: Math.min(1, k * 2) }}>Possible distress</span>
        </div>
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        <div className={panel}>
          <p className="flex items-center gap-2 text-[12px] text-white/60"><PersonSimpleWalkIcon size={13} /> Movement</p>
          <AreaChart id="hw-mv" p={Math.min(1, 0.4 + k)} values={[0.35, 0.4, 0.36, 0.42, 0.38, 0.9, 0.2]} labels={["-30s", "-20s", "-10s", "now"]} color="#a89bff" height={110} yLabels={["high", "", "low"]} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[[HandTapIcon, "Press", "ready"], [WaveformIcon, "Fall", "ready"]].map(([I, l, v]) => {
            const Ic = I as typeof HandTapIcon;
            return <div key={l as string} className="flex items-center gap-2 rounded-[12px] bg-[#161616] p-2.5 text-[11px]"><Ic size={14} className="text-white/60" /> {l as string}<span className="ml-auto text-white/40">{v as string}</span></div>;
          })}
        </div>
      </div>
    </Screen>
  );
}

function RiskScreen({ k }: { k: number }) {
  const sig = [
    { i: MapPinIcon, l: "Location", v: "Quiet street", t: "teal" as const },
    { i: PersonSimpleWalkIcon, l: "Movement", v: "Sudden stop", t: "coral" as const },
    { i: HeartbeatIcon, l: "Physiological", v: "Elevated", t: "violet" as const },
    { i: SunHorizonIcon, l: "Context", v: "Late, low light", t: "gold" as const },
  ];
  return (
    <Screen title="Risk assessment" status={<><WarningIcon size={12} weight="fill" className="text-[#f0d48f]" /> Elevated</>}>
      <div className={`${panel} grid place-items-center`}>
        <div className="aspect-square h-full max-h-full"><RiskRing p={k} id="hw-rr" center="Elevated" /></div>
      </div>
      <div className="flex min-h-0 flex-col gap-2">
        {sig.map((s, n) => (
          <div key={s.l} className="flex items-center gap-2.5 rounded-[12px] bg-[#161616] px-2.5 py-2" style={{ opacity: Math.min(1, Math.max(0, k * 3 - n * 0.4)), transform: `translateX(${Math.max(0, 1 - (k * 3 - n * 0.4)) * 16}px)` }}>
            <IconTile icon={s.i} tone={s.t} size={24} />
            <span className="text-[11px] text-white/55">{s.l}</span>
            <span className="ml-auto text-[11px]">{s.v}</span>
          </div>
        ))}
        <span className="mt-auto flex items-center justify-center gap-2 rounded-full bg-white py-2 text-[12px] font-semibold text-black"><ShareNetworkIcon size={13} weight="bold" /> Share my journey</span>
      </div>
    </Screen>
  );
}

function CircleScreen({ k }: { k: number }) {
  const people = [["M", "Mother"], ["A", "Aisha"], ["R", "Rahul"]];
  return (
    <Screen title="Alert sent" status={<><span className="h-1.5 w-1.5 rounded-full bg-[#ef5b45]" /> REC 00:42</>}>
      <div className="relative min-h-0 overflow-hidden rounded-[16px]">
        <NavMap p={0.35 + k * 0.65} className="absolute inset-0 h-full w-full" />
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/80 px-2.5 py-1 text-[11px]"><MapPinIcon size={11} weight="fill" className="text-[#7fd3cb]" /> Live location</span>
      </div>
      <div className="flex min-h-0 flex-col gap-2">
        <div className="flex items-center gap-2 rounded-[12px] bg-[#161616] p-2.5"><IconTile icon={SirenIcon} tone="coral" size={26} /><span className="text-[12px] font-medium">Your circle is alerted</span></div>
        {people.map(([i, n], j) => {
          const on = k * 3 > j * 0.6 + 0.2;
          return (
            <div key={n} className="flex items-center gap-2.5 rounded-[12px] bg-[#161616] px-2.5 py-2">
              <Avatars names={[i]} />
              <span className="text-[12px]">{n}</span>
              <span className={`ml-auto grid h-5 w-5 place-items-center rounded-full transition-colors duration-500 ${on ? "bg-[#7fd3cb] text-black" : "bg-white/10 text-transparent"}`}><CheckIcon size={11} weight="bold" /></span>
            </div>
          );
        })}
        <span className="mt-auto text-center text-[10px] text-white/40">Location and recording shared until you are safe</span>
      </div>
    </Screen>
  );
}

const SCREENS = [NoticeScreen, RiskScreen, CircleScreen];

const STEP_DEG = 42;

/** The wheel: screens sit on a large hub below the stage and the hub turns with the scroll. */
function Wheel({ f }: { f: MotionValue<number> }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(900);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cw = Math.min(w * 0.82, 700);
  const R = cw * 1.3;
  const v = useNumber(f);
  return (
    <div ref={box} className="absolute inset-0">
      {/* hub ring and ticks, turning with the cards */}
      <div className="pointer-events-none absolute left-1/2" style={{ top: `calc(50% + ${R}px)`, transform: `rotate(${-v * STEP_DEG}deg)` }} aria-hidden>
        <div className="absolute rounded-full border border-white/[0.07]" style={{ width: (R + cw * 0.42) * 2, height: (R + cw * 0.42) * 2, left: -(R + cw * 0.42), top: -(R + cw * 0.42) }} />
        <div className="absolute rounded-full border border-dashed border-white/[0.06]" style={{ width: (R - cw * 0.45) * 2, height: (R - cw * 0.45) * 2, left: -(R - cw * 0.45), top: -(R - cw * 0.45) }} />
        {Array.from({ length: 72 }, (_, i) => (
          <span key={i} className="absolute left-0 top-0 w-px origin-top bg-white/15" style={{ height: i % 6 === 0 ? 16 : 8, transform: `rotate(${i * 5}deg) translateY(${R + cw * 0.42 + 8}px)` }} />
        ))}
      </div>
      {SCREENS.map((S, i) => {
        const d = i - v;
        const ang = d * STEP_DEG;
        const o = Math.max(0, 1 - Math.abs(d) * 0.85);
        const k = Math.min(1, Math.max(0, (v - (i - 0.6)) / 0.8));
        return (
          <div key={i} className="absolute left-1/2" style={{ top: `calc(50% + ${R}px)`, transform: `rotate(${ang}deg)`, opacity: o, zIndex: 10 - Math.round(Math.abs(d) * 3), pointerEvents: Math.abs(d) < 0.5 ? "auto" : "none" }}>
            <div className="absolute aspect-[16/10]" style={{ width: cw, left: -cw / 2, top: -R - (cw * 10) / 32, filter: `blur(${Math.min(6, Math.abs(d) * 5)}px)`, transform: `scale(${1 - Math.min(0.12, Math.abs(d) * 0.1)})` }}>
              <S k={k} />
            </div>
          </div>
        );
      })}
      {/* step dots */}
      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2">
        {SCREENS.map((_, i) => <span key={i} className="h-1.5 rounded-full bg-white transition-all duration-500" style={{ width: Math.round(v) === i ? 28 : 6, opacity: Math.round(v) === i ? 0.9 : 0.25 }} />)}
      </div>
    </div>
  );
}

/** One text block in the left column; brightest when centred, fading as it scrolls past. */
function Block({ f, i, children }: { f: MotionValue<number>; i: number; children: ReactNode }) {
  const o = useTransform(f, (v) => Math.max(0.12, 1 - Math.abs(v - i) * 0.9));
  return <motion.div style={{ opacity: o }} className="flex h-[34svh] flex-col justify-center md:h-[38svh]">{children}</motion.div>;
}

/**
 * Pinned stage story modelled on a product walkthrough: on the left the steps scroll through a fixed window,
 * on the right three app screens sit on a wheel that turns with the scroll, fading in and out as they pass the top.
 */
export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, SCROLL_SPRING);
  // continuous position, then eased so the wheel holds on each screen and turns between them
  const raw = useTransform(p, (v) => Math.min(STEPS.length - 1, Math.max(0, v * STEPS.length - 0.35)));
  const f = useTransform(raw, (v) => {
    const i = Math.floor(v), fr = v - i;
    const k = Math.min(1, Math.max(0, (fr - 0.2) / 0.6));
    return Math.min(STEPS.length - 1, i + k * k * (3 - 2 * k));
  });
  const colY = useTransform(f, (v) => `calc(${-v} * var(--block))`);

  return (
    <section id="how" data-tone="dark" style={{ ["--sx" as string]: "30%", ["--sy" as string]: "2%" }} className="sheen sheen-line relative bg-night text-ivory">
      <div className="wrap section text-center">
        <h2 className="heading-1 tone-dark">How it works</h2>
        <ScrollWords className="body-lead mx-auto mt-6 max-w-[560px] text-white/70" dim={0.25} text="Three moments, from the first sign that something is wrong to the moment your people know where you are." />
      </div>

      <div ref={ref} className="relative h-[360vh]">
        <div className="sticky top-0 grid h-[100svh] grid-rows-[auto_1fr] overflow-hidden md:grid-cols-[0.8fr_1.2fr] md:grid-rows-1">
          <div className="relative h-[34svh] overflow-hidden px-5 [--block:34svh] md:h-full md:px-16 md:[--block:38svh] xl:px-24">
            <motion.div style={{ y: colY }} className="md:pt-[31svh]">
              {STEPS.map((s, i) => (
                <Block key={s.n} f={f} i={i}>
                  <span className="font-mono text-sm metal-gold">{s.n}</span>
                  <h3 className="heading-2 mt-3">{s.title}</h3>
                  <p className="body-lead mt-4 max-w-[440px] text-white/60">{s.body}</p>
                </Block>
              ))}
            </motion.div>
          </div>

          <div className="relative overflow-hidden bg-[#121212]">
            <svg className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
              <polygon points="18,0 100,0 100,62 40,100 0,100 0,30" fill="#161616" />
            </svg>
            <Wheel f={f} />
          </div>
        </div>
      </div>
    </section>
  );
}
