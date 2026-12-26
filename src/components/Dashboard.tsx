import { BatteryHighIcon, BellSimpleIcon, CaretRightIcon, MapPinIcon, NavigationArrowIcon, ShieldCheckIcon, UsersThreeIcon, WarningIcon } from "@phosphor-icons/react";
import { Avatars, HATCH, IconTile } from "./elements";

/** Illustration of the VESTA companion app: a dashboard at a fixed 1280 x 760 canvas, scaled by its frame. */
export const DASH_W = 1280;
export const DASH_H = 760;

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[22px] border border-white/[0.06] bg-[#151515] p-5 ${className}`}>{children}</div>;
}

const HOURS = ["6p", "7p", "8p", "9p", "10p", "11p", "12a", "1a"];
const RISK = [0.22, 0.28, 0.35, 0.48, 0.62, 0.74, 0.86, 0.7];
const LIGHT = [0.9, 0.84, 0.7, 0.62, 0.5, 0.42, 0.3, 0.36];

export default function Dashboard() {
  return (
    <div className="relative bg-[#0b0b0b] p-7 text-left text-white" style={{ width: DASH_W, height: DASH_H }} aria-hidden>
      {/* top bar */}
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 rounded-full bg-[#151515] px-4 py-2.5">
          <ShieldCheckIcon size={18} weight="fill" className="text-[#e6c46c]" />
          <span className="text-[15px] font-semibold tracking-[0.18em]">VESTA</span>
        </span>
        <span className="flex gap-1 rounded-full border border-white/10 p-1 text-[13px]">
          {["Overview", "Journeys", "Safety map", "Circle", "Alerts"].map((t, i) => (
            <span key={t} className={`rounded-full px-4 py-2 ${i === 0 ? "bg-white font-medium text-black" : "text-white/60"}`}>{t}</span>
          ))}
        </span>
        <span className="flex items-center gap-3 rounded-full bg-[#151515] py-1.5 pl-4 pr-1.5 text-[13px]">
          <span className="h-2 w-2 rounded-full bg-[#5fb3ad]" />
          Glasses connected
          <BatteryHighIcon size={16} weight="fill" className="text-white/70" />
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10"><BellSimpleIcon size={14} /></span>
        </span>
      </div>

      <p className="mt-7 font-display text-[54px] font-medium leading-none tracking-[-0.03em]">
        Good evening <span className="text-white/35">Ananya</span>
      </p>

      <div className="mt-7 grid grid-cols-[1fr_1fr_1.45fr] gap-4">
        <Card>
          <div className="flex items-center justify-between text-[14px] text-white/70">Area safety <span className="grid h-8 w-8 place-items-center rounded-full bg-white/5"><CaretRightIcon size={13} /></span></div>
          <p className="mt-3 font-display text-[52px] font-medium leading-none tracking-tight">8.4<span className="text-[22px] text-white/40"> /10</span></p>
          <p className="mt-2 text-[13px] text-white/45">Well lit, busy streets nearby</p>
          <div className="mt-4 flex gap-1">
            {Array.from({ length: 10 }, (_, i) => <span key={i} className="h-2 flex-1 rounded-full" style={{ background: i < 8 ? "#5fb3ad" : "#2a2a2a" }} />)}
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between text-[14px] text-white/70">Journey home <span className="rounded-full bg-[#5fb3ad]/15 px-2.5 py-1 text-[11px] text-[#7fd3cb]">Live</span></div>
          <p className="mt-3 font-display text-[52px] font-medium leading-none tracking-tight">14<span className="text-[22px] text-white/40"> min</span></p>
          <p className="mt-2 text-[13px] text-white/45">Next check-in at 21:30</p>
          <div className="relative mt-5 h-2 rounded-full bg-[#2a2a2a]">
            <span className="absolute inset-y-0 left-0 w-[62%] rounded-full bg-white" />
            <span className="absolute -top-1.5 left-[62%] h-5 w-5 -translate-x-1/2 rounded-full border-4 border-[#151515] bg-white" />
          </div>
        </Card>
        <Card className="row-span-2 flex flex-col">
          <div className="flex items-center justify-between text-[14px] text-white/70">
            Risk through the evening
            <span className="flex gap-1.5 text-[11px]"><span className="rounded-full border border-white/10 px-2.5 py-1">This route</span><span className="rounded-full border border-white/10 px-2.5 py-1">Today</span></span>
          </div>
          <p className="mt-3 font-display text-[40px] font-medium leading-none tracking-tight">Low <span className="text-white/35">until 22:00</span></p>
          <div className="mt-auto flex h-[250px] items-end gap-3 pt-6">
            {HOURS.map((h, i) => (
              <div key={h} className="flex h-full flex-1 flex-col items-center gap-2">
                <div className="relative w-full flex-1 overflow-hidden rounded-[10px]" style={{ background: HATCH }}>
                  <span className="absolute inset-x-0 bottom-0 rounded-[10px] bg-[#8b7bff]" style={{ height: `${RISK[i] * 100}%` }} />
                  <span className="absolute inset-x-0 bottom-0 rounded-[10px] bg-[#f0d48f]" style={{ height: `${Math.min(RISK[i], LIGHT[i]) * 45}%` }} />
                  {i === 6 && <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-black">High</span>}
                </div>
                <span className="text-[11px] text-white/40">{h}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="col-span-2 flex gap-5">
          <div className="relative h-[200px] flex-1 overflow-hidden rounded-[16px] bg-[#1b1b1b]">
            <svg viewBox="0 0 400 200" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
              {Array.from({ length: 8 }, (_, r) => Array.from({ length: 16 }, (_, c) => {
                const v = (Math.sin(c * 0.7 + r * 1.3) + Math.cos(c * 0.3 - r * 0.9)) / 2;
                const col = v > 0.45 ? "#ef5b45" : v > -0.1 ? "#f0d48f" : "#5fb3ad";
                return <rect key={`${r}-${c}`} x={c * 25 + 1} y={r * 25 + 1} width={23} height={23} rx={4} fill={col} opacity={0.12 + Math.abs(v) * 0.14} />;
              }))}
              <path d="M30 170 C 90 160, 120 110, 170 104 S 260 120, 300 70 S 360 34, 380 30" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M30 170 C 120 176, 220 168, 280 120 S 360 60, 380 30" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="3" strokeDasharray="6 8" fill="none" strokeLinecap="round" />
              <circle cx="30" cy="170" r="7" fill="#fff" />
              <circle cx="380" cy="30" r="9" fill="#5fb3ad" stroke="#fff" strokeWidth="3" />
            </svg>
            <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-[12px] backdrop-blur"><NavigationArrowIcon size={12} weight="fill" /> Safer route, 2 min longer</span>
          </div>
          <div className="flex w-[220px] flex-col gap-3">
            <div className="rounded-[16px] bg-[#1b1b1b] p-4">
              <p className="flex items-center gap-2 text-[13px] text-white/70"><UsersThreeIcon size={15} /> Travel together</p>
              <div className="mt-3 flex items-center justify-between"><Avatars names={["S", "P", "K"]} /><span className="text-[12px] text-white/50">same route</span></div>
            </div>
            <div className="flex flex-1 items-center gap-3 rounded-[16px] bg-[#1b1b1b] p-4">
              <IconTile icon={WarningIcon} tone="gold" size={34} />
              <span className="text-[13px] leading-snug"><span className="block font-medium">Poorly lit stretch ahead</span><span className="text-white/45">Rerouting suggested</span></span>
            </div>
            <div className="flex items-center gap-3 rounded-[16px] bg-[#1b1b1b] p-4 text-[13px]">
              <MapPinIcon size={16} className="text-[#7fd3cb]" weight="fill" /> Shared with 3 contacts
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
