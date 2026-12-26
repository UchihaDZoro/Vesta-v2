import { TaglineReveal } from "./ui";

/** The core promise, as its own moment: words light up one at a time. */
export default function Tagline() {
  return (
    <section id="promise" className="panel bg-ivory">
      <div className="wrap">
        <TaglineReveal
          className="max-w-[1280px] text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-6xl lg:text-7xl 2xl:text-8xl"
          lines={["Help should never be", "one unlock away.", "So we built it into", "the glasses you wear."]}
        />
      </div>
    </section>
  );
}
