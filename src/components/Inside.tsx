import { useRef } from "react";
import { AnimatePresence, motion, useTransform } from "motion/react";
import {
  ArrowsClockwiseIcon, BatteryChargingIcon, CameraIcon, CpuIcon, LightningIcon, MicrophoneIcon, PowerIcon, SirenIcon, SpeakerHighIcon,
  VibrateIcon, WaveformIcon, WifiHighIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { SPECS } from "../data/content";
import { ScrollWords } from "./ui";
import { IconTile, ShowCard, TONES, type Tone } from "./elements";
import { Scrub, useSmoothProgress, useWindow } from "./motion";
import { AreaChart, useClock, useNumber } from "./viz";

/** Both boards side by side, sliding into place with dimension callouts drawn around them. */
function Boards() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref, ["start end", "center center"]);
  const xa = useTransform(p, [0, 1], [-120, 0]);
  const xb = useTransform(p, [0, 1], [120, 0]);
  const dims = useWindow(p, 0.6, 1);
  return (
    <div ref={ref} className="w-full px-6 pb-10 md:px-12 md:pb-14">
      <div className="grid items-end gap-10 rounded-[24px] bg-[#161616] px-6 py-12 md:grid-cols-[1.6fr_1fr] md:px-12">
        <motion.figure style={{ x: xa }} className="relative">
          <img src="/media/pcb-main-top.webp" alt="Main board, 80 by 11 mm" loading="lazy" className="w-full" />
          <motion.div style={{ opacity: dims }} className="mt-4 flex items-center gap-3 font-mono text-[12px] text-white/55">
            <span className="h-px flex-1 bg-white/25" /> 80 mm <span className="h-px flex-1 bg-white/25" />
          </motion.div>
          <figcaption className="mt-3 text-left"><span className="title-4">Main board</span><span className="caption-5 block text-white/45">Processor, sensors, microphones, camera link, SOS</span></figcaption>
        </motion.figure>
        <motion.figure style={{ x: xb }} className="relative">
          <img src="/media/pcb-power-top.webp" alt="Power board, 50 by 11 mm" loading="lazy" className="w-full" />
          <motion.div style={{ opacity: dims }} className="mt-4 flex items-center gap-3 font-mono text-[12px] text-white/55">
            <span className="h-px flex-1 bg-white/25" /> 50 mm <span className="h-px flex-1 bg-white/25" />
          </motion.div>
          <figcaption className="mt-3 text-left"><span className="title-4">Power board</span><span className="caption-5 block text-white/45">Charging, protection, fuel gauge, buttons</span></figcaption>
        </motion.figure>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["11", "mm wide"], ["4", "copper layers"], ["114", "components"], ["2", "temples, one board each"]].map(([n, l]) => (
          <div key={l} className="rounded-[18px] border border-white/[0.06] px-5 py-4 text-left">
            <p className="font-display text-[clamp(2rem,3vw,2.75rem)] font-medium leading-none tracking-tight metal-silver">{n}</p>
            <p className="caption-5 mt-2 text-white/45">{l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Large tiles that run off the card edges. The real controls take turns: pressed, a haptic ripple, a caption. */
function ControlWall() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref);
  const x1 = useTransform(p, [0, 1], [60, -60]);
  const x2 = useTransform(p, [0, 1], [-60, 60]);
  const t = useClock(ref);
  const lit: { i: Icon; t: Tone; l: string; d: string }[] = [
    { i: SirenIcon, t: "coral", l: "SOS", d: "Hold to alert your circle" },
    { i: PowerIcon, t: "ink", l: "Power", d: "On, off and pairing" },
    { i: WaveformIcon, t: "violet", l: "Assistant", d: "Ask without your phone" },
    { i: SpeakerHighIcon, t: "teal", l: "Volume", d: "Up and down on the arm" },
  ];
  const active = Math.floor(t / 1.8) % 4;
  const ph = (t % 1.8) / 1.8;
  const flicker = Math.floor(t / 0.7) % 12;
  const quiet = [CpuIcon, VibrateIcon, LightningIcon, ArrowsClockwiseIcon, WifiHighIcon, CameraIcon, MicrophoneIcon];
  const Tile = ({ k, on }: { k: number; on?: (typeof lit)[number] }) => {
    const Q = quiet[k % quiet.length];
    if (!on) {
      const glow = flicker === k;
      return <span className="grid h-[104px] w-[104px] shrink-0 place-items-center rounded-[24px] bg-[#1a1a1a] transition-colors duration-700" style={{ background: glow ? "#232323" : undefined }}><Q size={30} className={`transition-colors duration-700 ${glow ? "text-white/35" : "text-white/10"}`} /></span>;
    }
    const idx = lit.indexOf(on);
    const me = idx === active;
    const press = me ? (ph < 0.12 ? 1 - ph / 0.12 * 0.08 : ph < 0.3 ? 0.92 + ((ph - 0.12) / 0.18) * 0.08 : 1) : 1;
    const [a, b] = TONES[on.t];
    return (
      <span className="relative grid h-[104px] w-[104px] shrink-0 place-items-center rounded-[24px] text-white transition-opacity duration-500"
        style={{ background: `linear-gradient(155deg, ${a}, ${b})`, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4)", opacity: me ? 1 : 0.55, transform: `scale(${press})` }} title={on.l}>
        {me && [0, 0.25].map((o) => {
          const k2 = Math.max(0, Math.min(1, (ph - 0.1 - o) / 0.6));
          return <span key={o} className="pointer-events-none absolute inset-0 rounded-[24px] border-2" style={{ borderColor: a, opacity: (1 - k2) * (k2 > 0 ? 0.8 : 0), transform: `scale(${1 + k2 * 0.35})` }} />;
        })}
        <on.i size={40} weight="fill" />
        <span className="absolute bottom-2 text-[10px] font-medium text-white/80">{on.l}</span>
      </span>
    );
  };
  return (
    <div ref={ref} className="relative w-full overflow-hidden pb-0">
      <motion.div style={{ x: x1 }} className="flex justify-center gap-3">
        {[0, 1, lit[0], 2, lit[1], 3].map((v, k) => <Tile key={k} k={k} on={typeof v === "number" ? undefined : v} />)}
      </motion.div>
      <motion.div style={{ x: x2 }} className="mt-3 flex justify-center gap-3 pb-0">
        {[4, lit[2], 5, 6, lit[3], 0].map((v, k) => <Tile key={k} k={k + 6} on={typeof v === "number" ? undefined : v} />)}
      </motion.div>
      <div className="mt-5 flex h-9 justify-center">
        <AnimatePresence mode="wait">
          <motion.span key={active} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(4px)" }} transition={{ duration: 0.35 }}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] px-4 py-2 text-[13px]">
            <VibrateIcon size={14} className="text-white/50" /> <span className="font-medium">{lit[active].l}</span><span className="text-white/45">{lit[active].d}</span>
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Widget collage for the battery. Once in view it keeps charging on a loop: ring, days of standby and the curve. */
function PowerCollage() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref, ["start end", "center center"]);
  const inV = useNumber(useWindow(p, 0.2, 0.9));
  const t = useClock(ref);
  const loop = (t % 7) / 7;
  const charge = inV < 0.99 ? inV * 0.8 : 0.2 + Math.min(1, loop / 0.85) * 0.8;
  const days = Math.min(5, Math.floor(((t % 6) / 6) * 7));
  const curve = inV < 0.99 ? inV : Math.min(1, loop / 0.85);
  const r = 16, C = 2 * Math.PI * r;
  return (
    <div ref={ref} className="relative h-[380px] w-full max-w-[520px]">
      <Scrub y={60} rotate={-3} className="absolute left-6 top-4 w-[210px]">
        <div className="flex items-center justify-between rounded-[18px] bg-[#1b1b1b] p-4 text-left">
          <span><span className="caption-5 text-white/50">Cell</span><span className="block font-display text-[26px] font-medium leading-none">250 mAh</span><span className="mt-1 block text-[11px] tabular-nums text-[#7fd3cb]">{Math.round(charge * 100)}% charged</span></span>
          <span className="relative grid h-12 w-12 place-items-center">
            <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="20" cy="20" r={r} fill="none" stroke="#2a2a2a" strokeWidth="5" />
              <circle cx="20" cy="20" r={r} fill="none" stroke="#7fd3cb" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${charge * C} ${C}`} />
            </svg>
            <LightningIcon size={14} weight="fill" className="text-[#7fd3cb]" style={{ opacity: 0.5 + Math.sin(t * 4) * 0.5 }} />
          </span>
        </div>
      </Scrub>
      <Scrub y={110} rotate={2} className="absolute right-4 top-16 w-[250px]">
        <div className="rounded-[18px] bg-[#1b1b1b] p-4 text-left">
          <p className="caption-5 text-white/50">Standby, estimate</p>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className={`grid h-8 place-items-center rounded-full text-[11px] transition-colors duration-500 ${i < days ? (i === days - 1 ? "bg-white text-black" : "bg-white/15") : i < 5 ? "bg-white/[0.04] text-white/40" : "text-white/25"}`}>{i + 1}</span>
            ))}
          </div>
          <p className="mt-3 font-display text-[22px] font-medium">3 to 5 days</p>
        </div>
      </Scrub>
      <Scrub y={160} rotate={-2} className="absolute bottom-4 left-6 w-[280px]">
        <div className="rounded-[18px] bg-white p-4 text-left text-black">
          <div className="flex items-center justify-between"><span className="text-[13px] font-semibold">Charging</span><span className="rounded-full bg-black px-2 py-0.5 text-[10px] text-white">Type C</span></div>
          <div className="mt-1"><AreaChart id="chg" light p={curve} color="#ef5b45" values={[0.08, 0.3, 0.52, 0.7, 0.84, 0.93, 0.97]} labels={["0", "20", "40", "60 min"]} unit="%" height={120} /></div>
        </div>
      </Scrub>
      <Scrub y={200} rotate={4} className="absolute bottom-10 right-10">
        <span className="relative block">
          <IconTile icon={BatteryChargingIcon} tone="teal" size={64} />
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-[#7fd3cb]" style={{ boxShadow: `0 0 0 ${4 + Math.sin(t * 3) * 3}px rgba(127,211,203,0.25)` }} />
        </span>
      </Scrub>
    </div>
  );
}

export default function Inside() {
  return (
    <section id="inside" data-tone="dark" style={{ ["--sx" as string]: "70%", ["--sy" as string]: "3%" }} className="sheen sheen-line relative bg-night text-ivory">
      <div className="wrap section flex flex-col items-center text-center">
        <Scrub y={100} scale={0.94}>
          <h2 className="heading-1 tone-dark">Inside the frame</h2>
        </Scrub>
        <ScrollWords
          className="heading-3 mt-10 max-w-[900px] text-ivory"
          dim={0.15}
          accent="metal-gold"
          text="We did not adapt a gadget. We designed *our *own *electronics, two boards about as wide as a fingernail, hidden in the temples of a normal frame."
        />
      </div>

      <div className="wrap grid grid-cols-1 gap-6 pb-24 md:grid-cols-2 md:pb-36">
        <Scrub className="md:col-span-2"><ShowCard title="Two custom boards" body="Four layer circuit boards, 11 mm wide, one in each temple."><Boards /></ShowCard></Scrub>
        <Scrub rotate={-2}><ShowCard title="Controls" body="Four physical buttons you can find without looking, and two haptic motors that answer back."><ControlWall /></ShowCard></Scrub>
        <Scrub rotate={2} className="md:mt-24"><ShowCard title="Power" body="A 250 mAh cell with a fuel gauge and Type C charging. Battery life is our current estimate."><PowerCollage /></ShowCard></Scrub>

        <Scrub className="md:col-span-2">
          <div className="rounded-[32px] border border-white/[0.06] bg-[#111111] p-8 md:p-12">
            <h3 className="heading-5">Full specification</h3>
            <dl className="mt-6 grid gap-x-12 md:grid-cols-2">
              {SPECS.map((s) => (
                <div key={s.k} className="flex gap-6 border-b border-white/[0.07] py-4">
                  <dt className="body-6 w-28 shrink-0 text-white/45">{s.k}</dt>
                  <dd className="body-6 text-white">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Scrub>
      </div>
    </section>
  );
}
