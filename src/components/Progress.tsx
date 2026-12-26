import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { Check } from "lucide-react";
import { PHASES } from "../data/content";
import { Eyebrow, Reveal, SplitHeading } from "./ui";

const TAG = {
  done: { text: "Done", cls: "bg-teal/10 text-teal ring-teal/20" },
  now: { text: "In progress", cls: "bg-coral/10 text-coral ring-coral/25" },
  next: { text: "Up next", cls: "bg-paper text-mute ring-line" },
};

export default function Progress() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const h = useSpring(useTransform(scrollYProgress, [0, 1], [0, 1]), { stiffness: 90, damping: 24 });
  const doneShare = PHASES.filter((p) => p.status === "done").length / PHASES.length;

  return (
    <section id="progress" className="relative py-28 md:py-40">
      <div className="container-x">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Eyebrow>Progress</Eyebrow>
            <SplitHeading text="Built on the bench. / *Moving to the face.*" className="display mt-6 text-[clamp(42px,5.4vw,76px)] text-ink" />
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-soft">
                The core safety flow already works on our bench prototype with our own app. The custom electronics are
                designed and verified, and the first wearable build is under way.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-10 grid grid-cols-5 gap-3">
                <figure className="col-span-3 overflow-hidden rounded-3xl ring-1 ring-line">
                  <img src="/media/bench-night.webp" alt="VESTA bench prototype with its status lights on" loading="lazy" width={1079} height={899} className="aspect-[4/3.4] h-full w-full object-cover transition-transform duration-[1.6s] hover:scale-105" />
                </figure>
                <figure className="col-span-2 overflow-hidden rounded-3xl ring-1 ring-line">
                  <img src="/media/bench-closeup.webp" alt="Close-up of the prototype circuit with processor, display and location module" loading="lazy" width={1100} height={1008} className="h-full w-full object-cover transition-transform duration-[1.6s] hover:scale-105" />
                </figure>
              </div>
              <p className="mt-3 text-[13px] text-mute">Our working bench prototype.</p>
            </Reveal>
          </div>

          <div ref={ref} className="relative">
            <div className="mb-8 flex items-center gap-4">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper ring-1 ring-line">
                <motion.div className="h-full rounded-full bg-gradient-to-r from-teal to-gold" initial={{ width: 0 }} whileInView={{ width: `${doneShare * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }} />
              </div>
              <span className="text-[13px] font-semibold text-ink-soft">
                {PHASES.filter((p) => p.status === "done").length} of {PHASES.length} milestones complete
              </span>
            </div>
            <ol className="relative">
              <span aria-hidden className="absolute bottom-6 left-[19px] top-6 w-px bg-line" />
              <motion.span aria-hidden style={{ scaleY: h }} className="absolute bottom-6 left-[19px] top-6 w-px origin-top bg-gradient-to-b from-teal via-gold to-coral" />
              {PHASES.map((p, k) => (
                <Reveal as="li" key={p.title} delay={0.04 * k} className="relative pb-5 pl-16 last:pb-0">
                  <span
                    className={`absolute left-0 top-5 grid h-10 w-10 place-items-center rounded-full ring-4 ring-ivory ${
                      p.status === "done" ? "bg-teal text-ivory" : p.status === "now" ? "bg-coral text-ivory" : "bg-paper text-mute ring-line"
                    }`}
                  >
                    {p.status === "done" ? <Check size={16} strokeWidth={2.6} /> : p.status === "now" ? (
                      <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ivory opacity-70" /><span className="relative h-2.5 w-2.5 rounded-full bg-ivory" /></span>
                    ) : <span className="text-[12px] font-bold">{k + 1}</span>}
                  </span>
                  <div className={`rounded-3xl p-6 transition-shadow ${p.status === "now" ? "card" : "hover:bg-white/60"}`}>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-[19px] font-semibold text-ink">{p.title}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] ring-1 ${TAG[p.status].cls}`}>{TAG[p.status].text}</span>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{p.body}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
