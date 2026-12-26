import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Bluetooth, MapPin, Mic } from "lucide-react";
import { STEPS } from "../data/content";
import { EASE, Eyebrow, Reveal, SplitHeading } from "./ui";

const CHIPS = [
  { icon: Bluetooth, text: "Alert received from glasses" },
  { icon: MapPin, text: "Live location shared" },
  { icon: Mic, text: "Recording audio" },
];

function Phone({ step }: { step: number }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-[280px] md:w-[300px]">
      {/* radiating signal */}
      {!reduce && (
        <div aria-hidden className="absolute left-1/2 top-[36%] -z-10 -translate-x-1/2 -translate-y-1/2">
          {[0, 1, 2].map((k) => (
            <motion.span
              key={k}
              className="absolute left-1/2 top-1/2 block h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-coral/40"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 2, opacity: [0, 0.6, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, delay: k * 1.2, ease: "easeOut" }}
            />
          ))}
        </div>
      )}
      <div className="relative rounded-[46px] bg-ink p-[10px] shadow-[0_50px_80px_-30px_rgba(18,40,58,0.55),inset_0_0_0_1.5px_rgba(226,199,132,0.45)]">
        <div className="overflow-hidden rounded-[36px] bg-[#0d2228]">
          <img src="/media/app-home.webp" alt="The VESTA companion app home screen with the Trigger SOS button" width={600} height={1185} loading="lazy" className="block w-full" />
        </div>
        <span aria-hidden className="absolute left-1/2 top-[18px] h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-ink" />
      </div>
      <div className="absolute -right-4 top-[16%] space-y-2.5 sm:-right-20 xl:-right-28">
        {CHIPS.map((c, k) => (
          <motion.div
            key={c.text}
            initial={false}
            animate={{ opacity: step >= k ? 1 : 0, x: step >= k ? 0 : 24, scale: step >= k ? 1 : 0.95 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="flex items-center gap-2.5 rounded-2xl bg-white/90 px-3.5 py-2.5 text-[13px] font-semibold text-ink shadow-[0_16px_30px_-16px_rgba(18,40,58,0.45)] ring-1 ring-line backdrop-blur"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-coral/10 text-coral"><c.icon size={14} /></span>
            {c.text}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const line = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(v < 0.3 ? 0 : v < 0.62 ? 1 : 2));

  return (
    <section id="how" className="relative overflow-x-clip bg-paper py-28 md:py-40">
      <div aria-hidden className="hairline absolute inset-x-0 top-0" />
      <div className="container-x">
        <div className="max-w-3xl">
          <Eyebrow>How it works</Eyebrow>
          <SplitHeading text="From danger to help, *in one press.*" className="display mt-6 text-[clamp(44px,6vw,84px)] text-ink" />
        </div>

        <div ref={ref} className="mt-16 grid items-center gap-16 md:mt-24 lg:grid-cols-[1.1fr_1fr]">
          <ol className="relative space-y-6 pl-10 md:pl-14">
            <span aria-hidden className="absolute left-[15px] top-3 bottom-3 w-px bg-line md:left-[19px]" />
            <motion.span aria-hidden style={{ height: line }} className="absolute left-[15px] top-3 w-px bg-gradient-to-b from-gold via-coral to-coral md:left-[19px]" />
            {STEPS.map((s, k) => {
              const on = step >= k;
              return (
                <Reveal as="li" key={s.n} delay={k * 0.08} className="relative">
                  <span
                    className={`absolute -left-10 top-1 grid h-8 w-8 place-items-center rounded-full text-[11px] font-bold transition-all duration-700 md:-left-14 md:h-10 md:w-10 ${
                      on ? "bg-ink text-gold-light shadow-[0_0_0_6px_rgba(226,199,132,0.25)]" : "bg-ivory text-mute ring-1 ring-line"
                    }`}
                  >
                    {s.n}
                  </span>
                  <div className={`rounded-3xl p-6 transition-all duration-700 md:p-8 ${step === k ? "bg-white shadow-[0_30px_60px_-40px_rgba(18,40,58,0.35)] ring-1 ring-line" : ""}`}>
                    <h3 className={`display text-3xl transition-colors duration-700 md:text-4xl ${on ? "text-ink" : "text-mute"}`}>{s.title}</h3>
                    <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-soft">{s.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </ol>
          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <Phone step={step} />
            <p className="mt-8 text-center text-[13px] text-mute">The VESTA companion app, working with our bench prototype today.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
