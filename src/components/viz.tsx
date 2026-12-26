/**
 * Data visuals shared by the site and the offline film. Every component is a pure function of a progress
 * number p (0..1) or a time t, so the film can render them frame by frame and the site can drive them from scroll.
 */
import { memo, useEffect, useMemo, useState, type ReactNode, type RefObject } from "react";
import { useMotionValueEvent, type MotionValue } from "motion/react";

/** Subscribe a component to a motion value as a plain number. */
export function useNumber(mv: MotionValue<number>) {
  const [v, setV] = useState(mv.get());
  useMotionValueEvent(mv, "change", setV);
  return v;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const win = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];

/** Smooth path through points (Catmull-Rom converted to cubic Bezier). */
export function smoothPath(pts: Pt[]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** Point at fraction f along a polyline. */
function along(pts: Pt[], f: number): Pt {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = clamp(f) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) { const k = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
    d -= seg[i];
  }
  return pts[pts.length - 1];
}

// ---------------------------------------------------------------- city map

const MW = 1000, MH = 560, NX = 17, NY = 10;

/** Risk field over the map: high through the middle, low along the south and east edges. */
function risk(x: number, y: number) {
  const a = Math.exp(-(((x - 470) / 210) ** 2 + ((y - 250) / 150) ** 2));
  const b = Math.exp(-(((x - 760) / 130) ** 2 + ((y - 150) / 90) ** 2)) * 0.7;
  const c = Math.exp(-(((x - 150) / 140) ** 2 + ((y - 120) / 100) ** 2)) * 0.6;
  return a + b + c - 0.35;
}

function buildCity() {
  const r = rng(7);
  const nodes: Pt[][] = [];
  for (let j = 0; j < NY; j++) {
    nodes[j] = [];
    for (let i = 0; i < NX; i++) {
      const u = i / (NX - 1), v = j / (NY - 1);
      const x = -40 + u * (MW + 80) + Math.sin(v * 3.2 + u * 1.3) * 22 + (r() - 0.5) * 10;
      const y = -30 + v * (MH + 60) + Math.sin(u * 4.1) * 18 + (r() - 0.5) * 10;
      nodes[j][i] = [x, y];
    }
  }
  const blocks: { pts: Pt[]; fill: string; park: boolean }[] = [];
  for (let j = 0; j < NY - 1; j++) {
    for (let i = 0; i < NX - 1; i++) {
      const q = [nodes[j][i], nodes[j][i + 1], nodes[j + 1][i + 1], nodes[j + 1][i]];
      const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4;
      const inset = (k: number) => q.map((p) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k] as Pt);
      const park = r() < 0.07;
      const rv = risk(cx, cy);
      const fill = park ? "#16241d" : rv > 0.25 ? "#2a1a1a" : rv < -0.2 ? "#142124" : "#18191c";
      if (!park && r() < 0.55) {
        // split into two lots along the longer side
        const b = inset(0.8);
        const m1: Pt = [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2];
        const m2: Pt = [(b[3][0] + b[2][0]) / 2, (b[3][1] + b[2][1]) / 2];
        const g = 2;
        blocks.push({ pts: [b[0], [m1[0] - g, m1[1]], [m2[0] - g, m2[1]], b[3]], fill, park });
        blocks.push({ pts: [[m1[0] + g, m1[1]], b[1], b[2], [m2[0] + g, m2[1]]], fill, park });
      } else blocks.push({ pts: inset(park ? 0.84 : 0.8), fill, park });
    }
  }
  return { nodes, blocks };
}

/** Night-mode street map, procedurally drawn: warped grid streets, lots, parks, a river and arterials. */
export const CityMap = memo(function CityMap() {
  const { nodes, blocks } = useMemo(buildCity, []);
  const row = (j: number) => smoothPath(nodes[j]);
  const col = (i: number) => smoothPath(nodes.map((r) => r[i]));
  return (
    <g>
      <rect width={MW} height={MH} fill="#24272b" />
      {blocks.map((b, k) => <polygon key={k} points={b.pts.map((p) => p.join(",")).join(" ")} fill={b.fill} />)}
      {blocks.filter((b) => b.park).map((b, k) => {
        const [x, y] = b.pts[0];
        return <g key={`t${k}`} fill="#1f3328">{[0, 1, 2, 3].map((n) => <circle key={n} cx={x + 14 + (n % 2) * 16} cy={y + 12 + Math.floor(n / 2) * 14} r={4} />)}</g>;
      })}
      {/* river */}
      <path d="M-20 470 C 180 430, 260 520, 420 500 S 700 400, 1020 430" stroke="#0f1c25" strokeWidth={34} fill="none" />
      <path d="M-20 470 C 180 430, 260 520, 420 500 S 700 400, 1020 430" stroke="#16283a" strokeWidth={2} fill="none" strokeDasharray="1 7" />
      {/* arterials */}
      <g stroke="#33373d" fill="none" strokeLinecap="round">
        <path d={row(5)} strokeWidth={7} />
        <path d={col(8)} strokeWidth={7} />
        <path d={col(3)} strokeWidth={5} />
        <path d={row(2)} strokeWidth={5} />
      </g>
      <g fill="#6c7179" fontSize={10} fontFamily="Geist Variable, sans-serif" letterSpacing={0.4}>
        <path id="lbl-r5" d={row(5)} fill="none" />
        <path id="lbl-c8" d={col(8)} fill="none" />
        <text dy={-6}><textPath href="#lbl-r5" startOffset="8%">Station Road</textPath></text>
        <text dy={-6}><textPath href="#lbl-c8" startOffset="12%">Lake View Road</textPath></text>
      </g>
      <g fill="#80858d" fontSize={11} fontFamily="Geist Variable, sans-serif" letterSpacing={3}>
        <text x={120} y={200}>OLD TOWN</text>
        <text x={640} y={340}>LAKESIDE</text>
        <text x={420} y={90}>MARKET</text>
      </g>
    </g>
  );
});

/** The two routes, as node walks along the street grid so they follow real roads. */
function useRoutes() {
  return useMemo(() => {
    const { nodes } = buildCity();
    const n = (i: number, j: number) => nodes[j][i];
    const fast: Pt[] = [n(2, 7), n(5, 7), n(5, 5), n(8, 5), n(8, 3), n(11, 3), n(11, 2), n(14, 2)];
    const safe: Pt[] = [n(2, 7), n(2, 8), n(9, 8), n(12, 8), n(12, 6), n(15, 6), n(15, 2), n(14, 2)];
    return { fast, safe };
  }, []);
}

function poly(pts: Pt[]) { return pts.map((p) => p.join(",")).join(" "); }

/** Map with the usual route (through higher risk) and the safer route, drawn by p, with a traveller on the safer one. */
export function RouteMap({ p, className = "", tags = true }: { p: number; className?: string; tags?: boolean }) {
  const { fast, safe } = useRoutes();
  const a = ease(win(p, 0.05, 0.45));
  const b = ease(win(p, 0.3, 0.75));
  const dot = along(safe, ease(win(p, 0.7, 1)));
  const tagA = win(p, 0.4, 0.5), tagB = win(p, 0.7, 0.8);
  const ma = along(fast, 0.5), mb = along(safe, 0.62);
  const end = safe[safe.length - 1];
  return (
    <svg viewBox={`0 0 ${MW} ${MH}`} className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <CityMap />
      <polyline points={poly(fast)} fill="none" stroke="#ef5b45" strokeOpacity={0.75} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round"
        pathLength={1} strokeDasharray={`${a} 1`} />
      <polyline points={poly(safe)} fill="none" stroke="#0b0b0b" strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${b} 1`} />
      <polyline points={poly(safe)} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${b} 1`} />
      {/* start and destination */}
      <circle cx={safe[0][0]} cy={safe[0][1]} r={9} fill="#ffffff" stroke="#0b0b0b" strokeWidth={4} />
      <g transform={`translate(${end[0]} ${end[1]})`}>
        <circle r={16} fill="#5fb3ad" opacity={0.25} />
        <circle r={9} fill="#5fb3ad" stroke="#ffffff" strokeWidth={4} />
      </g>
      {p > 0.7 && (
        <g transform={`translate(${dot[0]} ${dot[1]})`}>
          <circle r={20} fill="#ffffff" opacity={0.14} />
          <circle r={8} fill="#ffffff" stroke="#0b0b0b" strokeWidth={3} />
        </g>
      )}
      {tags && (
        <>
          <MapTag x={ma[0]} y={ma[1] - 30} o={tagA} tone="risk">12 min · higher risk</MapTag>
          <MapTag x={mb[0]} y={mb[1] + 34} o={tagB} tone="safe">14 min · safer route</MapTag>
          <MapTag x={end[0] - 10} y={end[1] - 34} o={win(p, 0.15, 0.25)} tone="plain">Home</MapTag>
        </>
      )}
    </svg>
  );
}

function MapTag({ x, y, o, tone, children }: { x: number; y: number; o: number; tone: "risk" | "safe" | "plain"; children: ReactNode }) {
  const w = String(children).length * 7.4 + 30;
  const bg = tone === "safe" ? "#ffffff" : "#0b0b0b";
  const fg = tone === "safe" ? "#0b0b0b" : "#ffffff";
  return (
    <g transform={`translate(${x - w / 2} ${y - 15 + (1 - o) * 8})`} opacity={o}>
      <rect width={w} height={30} rx={15} fill={bg} stroke="rgba(255,255,255,0.14)" />
      {tone !== "plain" && <circle cx={15} cy={15} r={4} fill={tone === "risk" ? "#ef5b45" : "#2f8f88"} />}
      <text x={tone === "plain" ? w / 2 : 26} y={19.5} fontSize={12.5} fontWeight={600} fill={fg} fontFamily="Geist Variable, sans-serif" textAnchor={tone === "plain" ? "middle" : "start"}>{children}</text>
    </g>
  );
}

// ---------------------------------------------------------------- area chart

/**
 * Area chart with gridlines, axis labels and a marker that rides the leading edge as p reveals it.
 * Values are 0..1. light=true for white cards.
 */
export function AreaChart({ p, values, labels, color = "#f0d48f", light = false, unit = "", id, height = 150, yLabels }: {
  p: number; values: number[]; labels: string[]; color?: string; light?: boolean; unit?: string; id: string; height?: number; yLabels?: string[];
}) {
  const W = 320, H = height, L = 30, B = 22, T = 26;
  const pts: Pt[] = values.map((v, i) => [L + (i / (values.length - 1)) * (W - L - 6), T + (1 - v) * (H - T - B)]);
  const d = smoothPath(pts);
  const reveal = ease(p);
  const xEdge = L + reveal * (W - L - 6);
  // marker sits on the curve at the reveal edge (linear interpolation between points is close enough)
  const fi = reveal * (values.length - 1);
  const i0 = Math.floor(fi), i1 = Math.min(values.length - 1, i0 + 1);
  const v = values[i0] + (values[i1] - values[i0]) * (fi - i0);
  const my = T + (1 - v) * (H - T - B);
  const grid = light ? "#ececef" : "#232323";
  const txt = light ? "#9a9aa2" : "#5f5f5f";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={light ? 0.22 : 0.28} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <clipPath id={`${id}-c`}><rect x={0} y={0} width={xEdge} height={H} /></clipPath>
      </defs>
      {(yLabels ?? ["100", "50", "0"]).map((l, k, arr) => {
        const y = T + (k / (arr.length - 1)) * (H - T - B);
        return (
          <g key={l}>
            <line x1={L} x2={W} y1={y} y2={y} stroke={grid} strokeDasharray="3 4" />
            <text x={0} y={y + 3.5} fontSize={9.5} fill={txt} fontFamily="Geist Variable, sans-serif">{l}</text>
          </g>
        );
      })}
      {labels.map((l, i) => (
        <text key={l} x={L + (i / (labels.length - 1)) * (W - L - 6)} y={H - 4} fontSize={9.5} fill={txt} textAnchor="middle" fontFamily="Geist Variable, sans-serif">{l}</text>
      ))}
      <g clipPath={`url(#${id}-c)`}>
        <path d={`${d} L${pts[pts.length - 1][0]} ${H - B} L${L} ${H - B} Z`} fill={`url(#${id}-f)`} />
        <path d={d} stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      </g>
      {p > 0.02 && (
        <g>
          <line x1={xEdge} x2={xEdge} y1={my} y2={H - B} stroke={color} strokeOpacity={0.5} strokeDasharray="2 3" />
          <circle cx={xEdge} cy={my} r={5} fill={light ? "#fff" : "#0b0b0b"} stroke={color} strokeWidth={2.5} />
          <g transform={`translate(${Math.min(W - 54, Math.max(L, xEdge - 24))} ${Math.max(2, my - 28)})`}>
            <rect width={48} height={20} rx={10} fill={light ? "#0b0b0b" : "#ffffff"} />
            <text x={24} y={14} fontSize={10.5} fontWeight={600} textAnchor="middle" fill={light ? "#fff" : "#0b0b0b"} fontFamily="Geist Variable, sans-serif">{Math.round(v * 100)}{unit}</text>
          </g>
        </g>
      )}
    </svg>
  );
}

// ---------------------------------------------------------------- risk ring

const RING = [
  { label: "Location", a: ["#7fd3cb", "#2f8f88"] },
  { label: "Movement", a: ["#ff8a6e", "#e2412b"] },
  { label: "Physiological", a: ["#a89bff", "#5b45e0"] },
  { label: "Context", a: ["#f6dea0", "#b8913f"] },
];

/** Four signals as thin gradient arcs inside a tick dial, with an orbit carrying labels. p draws it in. */
export function RiskRing({ p, id = "rr", center = "Risk picture", active, spin = 0, sub }: { p: number; id?: string; center?: string; active?: number; spin?: number; sub?: string }) {
  const cx = 160, cy = 160;
  const arc = (r: number, a0: number, a1: number) => {
    const s = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], e = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    return `M${s[0]} ${s[1]} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${e[0]} ${e[1]}`;
  };
  const gap = 0.07;
  const ticks = 90;
  const lit = Math.round(ease(win(p, 0, 0.8)) * ticks);
  return (
    <svg viewBox="0 0 320 320" className="h-full w-full" aria-hidden>
      <defs>
        {RING.map((r, i) => (
          <linearGradient key={i} id={`${id}${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={r.a[0]} /><stop offset="1" stopColor={r.a[1]} /></linearGradient>
        ))}
        <path id={`${id}-orbit`} d={`M${cx} ${cy} m -146 0 a 146 146 0 1 1 292 0 a 146 146 0 1 1 -292 0`} />
      </defs>
      {/* orbit with labels and node dots */}
      <g transform={`rotate(${spin} ${cx} ${cy})`}>
      <circle cx={cx} cy={cy} r={146} fill="none" stroke="#262626" />
      {RING.map((r, i) => {
        const a = -Math.PI / 2 + (i + 0.5) * (Math.PI / 2);
        return <circle key={r.label} cx={cx + 146 * Math.cos(a)} cy={cy + 146 * Math.sin(a)} r={3.5} fill="#0f0f0f" stroke="#7a7a7a" strokeWidth={1.4} />;
      })}
      <text fontSize={11.5} fill="#8d8d8d" letterSpacing={1.2} fontFamily="Geist Variable, sans-serif">
        {RING.map((r, i) => <textPath key={r.label} href={`#${id}-orbit`} startOffset={`${3 + i * 25}%`} fill={active === i ? "#ffffff" : undefined}>{r.label}</textPath>)}
      </text>
      </g>
      {/* tick dial */}
      {Array.from({ length: ticks }, (_, k) => {
        const a = -Math.PI / 2 + (k / ticks) * Math.PI * 2;
        const long = k % 5 === 0;
        const r1 = 124, r2 = long ? 132 : 129;
        return <line key={k} x1={cx + r1 * Math.cos(a)} y1={cy + r1 * Math.sin(a)} x2={cx + r2 * Math.cos(a)} y2={cy + r2 * Math.sin(a)} stroke={k < lit ? "#d9d9d9" : "#2c2c2c"} strokeWidth={long ? 1.6 : 1} />;
      })}
      {/* signal arcs */}
      <circle cx={cx} cy={cy} r={104} fill="none" stroke="#1b1b1b" strokeWidth={12} />
      {RING.map((r, i) => {
        const a0 = -Math.PI / 2 + i * (Math.PI / 2) + gap;
        const span = Math.PI / 2 - gap * 2;
        const k = ease(win(p, 0.1 + i * 0.12, 0.55 + i * 0.12));
        if (k <= 0) return null;
        const on = active === undefined || active === i;
        return <path key={r.label} d={arc(104, a0, a0 + span * k)} stroke={`url(#${id}${i})`} strokeWidth={on ? 14 : 10} strokeLinecap="round" fill="none" opacity={on ? 1 : 0.32} style={{ transition: "opacity .6s, stroke-width .6s" }} />;
      })}
      <circle cx={cx} cy={cy} r={84} fill="none" stroke="#1f1f1f" />
      <circle cx={cx} cy={cy} r={66} fill="none" stroke="#1a1a1a" strokeDasharray="2 5" />
      <g transform={`translate(${cx} ${cy})`}>
        <rect x={-66} y={sub ? -30 : -22} width={132} height={sub ? 60 : 44} rx={sub ? 24 : 22} fill="#1a1a1a" stroke="rgba(255,255,255,0.1)" />
        <text y={sub ? -2 : 6} textAnchor="middle" fontSize={15} fontWeight={600} fill="#fff" fontFamily="Geist Variable, sans-serif">{center}</text>
        {sub && <text y={18} textAnchor="middle" fontSize={11.5} fill="#9a9a9a" fontFamily="Geist Variable, sans-serif">{sub}</text>}
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------- waveform

/** Voice waveform at time t; spike widens the hot band. */
export function waveHeights(n: number, t: number, spike = 0) {
  return Array.from({ length: n }, (_, i) => {
    const base = 0.18 + Math.abs(Math.sin(i * 0.9 + t * 3.1) * Math.cos(i * 0.37 - t * 1.7)) * 0.55;
    const hot = Math.exp(-(((i - n * 0.62) / (n * 0.08)) ** 2)) * spike;
    return Math.min(1, base + hot * 0.6);
  });
}

/** 0..1 over `ms` once `on` turns true; for visuals that should draw in once rather than with the scroll. */
export function useTween(on: boolean, ms = 1600, delay = 0) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      setV(k);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, ms, delay]);
  return v;
}

/** Seconds since the element came into view; frozen while it is off screen so idle loops cost nothing. */
export function useClock(ref: RefObject<Element | null>) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0, on = false, last = 0, acc = 0;
    const tick = (now: number) => {
      if (!on) return;
      acc += Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      setT(acc);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; last = performance.now(); raf = requestAnimationFrame(tick); }
      else if (!e.isIntersecting) { on = false; cancelAnimationFrame(raf); }
    });
    io.observe(el);
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); };
  }, [ref]);
  return t;
}
