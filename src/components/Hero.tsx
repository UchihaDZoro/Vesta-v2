import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRightIcon, NavigationArrowIcon, PauseIcon, PlayIcon, SirenIcon } from "@phosphor-icons/react";
import { EASE, Lines } from "./ui";
import { useIntroDone } from "./Intro";
import { Avatars, HATCH, IconDisc } from "./elements";
import { SCROLL_SPRING } from "./motion";
import Dashboard, { DASH_H, DASH_W } from "./Dashboard";

function useViewport() {
  const [v, setV] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const on = () => setV({ w: document.documentElement.clientWidth, h: window.innerHeight });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return v;
}

/** A floating widget: arrives after the intro, bobs, drifts with the scroll at its own depth, then clears away. */
function Float({ p, children, x, y, depth, out, delay, show }: {
  p: MotionValue<number>; children: ReactNode; x: string; y: string; depth: number; out: [number, number]; delay: number; show: boolean;
}) {
  const tx = useTransform(p, [0, 0.5], [0, out[0]]);
  const ty = useTransform(p, [0, 0.5], [0, out[1] - depth * 200]);
  const o = useTransform(p, [0.15, 0.4], [1, 0]);
  return (
    <motion.div className="absolute z-20" style={{ left: x, top: y, x: tx, y: ty, opacity: o }}>
      <motion.div initial={{ opacity: 0, y: 40, scale: 0.9 }} animate={show ? { opacity: 1, y: 0, scale: 1 } : undefined} transition={{ duration: 1.2, ease: EASE, delay }}>
        <div style={{ animation: `bob ${7 + depth * 3}s ease-in-out ${delay}s infinite` }}>{children}</div>
      </motion.div>
    </motion.div>
  );
}

const card = "rounded-[22px] border border-white/[0.07] bg-[#161616] p-4 text-left text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_40px_70px_-35px_rgba(0,0,0,1)]";

function VoiceCard() {
  const bars = [0.3, 0.55, 0.4, 0.8, 0.5, 0.35, 0.65, 0.45, 0.3];
  return (
    <div className="relative">
      <div className={`${card} w-[190px] pt-12`}>
        <span className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-[#2a2a2a] px-3 py-1 text-[12px] font-medium">Voice: calm</span>
        <div className="flex h-16 items-end gap-1.5">
          {bars.map((h, i) => (
            <span key={i} className="flex-1 origin-bottom rounded-[4px]" style={{ height: `${h * 100}%`, background: i === 3 ? "linear-gradient(#ff8a6e,#e2412b)" : "#2c2c2c", animation: `wave ${1 + (i % 3) * 0.3}s ease-in-out ${i * 0.08}s infinite` }} />
          ))}
        </div>
        <p className="mt-3 text-[12px] text-white/45">Distress detection</p>
      </div>
      <div className="absolute -left-10 -top-14"><IconDisc icon={SirenIcon} tone="coral" size={96} /></div>
    </div>
  );
}

function RiskCard() {
  const r = [0.4, 0.3, 0.45, 0.5, 0.85, 0.35, 0.55];
  const d = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <div className={`${card} w-[260px]`}>
      <p className="text-[13px] text-white/80">Route risk this week</p>
      <div className="mt-3 flex h-[120px] items-end gap-2">
        {r.map((h, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center gap-1.5">
            <div className="relative w-full flex-1 overflow-hidden rounded-[8px]" style={{ background: HATCH }}>
              <span className="absolute inset-x-0 bottom-0 rounded-[8px]" style={{ height: `${h * 100}%`, background: i === 4 ? "#f0d48f" : i === 6 ? "#5fb3ad" : "#2e2e2e" }} />
              {i === 4 && <span className="absolute left-1/2 top-1 -translate-x-1/2 rounded-full bg-white px-1.5 text-[9px] font-semibold text-black">Late</span>}
            </div>
            <span className="text-[9px] text-white/40">{d[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function JourneyCard() {
  return (
    <div className="relative">
      <div className={`${card} w-[290px]`}>
        <p className="text-[13px] text-white/80">Journey check-ins</p>
        <svg viewBox="0 0 260 90" className="mt-3 w-full" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={20 + i * 55} y1="0" x2={20 + i * 55} y2="90" stroke="#262626" strokeDasharray="2 4" />)}
          <path d="M10 70 L60 62 L115 66 L170 40 L230 30" stroke="#f0d48f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {[[10, 70], [60, 62], [115, 66], [170, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" fill="#f0d48f" />)}
        </svg>
      </div>
      <div className="absolute -bottom-6 -right-8 rounded-[16px] bg-gradient-to-b from-[#7fd3cb] to-[#2f8f88] px-4 py-3 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
        <p className="text-[11px] text-white/80">ETA</p>
        <p className="font-display text-[28px] font-medium leading-none">14 min</p>
      </div>
    </div>
  );
}

function RouteCircle() {
  return (
    <div className="grid h-[180px] w-[180px] place-items-center rounded-full bg-gradient-to-b from-[#8b7bff] to-[#5b45e0] text-center text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.35)]">
      <div>
        <NavigationArrowIcon size={22} weight="fill" className="mx-auto" />
        <p className="mt-2 font-display text-[22px] font-medium leading-tight">Safer route</p>
        <p className="mt-1 text-[12px] text-white/75">2 min longer</p>
      </div>
    </div>
  );
}

function TogetherChip() {
  return (
    <span className="flex items-center gap-3 rounded-full border border-white/10 bg-[#161616] py-2 pl-2 pr-5 text-white shadow-[0_30px_50px_-25px_rgba(0,0,0,1)]">
      <Avatars names={["S", "P", "K"]} />
      <span className="text-[14px] font-medium">Travel together</span>
    </span>
  );
}

/** Hand-drawn arrow, the kind a designer scribbles to point at something. */
function Scribble() {
  return (
    <svg width="90" height="60" viewBox="0 0 90 60" fill="none" aria-hidden>
      <path d="M84 52 C 66 18, 38 8, 8 14" stroke="#7a7a7a" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M18 4 L6 14 L19 23" stroke="#7a7a7a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Pinned opening. A tilted window of the VESTA app sits under the headline; scrolling stands it up and opens it
 * to the full screen, the floating widgets clear away at their own depths, and the brand film fades in.
 */
export default function Hero() {
  const go = useIntroDone();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const { w, h } = useViewport();
  const mobile = w < 768;

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, SCROLL_SPRING);

  const w0 = mobile ? w * 0.92 : Math.min(w * 0.54, 980);
  const h0 = mobile ? w0 * 0.9 : (w0 * DASH_H) / DASH_W;
  const top0 = mobile ? h * 0.66 : h * 0.61;
  const y0 = top0 + h0 / 2 - h / 2;
  const hEnd = mobile ? Math.min(h, w * 1.25) : h;

  const end = reduce ? 0.01 : 0.6;
  const fw = useTransform(p, [0, end], [w0, w]);
  const fh = useTransform(p, [0, end], [h0, hEnd]);
  const fy = useTransform(p, [0, end], [y0, 0]);
  const tilt = useTransform(p, [0, end * 0.8], [reduce ? 0 : 28, 0]);
  const radius = useTransform(p, [0, end], [26, 0]);
  const dashScale = useTransform([fw, fh] as MotionValue<number>[], ([a, b]: number[]) => Math.max(a / DASH_W, b / DASH_H));
  const filmO = useTransform(p, [end * 0.85, end + 0.1], [0, 1]);
  const headY = useTransform(p, [0, 0.3], [0, -h * 0.25]);
  const headO = useTransform(p, [0, 0.2], [1, 0]);
  const capO = useTransform(p, [end + 0.1, end + 0.2], [0, 1]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (paused) v.pause();
    else v.play().catch(() => {});
  }, [paused]);

  return (
    <section id="top" ref={ref} className="relative h-[300vh] overflow-x-clip bg-night" aria-label="VESTA, AI safety glasses for women">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div style={{ y: headY, opacity: headO }} className="wrap relative z-10 flex flex-col items-center pt-28 text-center md:pt-32">
          <motion.span
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1a] px-4 py-1.5"
            initial={{ opacity: 0, y: 12 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <span className="title-4 text-white/85">AI safety glasses for women</span>
          </motion.span>
          <Lines as="h1" play={go} delay={0.1} lines={["Safety you can wear."]} className="display-1 mt-6 max-w-[16ch] text-ivory" />
          <motion.p
            className="body-lead mt-5 max-w-[600px] text-white/55"
            initial={{ opacity: 0, y: 16 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, ease: EASE, delay: 0.35 }}
          >
            Glasses that read voice, movement and place to spot danger early, guide you on safer routes, and bring your people in the moment something feels wrong.
          </motion.p>
          <motion.div
            className="mt-7 flex flex-wrap justify-center gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, ease: EASE, delay: 0.5 }}
          >
            <a href="#contact" className="btn btn-lg btn-gold button-md"><span>Talk to the founders</span> <ArrowUpRightIcon size={16} weight="bold" /></a>
            <a href="#intelligence" className="btn btn-lg btn-silver button-md"><span>See the intelligence</span></a>
          </motion.div>
        </motion.div>

        {/* app window that opens into the film */}
        <div className="pointer-events-none absolute inset-0 z-[15] grid place-items-center [perspective:1400px]">
          <motion.div
            className="pointer-events-auto relative overflow-hidden bg-black will-change-transform"
            style={{ width: fw, height: fh, y: fy, rotateX: tilt, borderRadius: radius, transformOrigin: "50% 0%" }}
            initial={{ opacity: 0 }}
            animate={go ? { opacity: 1 } : undefined}
            transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
          >
            <motion.div className="absolute left-1/2 top-1/2" style={{ width: DASH_W, height: DASH_H, x: "-50%", y: "-50%", scale: dashScale }}>
              <Dashboard />
            </motion.div>
            <motion.video
              ref={video}
              style={{ opacity: filmO }}
              className="absolute inset-0 h-full w-full object-cover"
              src="/media/vesta-film.mp4"
              poster="/media/vesta-film.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="VESTA film: the glasses assemble, sense distress, read the risk and bring in trusted contacts"
            />
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10" aria-hidden />
            <motion.div style={{ opacity: capO }} className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 md:p-10">
              <span className="caption-3 metal-gold">VESTA in motion</span>
              <button type="button" onClick={() => setPaused((x) => !x)} className="glass grid h-11 w-11 place-items-center rounded-full text-ivory" aria-label={paused ? "Play film" : "Pause film"}>
                {paused ? <PlayIcon size={16} weight="fill" /> : <PauseIcon size={16} weight="fill" />}
              </button>
            </motion.div>
          </motion.div>
        </div>

        {!mobile && (
          <>
            <Float p={p} show={go} delay={0.7} depth={0.6} out={[-280, -120]} x="8%" y="36%"><VoiceCard /></Float>
            <Float p={p} show={go} delay={0.85} depth={0.9} out={[300, -140]} x="79%" y="20%"><RiskCard /></Float>
            <Float p={p} show={go} delay={1} depth={0.4} out={[-320, 120]} x="4%" y="72%"><JourneyCard /></Float>
            <Float p={p} show={go} delay={1.15} depth={1} out={[320, 140]} x="83%" y="58%"><RouteCircle /></Float>
            <Float p={p} show={go} delay={1.3} depth={0.7} out={[200, 220]} x="67%" y="93%"><TogetherChip /></Float>
            <Float p={p} show={go} delay={1.4} depth={0.5} out={[-160, 60]} x="19%" y="60%"><Scribble /></Float>
          </>
        )}
      </div>
    </section>
  );
}
