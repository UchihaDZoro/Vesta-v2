import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRightIcon, PauseIcon, PlayIcon, SirenIcon } from "@phosphor-icons/react";
import { EASE, Lines } from "./ui";
import { useIntroDone } from "./Intro";
import { AlertFragment, BatteryFragment, ContactsFragment, FallFragment, IconDisc, MapFragment } from "./elements";

function useViewport() {
  const [v, setV] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const on = () => setV({ w: window.innerWidth, h: window.innerHeight });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return v;
}

/** A floating fragment: drifts in after the intro, bobs gently, and flies outward as the film opens. */
function Float({ p, children, x, y, dx, dy, delay, show, className = "" }: {
  p: MotionValue<number>; children: ReactNode; x: string; y: string; dx: number; dy: number; delay: number; show: boolean; className?: string;
}) {
  const tx = useTransform(p, [0, 0.45], [0, dx]);
  const ty = useTransform(p, [0, 0.45], [0, dy]);
  const o = useTransform(p, [0.12, 0.38], [1, 0]);
  return (
    <motion.div className={`absolute z-20 ${className}`} style={{ left: x, top: y, x: tx, y: ty, opacity: o }}>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.92 }}
        animate={show ? { opacity: 1, y: 0, scale: 1 } : undefined}
        transition={{ duration: 1, ease: EASE, delay }}
      >
        <div style={{ animation: `bob ${6 + delay * 3}s ease-in-out ${delay}s infinite` }}>{children}</div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Pinned opening. The film starts as a tilted window under the headline; scrolling stands it up and
 * opens it to the full screen while the product fragments fly outward. Then the page moves on.
 */
export default function Hero() {
  const go = useIntroDone();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const { w, h } = useViewport();
  const mobile = w < 768;

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // geometry of the film window at rest, in px
  const w0 = mobile ? w * 0.9 : Math.min(w * 0.5, 900);
  const h0 = mobile ? w0 * 0.75 : (w0 * 9) / 16;
  const top0 = mobile ? h * 0.72 : h * 0.6;
  const y0 = top0 + h0 / 2 - h / 2;

  const end = reduce ? 0.01 : 0.72;
  const fw = useTransform(p, [0, end], [w0, w]);
  const fh = useTransform(p, [0, end], [h0, mobile ? Math.min(h, w * 1.25) : h]);
  const fy = useTransform(p, [0, end], [y0, 0]);
  const tilt = useTransform(p, [0, end * 0.7], [reduce ? 0 : 22, 0]);
  const radius = useTransform(p, [0, end], [28, 0]);
  const headY = useTransform(p, [0, 0.3], [0, -h * 0.22]);
  const headO = useTransform(p, [0, 0.22], [1, 0]);
  const capO = useTransform(p, [end, Math.min(1, end + 0.08)], [0, 1]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (paused) v.pause();
    else v.play().catch(() => {});
  }, [paused]);

  return (
    <section id="top" ref={ref} className="relative h-[260vh] bg-night" aria-label="VESTA, AI smart glasses for women's safety">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* headline */}
        <motion.div style={{ y: headY, opacity: headO }} className="wrap relative z-10 flex flex-col items-center pt-28 text-center md:pt-32">
          <motion.span
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5"
            initial={{ opacity: 0, y: 12 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-coral" />
            <span className="title-4 text-ivory/80">AI smart glasses for women's safety</span>
          </motion.span>
          <Lines as="h1" play={go} delay={0.1} lines={["Safety you can wear."]} className="display-1 mt-6 max-w-[16ch] text-ivory" />
          <motion.p
            className="body-lead mt-5 max-w-[560px] text-ivory/55"
            initial={{ opacity: 0, y: 16 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
          >
            One press, or a sudden fall, alerts the people you trust with your live location and starts recording evidence.
          </motion.p>
          <motion.div
            className="mt-7 flex flex-wrap justify-center gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={go ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
          >
            <a href="#contact" className="btn btn-lg btn-gold button-md">Talk to the founders <ArrowUpRightIcon size={16} weight="bold" /></a>
            <a href="#product" className="btn btn-lg btn-ghost button-md">Explore the product</a>
          </motion.div>
        </motion.div>

        {/* film window */}
        <div className="pointer-events-none absolute inset-0 z-[15] grid place-items-center [perspective:1600px]">
          <motion.div
            className="pointer-events-auto relative overflow-hidden bg-black will-change-transform"
            style={{ width: fw, height: fh, y: fy, rotateX: tilt, borderRadius: radius, transformOrigin: "50% 100%" }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={go ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 1.2, ease: EASE, delay: 0.25 }}
          >
            <video
              ref={video}
              className="absolute inset-0 h-full w-full object-cover"
              src="/media/vesta-film.mp4"
              poster="/media/vesta-film.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="VESTA film: the glasses assemble, then one press alerts trusted contacts, shares location and records evidence"
            />
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10" aria-hidden />
            <motion.div style={{ opacity: capO }} className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 md:p-10">
              <span className="caption-3 text-gold-light">VESTA in motion</span>
              <button
                type="button"
                onClick={() => setPaused((x) => !x)}
                className="glass grid h-11 w-11 place-items-center rounded-full text-ivory"
                aria-label={paused ? "Play film" : "Pause film"}
              >
                {paused ? <PlayIcon size={16} weight="fill" /> : <PauseIcon size={16} weight="fill" />}
              </button>
            </motion.div>
          </motion.div>
        </div>

        {/* product fragments around the window */}
        {!mobile && (
          <>
            <Float p={p} show={go} delay={0.6} x="6%" y="20%" dx={-260} dy={-140}><IconDisc icon={SirenIcon} tone="coral" size={128} /></Float>
            <Float p={p} show={go} delay={0.75} x="8%" y="52%" dx={-320} dy={60}><BatteryFragment /></Float>
            <Float p={p} show={go} delay={0.9} x="78%" y="18%" dx={300} dy={-160}><MapFragment /></Float>
            <Float p={p} show={go} delay={1.05} x="72%" y="60%" dx={340} dy={80}><AlertFragment /></Float>
            <Float p={p} show={go} delay={1.2} x="64%" y="86%" dx={200} dy={200}><ContactsFragment /></Float>
            <Float p={p} show={go} delay={1.35} x="18%" y="84%" dx={-240} dy={200}><FallFragment /></Float>
          </>
        )}
      </div>
    </section>
  );
}
