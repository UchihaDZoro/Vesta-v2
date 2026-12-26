import type { ReactNode } from "react";
import type { Icon } from "@phosphor-icons/react";
import { ArrowUpRightIcon, BatteryHighIcon, MapPinIcon, SirenIcon, WarningCircleIcon } from "@phosphor-icons/react";

/**
 * VESTA element kit, modelled on how premium product sites draw "icons":
 * not flat glyphs, but small lit objects — a gradient tile with a bright rim and a soft drop,
 * often sitting in a white disc, and compact UI fragments that read like real product screens.
 */

export const TONES = {
  coral: ["#ff7a5c", "#e2412b"],
  gold: ["#f0d48f", "#b8913f"],
  teal: ["#4fb6ad", "#17605d"],
  ink: ["#3a5468", "#12283a"],
  violet: ["#9d8cff", "#5b45e0"],
  night: ["#2b2b2b", "#121212"],
} as const;
export type Tone = keyof typeof TONES;

/** Glossy rounded-square icon tile. */
export function IconTile({ icon: I, tone = "coral", size = 44, className = "" }: { icon: Icon; tone?: Tone; size?: number; className?: string }) {
  const [a, b] = TONES[tone];
  return (
    <span
      className={`relative grid shrink-0 place-items-center ${className}`}
      style={{
        width: size, height: size, borderRadius: size * 0.3,
        background: `linear-gradient(155deg, ${a} 0%, ${b} 100%)`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -2px 4px rgba(0,0,0,0.18), 0 6px 14px -6px rgba(0,0,0,0.7)`,
      }}
    >
      <span className="pointer-events-none absolute inset-x-[12%] top-[6%] h-[42%] rounded-[40%] bg-gradient-to-b from-white/35 to-white/0" aria-hidden />
      <I size={size * 0.48} weight="fill" color="#fff" className="relative drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]" />
    </span>
  );
}

/** A tile sitting in a white disc, the way a sticker sits on glass. */
export function IconDisc({ icon, tone = "coral", size = 120 }: { icon: Icon; tone?: Tone; size?: number }) {
  return (
    <span
      className="grid place-items-center rounded-full bg-gradient-to-b from-white to-[#e9e9ec]"
      style={{ width: size, height: size, boxShadow: "inset 0 -6px 14px rgba(0,0,0,0.08), 0 24px 50px -20px rgba(0,0,0,0.7)" }}
    >
      <IconTile icon={icon} tone={tone} size={size * 0.36} />
    </span>
  );
}

/** Dark fragment card: the base of every floating UI piece. */
export function Fragment({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[18px] border border-white/[0.08] bg-[#161616] p-3 text-ivory ${className}`}
      style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06), 0 30px 60px -30px rgba(0,0,0,0.9)" }}
    >
      {children}
    </div>
  );
}

/** Pill chip that clips onto the edge of a card. */
export function Chip({ icon, tone = "coral", children, className = "" }: { icon?: Icon; tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1c1c1c]/90 py-1.5 pl-1.5 pr-4 text-ivory backdrop-blur-md ${className}`}
      style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 16px 30px -14px rgba(0,0,0,0.8)" }}
    >
      {icon && <IconTile icon={icon} tone={tone} size={26} />}
      <span className="title-4 whitespace-nowrap">{children}</span>
    </span>
  );
}

/** Circular outline arrow button, the site's universal "go" affordance. */
export function ArrowCircle({ dark = true, size = 40 }: { dark?: boolean; size?: number }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border transition-[background-color,color,transform] duration-300 group-hover:rotate-45 ${dark ? "border-white/20 text-ivory group-hover:bg-ivory group-hover:text-night" : "border-ink/20 text-ink group-hover:bg-ink group-hover:text-ivory"}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <ArrowUpRightIcon size={size * 0.4} weight="bold" />
    </span>
  );
}

/** Initials avatars, overlapping. */
export function Avatars({ names }: { names: string[] }) {
  const fills = ["#e2c784", "#5fb3ad", "#ff8a6e", "#9d8cff"];
  return (
    <span className="flex">
      {names.map((n, i) => (
        <span key={n} className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#161616] text-[11px] font-semibold text-night" style={{ background: fills[i % fills.length], marginLeft: i ? -10 : 0 }}>
          {n}
        </span>
      ))}
    </span>
  );
}

// ---------- VESTA fragments ----------

export function BatteryFragment() {
  const bars = [0.55, 0.7, 0.62, 0.85, 0.78, 0.95];
  return (
    <Fragment className="w-[176px]">
      <div className="flex items-center justify-between">
        <span className="caption-5 text-ivory/50">Battery</span>
        <BatteryHighIcon size={14} className="text-teal-light" weight="fill" />
      </div>
      <p className="mt-1 font-display text-2xl font-medium tracking-tight">3 to 5 days</p>
      <p className="caption-5 text-ivory/45">standby, estimate</p>
      <div className="mt-3 flex h-14 items-end gap-1.5">
        {bars.map((h, i) => (
          <span key={i} className="flex-1 rounded-[4px]" style={{ height: `${h * 100}%`, background: i === bars.length - 1 ? "linear-gradient(#f0d48f,#b8913f)" : "#2a2a2a" }} />
        ))}
      </div>
    </Fragment>
  );
}

export function MapFragment() {
  return (
    <Fragment className="w-[220px]">
      <div className="flex items-center gap-2">
        <IconTile icon={MapPinIcon} tone="teal" size={26} />
        <span className="title-4">Live location</span>
        <span className="ml-auto h-1.5 w-1.5 animate-pulse rounded-full bg-teal-light" />
      </div>
      <svg viewBox="0 0 200 100" className="mt-3 h-[92px] w-full rounded-xl bg-[#1f1f1f]" aria-hidden>
        <g stroke="#2e2e2e" strokeWidth="6" fill="none" strokeLinecap="round">
          <path d="M-10 70 L60 60 L120 80 L210 50" />
          <path d="M40 -10 L60 60 L70 110" />
          <path d="M140 -10 L120 80" />
        </g>
        <path d="M18 64 L60 60 L120 80 L170 62" stroke="#5fb3ad" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="4 5" />
        <circle cx="170" cy="62" r="14" fill="#5fb3ad" opacity="0.18" />
        <circle cx="170" cy="62" r="6" fill="#5fb3ad" stroke="#fff" strokeWidth="2" />
      </svg>
    </Fragment>
  );
}

export function AlertFragment() {
  return (
    <Fragment className="flex w-[250px] items-center gap-3">
      <IconTile icon={SirenIcon} tone="coral" size={40} />
      <span className="min-w-0">
        <span className="title-4 block">SOS alert sent</span>
        <span className="caption-5 text-ivory/50">with live location</span>
      </span>
      <span className="caption-5 ml-auto self-start text-ivory/40">now</span>
    </Fragment>
  );
}

export function ContactsFragment() {
  return (
    <span
      className="inline-flex items-center gap-3 rounded-full bg-gradient-to-b from-[#7d6bff] to-[#5b45e0] py-2 pl-2 pr-5 text-white"
      style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), 0 16px 30px -14px rgba(0,0,0,0.8)" }}
    >
      <Avatars names={["M", "A", "R"]} />
      <span className="title-4 whitespace-nowrap">Trusted contacts alerted</span>
    </span>
  );
}

export function FallFragment() {
  return (
    <Chip icon={WarningCircleIcon} tone="gold">Fall detected</Chip>
  );
}

/** Feature card in the showcase style: big centred title, short line, and a visual that fills the lower half. */
export function ShowCard({ title, body, children, className = "", light = false }: { title: string; body: string; children: ReactNode; className?: string; light?: boolean }) {
  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-[32px] border pt-10 text-center md:pt-14 ${light ? "border-black/[0.06] bg-white text-ink" : "border-white/[0.06] bg-[#111111] text-ivory"} ${className}`}
      style={{ boxShadow: light ? "0 30px 60px -40px rgba(0,0,0,0.25)" : "inset 0 1px 0 rgba(255,255,255,0.04)" }}
    >
      <h3 className="heading-2 px-6">{title}</h3>
      <p className={`body-3 mx-auto mt-4 max-w-[400px] px-6 ${light ? "text-ink-soft" : "text-ivory/50"}`}>{body}</p>
      <div className="relative mt-10 flex flex-1 items-end justify-center">{children}</div>
    </article>
  );
}

/** Hatched track used behind chart bars, like an empty measuring glass. */
export const HATCH = "repeating-linear-gradient(135deg, rgba(255,255,255,0.07) 0 2px, transparent 2px 7px)";
