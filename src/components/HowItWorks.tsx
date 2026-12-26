import { motion } from "motion/react";
import { BellRingingIcon, MapPinIcon, UsersThreeIcon } from "@phosphor-icons/react";
import { STEPS } from "../data/content";
import { EASE, Label, Lines, Reveal } from "./ui";

/** Step 1: the SOS button on the temple is pressed and sends out a ring. */
function PressVisual() {
  return (
    <div className="relative grid h-full place-items-center">
      <div className="relative h-5 w-56 rounded-full bg-ink">
        <span className="absolute right-12 top-1/2 -translate-y-1/2">
          <span className="absolute -inset-2 rounded-full border border-coral [animation:ripple_2.4s_cubic-bezier(0.22,1,0.36,1)_infinite]" />
          <span className="absolute -inset-2 rounded-full border border-coral [animation:ripple_2.4s_cubic-bezier(0.22,1,0.36,1)_0.8s_infinite]" />
          <span className="relative block h-3 w-6 rounded-sm bg-coral [animation:press_2.4s_cubic-bezier(0.22,1,0.36,1)_infinite]" />
        </span>
        <span className="absolute left-6 top-1/2 h-1 w-16 -translate-y-1/2 rounded-full bg-gold/70" />
      </div>
      <p className="caption-3 absolute bottom-4 left-4 text-mute">Temple, SOS button</p>
    </div>
  );
}

/** Step 2: alerts arrive on the phone, one after another. */
function AlertVisual() {
  const rows = [
    { icon: BellRingingIcon, t: "SOS alert sent", d: "Just now" },
    { icon: MapPinIcon, t: "Live location shared", d: "Updating" },
    { icon: UsersThreeIcon, t: "Trusted contacts notified", d: "Delivered" },
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-2 p-4">
      {rows.map((r, i) => (
        <div
          key={r.t}
          className="flex items-center gap-3 rounded-lg border border-line bg-white px-3 py-2 opacity-0"
          style={{ animation: `notif 6s cubic-bezier(0.22,1,0.36,1) ${i * 0.5}s infinite` }}
        >
          <r.icon size={16} className={i === 0 ? "text-coral" : "text-teal"} weight="fill" />
          <span className="body-6 flex-1 text-ink">{r.t}</span>
          <span className="caption-5 text-mute">{r.d}</span>
        </div>
      ))}
    </div>
  );
}

/** Step 3: audio is recorded as evidence. */
function RecordVisual() {
  const bars = Array.from({ length: 28 }, (_, i) => i);
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-4">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-coral [animation:blink_1.2s_ease-in-out_infinite]" />
        <span className="font-mono text-xs text-ink">REC</span>
        <span className="caption-5 ml-auto text-mute">Saved with time and place</span>
      </div>
      <div className="flex h-16 items-center gap-1">
        {bars.map((i) => (
          <span
            key={i}
            className="h-full flex-1 origin-center rounded-full bg-ink/80"
            style={{ animation: `wave ${0.9 + ((i * 7) % 5) * 0.18}s ease-in-out ${(i % 6) * 0.09}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}

const VISUALS = [PressVisual, AlertVisual, RecordVisual];

export default function HowItWorks() {
  return (
    <section id="how" className="panel bg-ivory">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Label>How it works</Label>
            <Lines lines={["From one press", "to help on the way."]} className="heading-2 mt-4 text-ink" />
          </div>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="body-3 max-w-[520px] text-ink-soft">
              The glasses pair with the VESTA app on the wearer's phone, so an alert goes straight to the people you trust.
            </p>
          </Reveal>
        </div>

        <div className="relative mt-12 md:mt-16">
          <motion.div
            aria-hidden
            className="absolute left-0 right-0 top-3 hidden h-px origin-left bg-line md:block"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.2, ease: EASE }}
          />
          <ol className="grid gap-6 md:grid-cols-3">
            {STEPS.map((s, k) => {
              const V = VISUALS[k];
              return (
                <Reveal as="li" key={s.n} delay={0.15 + k * 0.12} className="relative">
                  <span className="relative z-10 inline-block bg-ivory pr-3 font-mono text-sm text-gold-deep">{s.n}</span>
                  <div className="surface mt-4 overflow-hidden rounded-2xl">
                    <div className="h-44 bg-paper">
                      <V />
                    </div>
                    <div className="p-6">
                      <h3 className="heading-6 text-ink">{s.title}</h3>
                      <p className="body-6 mt-2 text-ink-soft">{s.body}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
