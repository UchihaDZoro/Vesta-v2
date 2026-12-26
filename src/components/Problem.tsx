import { PROBLEM } from "../data/content";
import { Counter, Label, Lines, Reveal } from "./ui";
import { ParticleText } from "./fx";

export default function Problem() {
  return (
    <section id="problem" data-tone="dark" className="panel bg-night text-ivory">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Label dark>The problem</Label>
            <Lines lines={["In a dangerous moment,", "a phone is too slow."]} className="heading-2 mt-4" lineClass="tone-dark" />
          </div>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="body-3 max-w-[520px] text-ivory/60">
              Finding a phone, unlocking it and opening an app takes time a person may not have. Most safety apps depend
              on that phone being in hand. VESTA moves the alert to something already on the wearer.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 md:mt-16">
          <p className="caption-3 text-ivory/50">Crimes against women recorded in India in 2023</p>
          <ParticleText text="4,48,211" className="mt-2 h-[clamp(120px,18vw,280px)] w-full cursor-crosshair" />
          <div className="mt-8 grid gap-8 border-t border-white/10 pt-8 sm:grid-cols-3">
            <div>
              <p className="font-mono text-4xl font-medium tracking-tight text-gold-light md:text-5xl"><Counter to={PROBLEM.perDay} /></p>
              <p className="body-6 mt-2 text-ivory/50">cases a day, on average</p>
            </div>
            <div>
              <p className="font-mono text-4xl font-medium tracking-tight text-gold-light md:text-5xl"><Counter to={PROBLEM.rate} decimals={1} /></p>
              <p className="body-6 mt-2 text-ivory/50">cases per lakh women</p>
            </div>
            <p className="caption-5 self-end text-ivory/40 sm:text-right">
              Source: {PROBLEM.source}. Recorded cases only, many incidents go unreported.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
