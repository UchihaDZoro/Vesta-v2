import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PlusIcon } from "@phosphor-icons/react";
import { FAQ as ITEMS } from "../data/content";
import { EASE, Label, Lines, Reveal } from "./ui";

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="panel bg-paper">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Label>Questions</Label>
          <Lines lines={["Good to know."]} className="heading-2 mt-4 text-ink" />
          <Reveal delay={0.1}>
            <p className="body-3 mt-4 max-w-[420px] text-ink-soft">
              Anything else?{" "}
              <a href="#contact" className="font-medium text-ink underline decoration-gold underline-offset-4 transition-colors duration-300 hover:decoration-ink">
                Write to us
              </a>{" "}
              and a founder will reply.
            </p>
          </Reveal>
        </div>
        <ul className="surface divide-y divide-line rounded-2xl px-6 lg:col-span-7">
          {ITEMS.map((f, k) => {
            const on = open === k;
            return (
              <Reveal as="li" key={f.q} delay={0.05 + k * 0.04}>
                <h3>
                  <button
                    id={`faq-q-${k}`}
                    aria-expanded={on}
                    aria-controls={`faq-a-${k}`}
                    onClick={() => setOpen(on ? null : k)}
                    className="group flex w-full items-center justify-between gap-6 py-4 text-left"
                  >
                    <span className={`title-2 transition-colors duration-300 ${on ? "text-ink" : "text-ink-soft group-hover:text-ink"}`}>{f.q}</span>
                    <motion.span
                      animate={{ rotate: on ? 45 : 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-colors duration-300 ${on ? "border-ink bg-ink text-ivory" : "border-line text-ink"}`}
                    >
                      <PlusIcon size={14} weight="bold" />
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
                      transition={{ duration: 0.5, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="body-3 max-w-[640px] pb-4 pr-12 text-ink-soft">{f.a}</p>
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
