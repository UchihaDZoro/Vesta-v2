import { useRef } from "react";
import routes from "../data/mapRoutes.json";
import { ease, useClock, win } from "./viz";

type Pt = [number, number];
const FAST = routes.fast as Pt[];
const SAFE = routes.safe as Pt[];
const MW = routes.w, MH = routes.h;
/** The map spans 0.024 degrees of longitude at 28.63 N, about 2.35 km across its 1600 units. */
const M_PER_UNIT = 2345 / 1600;

function cumulative(pts: Pt[]) {
  const c = [0];
  for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return c;
}
const CF = cumulative(FAST), CS = cumulative(SAFE);

/** Position and heading at fraction f along a route. */
function at(pts: Pt[], c: number[], f: number): [number, number, number] {
  const d = Math.min(1, Math.max(0, f)) * c[c.length - 1];
  let i = 1;
  while (i < c.length - 1 && c[i] < d) i++;
  const k = (d - c[i - 1]) / Math.max(0.001, c[i] - c[i - 1]);
  const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
  return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI];
}
const line = (pts: Pt[]) => pts.map((p) => p.join(",")).join(" ");

/**
 * Night navigation map of a real place (Connaught Place, New Delhi; street data from OpenStreetMap).
 * p draws both routes in; once drawn, a navigation arrow travels the safer route on a loop and the
 * lanes on the direct route pulse as higher risk.
 */
export default function NavMap({ p, className = "", tilt = false, time, legend = true }: { p: number; className?: string; tilt?: boolean; time?: number; legend?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useClock(ref);
  const t = time ?? live;
  const a = ease(win(p, 0.05, 0.5)), b = ease(win(p, 0.3, 0.8));
  const loop = (t % 9) / 9;
  const [nx, ny, nh] = at(SAFE, CS, ease(Math.min(1, loop * 1.08)));
  const zones = [0.28, 0.52, 0.78].map((f) => at(FAST, CF, f));
  const pulse = (o: number) => 0.5 + 0.5 * Math.sin(t * 2.2 + o);
  const tagF = at(FAST, CF, 0.62), tagS = at(SAFE, CS, 0.4);
  const end = SAFE[SAFE.length - 1], start = SAFE[0];
  return (
    <div ref={ref} className={`relative overflow-hidden bg-[#151c24] ${className}`}>
      <div className="absolute inset-0" style={tilt ? { transform: "perspective(1400px) rotateX(28deg) scale(1.25)", transformOrigin: "50% 70%" } : undefined}>
        <img src="/media/map-cp.webp" alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <svg viewBox={`0 0 ${MW} ${MH}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <radialGradient id="nm-risk"><stop offset="0" stopColor="#ff4f6d" stopOpacity="0.45" /><stop offset="1" stopColor="#ff4f6d" stopOpacity="0" /></radialGradient>
            <filter id="nm-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
          </defs>
          {zones.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={70 + pulse(i) * 18} fill="url(#nm-risk)" opacity={a} />)}
          {/* direct route through quieter lanes */}
          <polyline points={line(FAST)} fill="none" stroke="#ff5c8a" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${a} 1`} opacity={0.9} />
          <polyline points={line(FAST)} fill="none" stroke="#151c24" strokeWidth={3} strokeLinecap="round" strokeDasharray="0.012 0.018" pathLength={1} opacity={a > 0.98 ? 1 : 0} />
          {/* safer route along main roads */}
          <polyline points={line(SAFE)} fill="none" stroke="#3aa8ff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${b} 1`} filter="url(#nm-glow)" opacity={0.55} />
          <polyline points={line(SAFE)} fill="none" stroke="#5cbcff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${b} 1`} />
          <circle cx={start[0]} cy={start[1]} r={10} fill="#ffffff" stroke="#151c24" strokeWidth={4} />
          <g transform={`translate(${end[0]} ${end[1]})`}>
            <circle r={22 + pulse(2) * 8} fill="#5cbcff" opacity={0.18} />
            <circle r={11} fill="#5cbcff" stroke="#ffffff" strokeWidth={4} />
          </g>
          {b > 0.98 && (
            <g transform={`translate(${nx} ${ny}) rotate(${nh + 90})`}>
              <circle r={26} fill="#5cbcff" opacity={0.22} />
              <path d="M0 -17 L13 14 L0 7 L-13 14 Z" fill="#ffffff" stroke="#1a6fd0" strokeWidth={2.5} strokeLinejoin="round" />
            </g>
          )}
          <Tag x={tagF[0]} y={tagF[1] - 34} o={win(p, 0.45, 0.6)} risk>{`${Math.round((routes.fastLen * M_PER_UNIT) / 80)} min walk · quiet lanes`}</Tag>
          <Tag x={tagS[0]} y={tagS[1] - 34} o={win(p, 0.75, 0.9)}>{`${Math.round((routes.safeLen * M_PER_UNIT) / 80)} min walk · main roads`}</Tag>
        </svg>
      </div>
      {legend && <span className="absolute bottom-2 right-3 text-[10px] text-white/35">© OpenStreetMap contributors</span>}
    </div>
  );
}

function Tag({ x, y, o, risk, children }: { x: number; y: number; o: number; risk?: boolean; children: string }) {
  const w = children.length * 8.6 + 40;
  return (
    <g transform={`translate(${x - w / 2} ${y - 17 + (1 - o) * 10})`} opacity={o}>
      <rect width={w} height={34} rx={17} fill={risk ? "#0e1217" : "#ffffff"} stroke="rgba(255,255,255,0.15)" />
      <circle cx={18} cy={17} r={5} fill={risk ? "#ff5c8a" : "#3aa8ff"} />
      <text x={30} y={22} fontSize={14.5} fontWeight={600} fill={risk ? "#fff" : "#0b0b0b"} fontFamily="Geist Variable, sans-serif">{children}</text>
    </g>
  );
}
