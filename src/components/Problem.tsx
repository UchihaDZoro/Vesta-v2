import { MARQUEE, PROBLEM } from "../data/content";
import { Counter, Eyebrow, PulseLine, Reveal, SplitHeading } from "./ui";

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative overflow-hidden border-y border-white/10 py-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
        {items.map((m, i) => (
          <span key={i} aria-hidden={i >= MARQUEE.length} className="flex items-center gap-10 whitespace-nowrap text-[15px] font-medium text-ivory/70">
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
    <section id="problem" className="grain relative isolate overflow-hidden bg-night text-ivory">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_80%_30%,rgba(31,107,104,0.35),transparent_70%),radial-gradient(40%_50%_at_10%_90%,rgba(239,91,69,0.12),transparent_70%)]" />
      <Marquee />
      <div className="container-x py-24 md:py-36">
        <div className="grid gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
          <div>
            <Eyebrow light>The problem</Eyebrow>
            <SplitHeading
              text="Help should never be *one unlock* away."
              className="display mt-6 text-[clamp(44px,6vw,84px)] text-ivory"
            />
            <Reveal delay={0.15}>
              <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-ivory/70">
                In a dangerous moment, finding a phone, unlocking it and opening an app takes time a person may not have.
                Most safety apps depend on that phone being in hand. VESTA moves the alert to something
                already on the wearer, within reach of one press.
              </p>
            </Reveal>
          </div>

          <div className="flex flex-col justify-end">
            <Reveal>
              <div className="card-dark relative overflow-hidden p-8 md:p-10">
                <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-gold-light/80">Crimes against women recorded in India, 2023</p>
                <p className="display mt-4 text-[clamp(64px,9vw,120px)] leading-none text-ivory">
                  <Counter to={PROBLEM.cases} />
                </p>
                <PulseLine className="mt-4 w-full" width={520} />
                <div className="mt-6 grid grid-cols-2 gap-6 border-t border-white/10 pt-6">
                  <div>
                    <p className="display text-5xl text-gold-light"><Counter to={PROBLEM.perDay} /></p>
                    <p className="mt-1 text-[14px] text-ivory/60">cases a day, on average</p>
                  </div>
                  <div>
                    <p className="display text-5xl text-gold-light">{PROBLEM.rate}</p>
                    <p className="mt-1 text-[14px] text-ivory/60">per lakh women</p>
                  </div>
                </div>
                <p className="mt-6 text-[12px] text-ivory/40">Source: {PROBLEM.source}. Recorded cases only; many incidents go unreported.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
