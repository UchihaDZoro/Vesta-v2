import { LinkedinLogoIcon, SealCheckIcon } from "@phosphor-icons/react";
import { TEAM } from "../data/content";
import { Label, Lines, Reveal } from "./ui";

export default function Team() {
  return (
    <section id="team" className="section bg-[#f4f2ec] !pt-0">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Label>Team</Label>
            <Lines lines={["The people", "building VESTA."]} className="heading-1 mt-4 text-ink" lineClass="tone-light" />
          </div>
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="body-3 max-w-[520px] text-ink-soft">
              A founding team that covers both sides of the product: the business and the people it serves, and the
              hardware, firmware and software that make it work.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TEAM.map((m, k) => (
            <Reveal key={m.name} delay={0.1 + k * 0.1}>
              <article className="group h-full overflow-hidden rounded-[28px] border border-black/[0.07] bg-white transition-transform duration-500 hover:-translate-y-1">
                <div className="overflow-hidden">
                  <img
                    src={m.photo}
                    alt={m.name}
                    loading="lazy"
                    width={720}
                    height={880}
                    className="h-[38svh] min-h-[260px] w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-start justify-between gap-4 p-6">
                  <div>
                    <h3 className="heading-6 text-ink">{m.name}</h3>
                    <p className="caption-3 mt-1 text-gold-deep">{m.role}</p>
                    <p className="body-6 mt-3 text-ink-soft">{m.bio}</p>
                  </div>
                  <a
                    href={m.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${m.name} on LinkedIn`}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition-colors duration-300 hover:bg-ink hover:text-ivory"
                  >
                    <LinkedinLogoIcon size={18} />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
          <Reveal delay={0.3} className="md:col-span-2 lg:col-span-1">
            <aside className="flex h-full flex-col justify-between gap-8 rounded-[28px] bg-ink p-6 text-ivory">
              <SealCheckIcon size={32} className="text-gold-light" weight="light" />
              <div>
                <p className="caption-3 text-gold-light">Supported by</p>
                <p className="heading-5 mt-2">MeitY Genesis EIR 3.0</p>
                <p className="body-6 mt-3 text-ivory/60">
                  Grant recipient under the Genesis programme of the Ministry of Electronics and Information Technology,
                  Government of India.
                </p>
              </div>
              <p className="caption-3 text-ivory/40">Designed and engineered in India</p>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
