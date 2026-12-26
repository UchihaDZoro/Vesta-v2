import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { FAQ as ITEMS } from "../data/content";
import { EASE, Eyebrow, Reveal, SplitHeading } from "./ui";

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="relative py-28 md:py-40">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Questions</Eyebrow>
          <SplitHeading text="Good to *know.*" className="display mt-6 text-[clamp(44px,6vw,84px)] text-ink" />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-sm text-[17px] leading-relaxed text-ink-soft">
              Anything else? <a href="#contact" className="font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-coral">Write to us</a> and a founder will reply.
            </p>
          </Reveal>
        </div>
        <ul className="glass divide-y divide-white/80 rounded-[32px] px-6 md:px-10">
          {ITEMS.map((f, k) => {
            const on = open === k;
            return (
              <Reveal as="li" key={f.q} delay={k * 0.04}>
                <h3>
                  <button
                    id={`faq-q-${k}`}
                    aria-expanded={on}
                    aria-controls={`faq-a-${k}`}
                    onClick={() => setOpen(on ? null : k)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
                  >
                    <span className={`text-[18px] font-semibold transition-colors md:text-[20px] ${on ? "text-ink" : "text-ink-soft group-hover:text-ink"}`}>{f.q}</span>
                    <motion.span animate={{ rotate: on ? 45 : 0 }} transition={{ duration: 0.5, ease: EASE }} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors ${on ? "bg-ink text-gold-light" : "ring-1 ring-line text-ink"}`}>
                      <Plus size={18} />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={`faq-a-${k}`}
                      role="region"
                      aria-labelledby={`faq-q-${k}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-7 pr-14 text-[16px] leading-relaxed text-ink-soft">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
