import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { ArrowCounterClockwiseIcon, CheckIcon } from "@phosphor-icons/react";
import { EASE, Label, Lines, Reveal } from "./ui";
import { AgentCursor } from "./fx";
import { BUILD_ORDER, CREW } from "../three/buildOrder";

const BuildScene = lazy(() => import("../three/BuildScene"));

export default function Build() {
  const ref = useRef<HTMLElement>(null);
  const cursors = useRef<(HTMLDivElement | null)[]>([]);
  // the build plays by itself: assembles when the section is on screen, comes apart when it leaves
  const p = useMotionValue(0);
  const here = useInView(ref, { amount: 0.6 });
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);
  const [v, setV] = useState(0);
  useMotionValueEvent(p, "change", (x) => setV(x));

  useEffect(() => {
    if (reduce) { p.set(here ? 1 : 0); return; }
    if (here) {
      const c = animate(p, 1, { duration: 7 * (1 - p.get()) + 0.4, ease: [0.4, 0, 0.3, 1], delay: 0.3 });
      return () => c.stop();
    }
    const c = animate(p, 0, { duration: 1.2 * p.get() + 0.2, ease: EASE });
    return () => c.stop();
  }, [here, run, reduce, p]);

  const done = BUILD_ORDER.filter((s) => v >= s.at + 0.1).length;

  return (
    <section id="build" ref={ref} className="panel overflow-hidden bg-ivory" aria-label="VESTA assembling itself">
      <div className="wrap grid flex-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-4">
          <Label>The build</Label>
          <Lines lines={["Watch VESTA", "build itself."]} className="heading-2 mt-4 text-ink" />
          <Reveal delay={0.1}>
            <p className="body-3 mt-4 max-w-[480px] text-ink-soft">
              Three agents carry every part we have designed into place, from the two custom boards to the frame that
              hides them.
            </p>
          </Reveal>

          <Reveal delay={0.15} className="mt-8">
            <div className="flex items-center justify-between">
              <p className="caption-3 text-mute">Parts in place</p>
              <div className="flex items-center gap-2">
                <p className="font-mono text-sm tabular-nums text-ink">{String(done).padStart(2, "0")} of 11</p>
                <button
                  type="button"
                  onClick={() => { p.set(0); setRun((n) => n + 1); }}
                  className="btn btn-quiet !p-2"
                  aria-label="Replay the build"
                >
                  <ArrowCounterClockwiseIcon size={16} />
                </button>
              </div>
            </div>
            <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-line">
              <motion.div className="h-full origin-left bg-ink" style={{ scaleX: p }} />
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
              {BUILD_ORDER.map((s) => {
                const state = v >= s.at + 0.1 ? "done" : v > s.at ? "now" : "wait";
                return (
                  <li key={s.id} className="flex items-center gap-2">
                    <span
                      className="grid h-4 w-4 shrink-0 place-items-center rounded-full transition-colors duration-300"
                      style={{ background: state === "wait" ? "transparent" : s.color, border: state === "wait" ? "1px solid #e4dccb" : "none" }}
                    >
                      {state === "done" && <CheckIcon size={10} weight="bold" color="#fff" />}
                      {state === "now" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />}
                    </span>
                    <span className={`body-6 transition-colors duration-300 ${state === "wait" ? "text-mute" : "text-ink"}`}>{s.label}</span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>

        <div className="relative min-h-[360px] overflow-hidden rounded-3xl bg-paper sm:min-h-[460px] lg:col-span-8 lg:min-h-0">
          <Suspense fallback={null}>
            <BuildScene p={p} cursors={cursors} />
          </Suspense>
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            {CREW.map((a, i) => (
              <AgentCursor key={a.name} ref={(el) => { cursors.current[i] = el; }} name={a.name} color={a.color} className="opacity-0" />
            ))}
          </div>
          <p className="caption-5 absolute bottom-4 left-4 text-mute md:bottom-6 md:left-6">Concept model of the first wearable build</p>
        </div>
      </div>
    </section>
  );
}
