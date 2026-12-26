import type { ReactNode } from "react";
import { motion } from "motion/react";
import { CalendarBlankIcon, ClockIcon, HandTapIcon, UsersThreeIcon } from "@phosphor-icons/react";
import { PROBLEM } from "../data/content";
import { Counter, EASE, ScrollWords } from "./ui";
import { ParticleText } from "./fx";
import { Chip, type Tone } from "./elements";
import type { Icon } from "@phosphor-icons/react";

function StatCard({ children, chip, icon, tone, rotate, caption, delay = 0 }: {
  children: ReactNode; chip: string; icon: Icon; tone: Tone; rotate: number; caption: string; delay?: number;
}) {
  return (
    <motion.article
      className="relative rounded-[28px] border border-white/[0.07] bg-[#0f0f0e] p-7 md:p-10"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      <motion.div
        className="absolute -top-5 right-6 z-10 md:right-10"
        initial={{ opacity: 0, y: 14, rotate: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, y: 0, rotate, scale: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.9, ease: EASE, delay: delay + 0.35 }}
      >
        <Chip icon={icon} tone={tone}>{chip}</Chip>
      </motion.div>
      {children}
      <p className="body-3 mt-6 max-w-[320px] text-ivory/45">{caption}</p>
    </motion.article>
  );
}

export default function Problem() {
  return (
    <section id="problem" data-tone="dark" className="section bg-night text-ivory">
      <div className="wrap">
        <ScrollWords
          as="h2"
          dim={0.14}
          accent="text-coral"
          className="heading-2 mx-auto max-w-[1100px] text-center"
          text="In a dangerous moment, a *phone is too slow. Finding it, unlocking it and opening an app takes time a person may not have. VESTA puts the alert on something already worn."
        />

        <div className="mx-auto mt-24 grid max-w-[1200px] gap-6 md:mt-36 md:grid-cols-2 md:gap-8">
          <div className="flex flex-col gap-10 md:gap-12">
            <StatCard chip="Recorded in 2023" icon={CalendarBlankIcon} tone="gold" rotate={-4} caption="crimes against women recorded in India. Many more are never reported.">
              <ParticleText text="4,48,211" font="500 200px 'Outfit Variable', sans-serif" className="h-[clamp(90px,9vw,150px)] w-full cursor-crosshair" />
            </StatCard>
            <StatCard chip="Every day" icon={ClockIcon} tone="coral" rotate={5} caption="cases recorded a day, on average." delay={0.1}>
              <p className="display-num text-ivory"><Counter to={PROBLEM.perDay} /></p>
            </StatCard>
          </div>
          <div className="flex flex-col gap-10 md:mt-40 md:gap-12">
            <StatCard chip="Per lakh women" icon={UsersThreeIcon} tone="teal" rotate={-5} caption="the reported rate of crimes against women." delay={0.15}>
              <p className="display-num text-ivory"><Counter to={PROBLEM.rate} decimals={1} /></p>
            </StatCard>
            <StatCard chip="No phone needed" icon={HandTapIcon} tone="violet" rotate={4} caption="press on the temple raises an alert, with live location and recording." delay={0.2}>
              <p className="display-num text-gold-light">1</p>
            </StatCard>
          </div>
        </div>
        <p className="caption-5 mx-auto mt-10 max-w-[1200px] text-ivory/30">Source: {PROBLEM.source}.</p>
      </div>
    </section>
  );
}
