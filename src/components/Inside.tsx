import { useRef } from "react";
import { motion, useTransform } from "motion/react";
import {
  ArrowsClockwiseIcon, BatteryChargingIcon, CameraIcon, CpuIcon, LightningIcon, MicrophoneIcon, PowerIcon, SirenIcon, SpeakerHighIcon,
  VibrateIcon, WaveformIcon, WifiHighIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { SPECS } from "../data/content";
import { ScrollWords } from "./ui";
import { IconTile, ShowCard, TONES, type Tone } from "./elements";
import { Scrub, useSmoothProgress, useWindow } from "./motion";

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

/** Large tiles that run off the card edges; the real controls are lit, and the row slides with the scroll. */
function ControlWall() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref);
  const x1 = useTransform(p, [0, 1], [60, -60]);
  const x2 = useTransform(p, [0, 1], [-60, 60]);
  const lit: { i: Icon; t: Tone; l: string }[] = [
    { i: SirenIcon, t: "coral", l: "SOS" }, { i: PowerIcon, t: "ink", l: "Power" }, { i: WaveformIcon, t: "violet", l: "Assistant" }, { i: SpeakerHighIcon, t: "teal", l: "Volume" },
  ];
  const quiet = [CpuIcon, VibrateIcon, LightningIcon, ArrowsClockwiseIcon, WifiHighIcon, CameraIcon, MicrophoneIcon];
  const Tile = ({ k, on }: { k: number; on?: (typeof lit)[number] }) => {
    const Q = quiet[k % quiet.length];
    if (!on) return <span className="grid h-[104px] w-[104px] shrink-0 place-items-center rounded-[24px] bg-[#1a1a1a]"><Q size={30} className="text-white/10" /></span>;
    const [a, b] = TONES[on.t];
    return (
      <span className="relative grid h-[104px] w-[104px] shrink-0 place-items-center rounded-[24px] text-white" style={{ background: `linear-gradient(155deg, ${a}, ${b})`, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4)" }} title={on.l}>
        <on.i size={40} weight="fill" />
        <span className="absolute bottom-2 text-[10px] font-medium text-white/80">{on.l}</span>
      </span>
    );
  };
  return (
    <div ref={ref} className="w-full overflow-hidden pb-0">
      <motion.div style={{ x: x1 }} className="flex justify-center gap-3">
        {[0, 1, lit[0], 2, lit[1], 3].map((v, k) => <Tile key={k} k={k} on={typeof v === "number" ? undefined : v} />)}
      </motion.div>
      <motion.div style={{ x: x2 }} className="mt-3 flex justify-center gap-3 pb-0">
        {[4, lit[2], 5, 6, lit[3], 0].map((v, k) => <Tile key={k} k={k + 3} on={typeof v === "number" ? undefined : v} />)}
      </motion.div>
    </div>
  );
}

/** Widget collage for the battery: capacity ring, a charge curve on a light card, and the standby estimate. */
function PowerCollage() {
  const ref = useRef<HTMLDivElement>(null);
  const p = useSmoothProgress(ref, ["start end", "center center"]);
  const ring = useWindow(p, 0.2, 0.9);
  const curve = useWindow(p, 0.35, 1);
  return (
    <div ref={ref} className="relative h-[380px] w-full max-w-[520px]">
      <Scrub y={60} rotate={-3} className="absolute left-6 top-4 w-[200px]">
        <div className="flex items-center justify-between rounded-[18px] bg-[#1b1b1b] p-4 text-left">
          <span><span className="caption-5 text-white/50">Cell</span><span className="block font-display text-[26px] font-medium leading-none">250 mAh</span></span>
          <svg viewBox="0 0 40 40" className="h-11 w-11 -rotate-90" aria-hidden>
            <circle cx="20" cy="20" r="16" fill="none" stroke="#2a2a2a" strokeWidth="5" />
            <motion.circle cx="20" cy="20" r="16" fill="none" stroke="#7fd3cb" strokeWidth="5" strokeLinecap="round" style={{ pathLength: useTransform(ring, [0, 1], [0, 0.8]) }} />
          </svg>
        </div>
      </Scrub>
      <Scrub y={110} rotate={2} className="absolute right-4 top-16 w-[250px]">
        <div className="rounded-[18px] bg-[#1b1b1b] p-4 text-left">
          <p className="caption-5 text-white/50">Standby, estimate</p>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className={`grid h-8 place-items-center rounded-full text-[11px] ${i < 5 ? (i === 0 || i === 4 ? "bg-white text-black" : "bg-white/15") : "text-white/30"}`}>{i + 1}</span>
            ))}
          </div>
          <p className="mt-3 font-display text-[22px] font-medium">3 to 5 days</p>
        </div>
      </Scrub>
      <Scrub y={160} rotate={-2} className="absolute bottom-6 left-10 w-[230px]">
        <div className="rounded-[18px] bg-white p-4 text-left text-black">
          <div className="flex items-center justify-between"><span className="text-[13px] font-semibold">Charging</span><span className="rounded-full bg-black px-2 py-0.5 text-[10px] text-white">Type C</span></div>
          <svg viewBox="0 0 200 80" className="mt-2 w-full" aria-hidden>
            {[20, 40, 60].map((y) => <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="#eee" />)}
            <motion.path d="M0 72 C 40 60, 70 30, 110 20 S 170 12, 200 10" stroke="#ef5b45" strokeWidth="3" fill="none" strokeLinecap="round" style={{ pathLength: curve }} />
          </svg>
        </div>
      </Scrub>
      <Scrub y={200} rotate={4} className="absolute bottom-10 right-10">
        <IconTile icon={BatteryChargingIcon} tone="teal" size={64} />
      </Scrub>
    </div>
  );
}

export default function Inside() {
  return (
    <section id="inside" data-tone="dark" className="relative bg-night text-ivory">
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
