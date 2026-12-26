import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PlusIcon } from "@phosphor-icons/react";
import { FAQ as ITEMS } from "../data/content";
import { EASE, Label, Lines, Reveal } from "./ui";

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" data-tone="dark" style={{ ["--sx" as string]: "25%", ["--sy" as string]: "10%" }} className="sheen section relative z-10 -mt-12 rounded-t-[48px] bg-night text-ivory">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Label dark>Questions</Label>
          <Lines lines={["Questions and answers"]} className="heading-1 mt-4" lineClass="tone-dark" />
          <Reveal delay={0.1}>
            <p className="body-3 mt-6 max-w-[420px] text-ivory/55">
              Anything else?{" "}
              <a href="#contact" className="font-medium text-ivory underline decoration-gold underline-offset-4 transition-colors duration-300 hover:decoration-ivory">
                Write to us
              </a>{" "}
              and a founder will reply.
            </p>
          </Reveal>
        </div>
        <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08] lg:col-span-7">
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
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className={`title-2 md:text-xl transition-colors duration-300 ${on ? "text-ivory" : "text-ivory/75 group-hover:text-ivory"}`}>{f.q}</span>
                    <motion.span
                      animate={{ rotate: on ? 45 : 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-colors duration-300 ${on ? "border-ivory bg-ivory text-night" : "border-white/20 text-ivory"}`}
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
                      <p className="body-3 max-w-[640px] pb-6 pr-12 text-ivory/55">{f.a}</p>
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
