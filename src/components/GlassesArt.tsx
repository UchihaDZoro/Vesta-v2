import { motion, useReducedMotion } from "motion/react";
import { EASE } from "./ui";

/** Front view of the glasses, drawn as gold line art (viewBox 800 x 340). Coordinates are shared with the hotspots. */
export const ART_W = 800;
export const ART_H = 340;

const LENS_L = "M76 121 H366 C373 121 377 126 375 133 L361 228 C354 268 326 288 284 288 H170 C124 288 98 266 90 228 L72 133 C70 126 70 121 76 121 Z";
const LENS_R = "M724 121 H434 C427 121 423 126 425 133 L439 228 C446 268 474 288 516 288 H630 C676 288 702 266 710 228 L728 133 C730 126 730 121 724 121 Z";
const PULSE = "M60 103 H236 l8 -4 l6 8 l7 -15 l8 23 l7 -17 l6 5 H740";

export default function GlassesArt({ className = "", dark = false, delay = 0.2, pulse = true }: {
  className?: string; dark?: boolean; delay?: number; pulse?: boolean;
}) {
  const reduce = useReducedMotion();
  const draw = (d: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration: 2.2, ease: EASE, delay: delay + d }, opacity: { duration: 0.4, delay: delay + d } },
  });
  const id = dark ? "d" : "l";
  return (
    <svg viewBox={`0 0 ${ART_W} ${ART_H}`} className={className} fill="none" role="img" aria-label="Line drawing of VESTA smart glasses">
      <defs>
        <linearGradient id={`gold-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8a6a26" />
          <stop offset="0.35" stopColor="#c9a24a" />
          <stop offset="0.5" stopColor="#f0dba0" />
          <stop offset="0.65" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#8a6a26" />
        </linearGradient>
        <linearGradient id={`glass-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={dark ? "#34a39a" : "#1f6b68"} stopOpacity={dark ? 0.22 : 0.12} />
          <stop offset="1" stopColor={dark ? "#0f3a3c" : "#1f6b68"} stopOpacity={dark ? 0.05 : 0.03} />
        </linearGradient>
        <linearGradient id={`shine-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity={dark ? 0.22 : 0.75} />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`lenses-${id}`}>
          <path d={LENS_L} />
          <path d={LENS_R} />
        </clipPath>
        <filter id={`glow-${id}`} x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* soft floor shadow */}
      <motion.ellipse cx="400" cy="322" rx="300" ry="10" fill={dark ? "#000" : "#12283a"} initial={{ opacity: 0 }} animate={{ opacity: dark ? 0.35 : 0.07 }} transition={{ delay: delay + 1.2, duration: 1.2 }} style={{ filter: "blur(8px)" }} />

      {/* lens glass */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 1, duration: 1.4 }}>
        <path d={LENS_L} fill={`url(#glass-${id})`} />
        <path d={LENS_R} fill={`url(#glass-${id})`} />
      </motion.g>
      {!reduce && (
        <g clipPath={`url(#lenses-${id})`}>
          <motion.rect
            x="-200" y="60" width="120" height="320" fill={`url(#shine-${id})`}
            transform="skewX(-20)"
            initial={{ x: -200 }}
            animate={{ x: [-200, 1100] }}
            transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 4.5, delay: delay + 2.4 }}
          />
        </g>
      )}

      {/* frame */}
      <g stroke={`url(#gold-${id})`} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
        <motion.rect x="40" y="86" width="720" height="34" rx="14" fill={dark ? "rgba(255,255,255,0.03)" : "rgba(255,253,248,0.7)"} {...draw(0)} />
        <motion.path d={LENS_L} {...draw(0.25)} />
        <motion.path d={LENS_R} {...draw(0.25)} />
        <motion.path d="M376 134 C386 150 414 150 424 134" {...draw(0.5)} />
        {/* inner bevel line on each lens */}
        <motion.path d={LENS_L} transform="translate(223 204) scale(0.93) translate(-223 -204)" strokeWidth="1" strokeOpacity="0.4" {...draw(0.7)} />
        <motion.path d={LENS_R} transform="translate(577 204) scale(0.93) translate(-577 -204)" strokeWidth="1" strokeOpacity="0.4" {...draw(0.7)} />
        <motion.rect x="22" y="91" width="22" height="26" rx="6" {...draw(0.6)} />
        <motion.rect x="756" y="91" width="22" height="26" rx="6" {...draw(0.6)} />
      </g>

      {/* details: camera, mic ports, status light */}
      <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: delay + 1.5, duration: 0.8, ease: EASE }} style={{ transformOrigin: "400px 103px" }}>
        <circle cx="400" cy="103" r="10" fill={dark ? "#0b1a21" : "#12283a"} stroke={`url(#gold-${id})`} strokeWidth="1.6" />
        <circle cx="400" cy="103" r="4" fill="#34a39a" />
        <circle cx="398.5" cy="101.5" r="1.3" fill="#fff" opacity="0.9" />
      </motion.g>
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + 1.7, duration: 0.8 }} fill={dark ? "#e2c784" : "#8a6a26"} opacity="0.7">
        {[0, 1, 2].map((i) => <circle key={`ml${i}`} cx={150 + i * 7} cy="103" r="1.6" />)}
        {[0, 1, 2].map((i) => <circle key={`mr${i}`} cx={636 + i * 7} cy="103" r="1.6" />)}
      </motion.g>

      {/* the heartbeat travels along the brow */}
      {pulse && (
        <>
          <motion.path d={PULSE} stroke="#ef5b45" strokeOpacity="0.28" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: EASE, delay: delay + 1.3 }} />
          {!reduce && (
            <motion.path d={PULSE} stroke="#ef5b45" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" filter={`url(#glow-${id})`}
              initial={{ pathLength: 0.1, pathOffset: 0, opacity: 0 }}
              animate={{ pathOffset: [0, 0.95], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 2.4, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.6, delay: delay + 2.6 }} />
          )}
        </>
      )}
      {/* status light */}
      <motion.circle cx="767" cy="104" r="2.6" fill="#ef5b45"
        initial={{ opacity: 0 }} animate={reduce ? { opacity: 1 } : { opacity: [0, 1, 0.35, 1] }}
        transition={{ delay: delay + 2, duration: 2.4, repeat: reduce ? 0 : Infinity, repeatType: "mirror" }} />
    </svg>
  );
}
