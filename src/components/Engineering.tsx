import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SPECS } from "../data/content";
import { Counter, EASE, Label, Lines, Reveal } from "./ui";

const BOARDS = [
  { id: "main", label: "Main board", size: "80 × 11 mm", note: "Processor, sensors, microphones, camera link and the SOS button. Sits in the left temple.", top: "/media/pcb-main-top.webp", bottom: "/media/pcb-main-bottom.webp" },
  { id: "power", label: "Power board", size: "50 × 11 mm", note: "Type C charging, battery protection, fuel gauge and the control buttons. Sits in the right temple.", top: "/media/pcb-power-top.webp", bottom: "/media/pcb-power-bottom.webp" },
] as const;

const STATS = [
  { n: 11, unit: "mm", label: "board width, to fit a slim temple" },
  { n: 4, unit: "", label: "copper layers on each board" },
  { n: 114, unit: "", label: "components across two boards" },
  { n: 2, unit: "", label: "custom boards, one in each temple" },
];

function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex rounded-lg border border-white/10 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={`button-sm relative rounded-md px-3 py-1 transition-colors duration-300 ${value === o.id ? "text-night" : "text-ivory/60 hover:text-ivory"}`}
        >
          {value === o.id && <motion.span layoutId={`seg-${label}`} className="absolute inset-0 rounded-md bg-ivory" transition={{ duration: 0.5, ease: EASE }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function Engineering() {
  const [b, setB] = useState<"main" | "power">("main");
  const [side, setSide] = useState<"top" | "bottom">("top");
  const board = BOARDS.find((x) => x.id === b)!;

  return (
    <section id="engineering" data-tone="dark" className="panel bg-night text-ivory">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Label dark>Engineering</Label>
            <Lines lines={["A whole safety device,", "eleven millimetres wide."]} className="heading-2 mt-4" lineClass="tone-dark" />
          </div>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="body-3 max-w-[520px] text-ivory/60">
              We designed our own electronics. Two custom circuit boards, each about as wide as a fingernail, carry
              everything the glasses need and fit inside the temples of a normal frame.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
          {STATS.map((s, k) => (
            <Reveal key={s.label} delay={k * 0.06} className="bg-night p-6">
              <p className="font-mono text-4xl font-medium tracking-tight text-gold-light md:text-5xl">
                <Counter to={s.n} />
                {s.unit && <span className="ml-1 text-2xl text-gold-light/70">{s.unit}</span>}
              </p>
              <p className="body-6 mt-2 text-ivory/50">{s.label}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="surface-dark flex h-full flex-col rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Segmented<"main" | "power"> label="Board" value={b} onChange={setB} options={[{ id: "main", label: "Main board" }, { id: "power", label: "Power board" }]} />
                <Segmented<"top" | "bottom"> label="Side" value={side} onChange={setSide} options={[{ id: "top", label: "Top" }, { id: "bottom", label: "Bottom" }]} />
              </div>
              <div className="relative my-6 grid min-h-[120px] flex-1 place-items-center md:min-h-[180px]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${b}-${side}`}
                    src={side === "top" ? board.top : board.bottom}
                    alt={`${board.label}, ${side} side`}
                    loading="lazy"
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.99 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className={b === "main" ? "w-full" : "w-[64%]"}
                  />
                </AnimatePresence>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-4">
                <div>
                  <p className="title-2 text-ivory">{board.label}</p>
                  <p className="body-6 mt-1 max-w-[440px] text-ivory/50">{board.note}</p>
                </div>
                <p className="font-mono text-xs text-gold-light">{board.size} · 0.8 mm thick</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="surface-dark h-full rounded-2xl p-6">
              <p className="caption-3 text-ivory/50">Inside the frame</p>
              <dl className="mt-2">
                {SPECS.map((s) => (
                  <div key={s.k} className="grid grid-cols-[112px_1fr] gap-4 border-b border-white/10 py-2 last:border-0">
                    <dt className="body-6 text-ivory/50">{s.k}</dt>
                    <dd className="body-6 text-ivory">{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
