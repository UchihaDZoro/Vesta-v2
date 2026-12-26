import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Linkedin } from "lucide-react";
import { TEAM } from "../data/content";
import { Eyebrow, Reveal, SplitHeading } from "./ui";
import { ClipReveal } from "./fx";

function Backing() {
  return (
    <Reveal>
      <div className="glass ring-gold relative overflow-hidden rounded-[32px] p-8 md:p-12">
        <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-gold/30" />
        <div aria-hidden className="absolute -right-10 -top-10 h-44 w-44 rounded-full border border-gold/20" />
        <div className="relative grid items-center gap-8 md:grid-cols-[auto_1fr_auto]">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-ink text-gold-light shadow-[inset_0_0_0_1.5px_rgba(226,199,132,0.5)]">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
              <path d="M12 2l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 15.5 6.7 18.4l1.2-6L3.4 8.3l6-.7z" />
            </svg>
          </div>
          <div>
            <p className="eyebrow">Backed by</p>
            <p className="display mt-2 text-4xl text-ink md:text-5xl">MeitY Genesis EIR 3.0</p>
            <p className="mt-2 max-w-xl text-[15px] text-ink-soft">
              Grant recipient under the Genesis programme of the Ministry of Electronics and Information Technology,
              Government of India.
            </p>
          </div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-mute md:text-right">Made in India</p>
        </div>
      </div>
    </Reveal>
  );
}

function Member({ m, k }: { m: (typeof TEAM)[number]; k: number }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-6, 6]), { stiffness: 160, damping: 18 });
  const glow = useTransform([mx, my], ([x, y]: number[]) => `radial-gradient(400px circle at ${x * 100}% ${y * 100}%, rgba(226,199,132,0.35), transparent 60%)`);
  return (
    <Reveal delay={k * 0.12}>
      <motion.article
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => { mx.set(0.5); my.set(0.5); }}
        className="group glass relative overflow-hidden rounded-[30px] p-3"
      >
        <ClipReveal shape="blinds" duration={1.5} delay={k * 0.15} className="relative overflow-hidden rounded-[22px]">
          <img src={m.photo} alt={m.name} loading="lazy" width={720} height={880} className="aspect-[720/800] w-full object-cover grayscale-[35%] transition-all duration-[1.2s] group-hover:scale-[1.04] group-hover:grayscale-0" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          <motion.div aria-hidden style={{ background: glow }} className="absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100" />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-light">{m.role}</p>
            <h3 className="display mt-1 text-4xl text-ivory">{m.name}</h3>
          </div>
        </ClipReveal>
        <div className="flex items-start justify-between gap-4 p-5">
          <p className="text-[15px] leading-relaxed text-ink-soft">{m.bio}</p>
          <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full ring-1 ring-line transition-colors hover:bg-ink hover:text-gold-light">
            <Linkedin size={17} />
          </a>
        </div>
      </motion.article>
    </Reveal>
  );
}

export default function Team() {
  return (
    <section id="team" className="relative bg-paper py-28 md:py-40">
      <div aria-hidden className="hairline absolute inset-x-0 top-0" />
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <Eyebrow>Founders</Eyebrow>
            <SplitHeading text="The people *building* VESTA." className="display mt-6 text-[clamp(42px,5.6vw,80px)] text-ink" />
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-lg text-[17px] leading-relaxed text-ink-soft lg:ml-auto">
              {`A founding team that covers both sides of the product: the business and the people it serves, and the hardware, firmware and software that make it work.`}
            </p>
          </Reveal>
        </div>
        <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
          {TEAM.map((m, k) => <Member key={m.name} m={m} k={k} />)}
        </div>
        <div className="mx-auto mt-6 max-w-5xl"><Backing /></div>
      </div>
    </section>
  );
}
