import { motion } from "motion/react";
import { PHASES } from "../data/content";
import { EASE, Label, Lines, Reveal } from "./ui";

export default function Progress() {
  const nowIndex = PHASES.findIndex((p) => p.status === "now");
  return (
    <section id="progress" className="section relative z-10 -mt-12 rounded-t-[48px] bg-[#ffffff]">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Label>Progress</Label>
          <Lines lines={["Built step by step,", "tested on the bench."]} className="heading-1 mt-4 text-ink" lineClass="tone-light" />

          <ol className="mt-10">
            {PHASES.map((p, k) => (
              <Reveal as="li" key={p.title} delay={0.1 + k * 0.06} className="relative grid grid-cols-[16px_1fr] gap-4 pb-4 last:pb-0">
                {k < PHASES.length - 1 && (
                  <span aria-hidden className="absolute -bottom-1 left-[7px] top-5 w-px bg-line">
                    {k < nowIndex && (
                      <motion.span
                        className="absolute inset-0 origin-top bg-ink"
                        initial={{ scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.4, ease: EASE, delay: 0.3 + k * 0.12 }}
                      />
                    )}
                  </span>
                )}
                <span
                  className={`relative z-10 mt-1 h-4 w-4 rounded-full border ${p.status === "done" ? "border-ink bg-ink" : p.status === "now" ? "border-coral bg-white" : "border-line bg-paper"}`}
                >
                  {p.status === "now" && <span className="absolute inset-1 rounded-full bg-coral [animation:blink_1.6s_ease-in-out_infinite]" />}
                </span>
                <div className="flex flex-col gap-1 sm:flex-row sm:gap-6">
                  <p className={`title-3 sm:w-56 sm:shrink-0 ${p.status === "next" ? "text-mute" : "text-ink"}`}>
                    {p.title}
                    {p.status === "now" && <span className="caption-3 ml-2 text-coral">Now</span>}
                  </p>
                  <p className="body-6 text-ink-soft">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <div className="grid grid-cols-2 gap-4 self-center lg:col-span-5 lg:grid-cols-1">
          <Reveal delay={0.1}>
            <figure className="overflow-hidden rounded-2xl">
              <img src="/media/bench-night.webp" alt="VESTA bench prototype with its status lights on" loading="lazy" width={1079} height={899} className="aspect-[4/3] w-full object-cover lg:aspect-[16/9]" />
            </figure>
          </Reveal>
          <Reveal delay={0.2}>
            <figure className="overflow-hidden rounded-2xl">
              <img src="/media/bench-closeup.webp" alt="Close up of the prototype circuit with processor, display and location module" loading="lazy" width={1100} height={1008} className="aspect-[4/3] w-full object-cover lg:aspect-[16/9]" />
            </figure>
          </Reveal>
          <p className="caption-5 col-span-2 text-mute lg:col-span-1">The working bench prototype, paired with our own Android app.</p>
        </div>
      </div>
    </section>
  );
}
