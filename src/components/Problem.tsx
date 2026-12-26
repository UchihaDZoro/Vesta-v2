import { MARQUEE, PROBLEM } from "../data/content";
import { Counter, Eyebrow, PulseLine, Reveal, SplitHeading } from "./ui";
import { Dust, ParticleText, Sheet } from "./fx";

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative overflow-hidden border-b border-white/10 py-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
        {items.map((m, i) => (
          <span key={i} aria-hidden={i >= MARQUEE.length} className="flex items-center gap-10 whitespace-nowrap text-[15px] font-medium tracking-[-0.01em] text-ivory/70">
            {m}
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M7 0 L8.4 5.6 L14 7 L8.4 8.4 L7 14 L5.6 8.4 L0 7 L5.6 5.6Z" fill="#e2c784" /></svg>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Problem() {
  return (
    <Sheet id="problem" className="grain relative isolate bg-night text-ivory">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_80%_30%,rgba(31,107,104,0.35),transparent_70%),radial-gradient(40%_50%_at_10%_90%,rgba(239,91,69,0.14),transparent_70%)]" />
      <Dust className="absolute inset-0 -z-10 h-full w-full" />
      <Marquee />
      <div className="container-x py-24 md:py-36">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-24">
          <div>
            <Eyebrow light>The problem</Eyebrow>
            <SplitHeading text="Help should never be *one unlock* away." className="display mt-6 text-[clamp(42px,5.6vw,84px)] text-ivory" />
          </div>
          <Reveal delay={0.15}>
            <p className="max-w-md text-[17px] leading-relaxed text-ivory/65">
              In a dangerous moment, finding a phone, unlocking it and opening an app takes time a person may not have.
              Most safety apps depend on that phone being in hand. VESTA moves the alert to something already on the
              wearer, within reach of one press.
            </p>
          </Reveal>
        </div>

        <div className="mt-20 md:mt-28">
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-gold-light/80">Crimes against women recorded in India, 2023</p>
          <ParticleText text="4,48,211" className="mt-4 h-[clamp(120px,20vw,300px)] w-full cursor-crosshair" />
          <PulseLine className="mt-2 w-full" width={1200} />
          <div className="mt-8 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
            <div>
              <p className="display text-5xl text-gold-light md:text-6xl"><Counter to={PROBLEM.perDay} /></p>
              <p className="mt-2 text-[14px] text-ivory/55">cases a day, on average</p>
            </div>
            <div>
              <p className="display text-5xl text-gold-light md:text-6xl">{PROBLEM.rate}</p>
              <p className="mt-2 text-[14px] text-ivory/55">cases per lakh women</p>
            </div>
            <p className="self-end text-[12px] leading-relaxed text-ivory/40 sm:text-right">
              Source: {PROBLEM.source}. Recorded cases only; many incidents go unreported. Move your cursor through the number.
            </p>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
