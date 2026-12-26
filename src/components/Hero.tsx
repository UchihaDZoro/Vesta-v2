import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, type MotionValue } from "motion/react";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { EASE, Lines } from "./ui";
import { AgentCursor, AGENT_COLORS } from "./fx";
import { useIntroDone } from "./Intro";

const HeroScene = lazy(() => import("../three/HeroScene"));

type Rect = { x: number; y: number; w: number; h: number };
type Box = Rect & { label: string; color: string; drag: number };
type Agent = { x: MotionValue<number>; y: MotionValue<number>; o: MotionValue<number>; s: MotionValue<number> };
type Piece = "badge" | "h1" | "sub" | "cta";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Figma style selection: a box that is dragged out from its top left corner, with handles and a size tag. */
function Selection({ box }: { box: Box }) {
  return (
    <motion.div
      className="pointer-events-none absolute left-0 top-0 z-20"
      style={{ x: box.x, y: box.y, width: box.w, height: box.h }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4, ease: EASE } }}
    >
      <motion.div
        className="absolute inset-0 origin-top-left"
        style={{ border: `1px solid ${box.color}` }}
        initial={{ scaleX: 0.02, scaleY: 0.02 }}
        animate={{ scaleX: 1, scaleY: 1 }}
        transition={{ duration: box.drag, ease: EASE }}
      />
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: box.drag, duration: 0.2 }}>
        {[["-left-1 -top-1"], ["-right-1 -top-1"], ["-left-1 -bottom-1"], ["-right-1 -bottom-1"]].map(([c]) => (
          <span key={c} className={`absolute h-2 w-2 bg-white ${c}`} style={{ border: `1px solid ${box.color}` }} />
        ))}
        <span className="caption-5 absolute -top-6 left-0 whitespace-nowrap rounded-sm px-1.5 py-0.5 font-medium text-white" style={{ background: box.color }}>
          {box.label}
        </span>
        <span className="caption-5 absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm px-1.5 py-0.5 font-mono text-white" style={{ background: box.color }}>
          {Math.round(box.w)} × {Math.round(box.h)}
        </span>
      </motion.div>
    </motion.div>
  );
}

function useAgent(): Agent {
  return { x: useMotionValue(-80), y: useMotionValue(-80), o: useMotionValue(0), s: useMotionValue(1) };
}

export default function Hero() {
  const go = useIntroDone();
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const refs = {
    badge: useRef<HTMLDivElement>(null),
    h1: useRef<HTMLDivElement>(null),
    sub: useRef<HTMLParagraphElement>(null),
    cta: useRef<HTMLDivElement>(null),
    stage: useRef<HTMLDivElement>(null),
  };
  const build = useMotionValue(0);
  const [shown, setShown] = useState<Record<Piece, boolean>>({ badge: false, h1: false, sub: false, cta: false });
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; color: string }[]>([]);
  const layout = useAgent();
  const hardware = useAgent();
  const copy = useAgent();

  useEffect(() => {
    if (!go) return;
    if (reduce) {
      setShown({ badge: true, h1: true, sub: true, cta: true });
      build.set(1);
      return;
    }
    let live = true;
    const show = (p: Piece) => live && setShown((s) => ({ ...s, [p]: true }));
    const box = (id: string, b: Box | null) =>
      live && setBoxes((s) => { const n = { ...s }; if (b) n[id] = b; else delete n[id]; return n; });

    const run = async () => {
      await document.fonts.ready;
      const S = section.current!.getBoundingClientRect();
      const R = (el: HTMLElement | null): Rect => {
        const r = el!.getBoundingClientRect();
        return { x: r.left - S.left, y: r.top - S.top, w: r.width, h: r.height };
      };
      const W = S.width, H = S.height;
      const move = (a: Agent, x: number, y: number, d: number) =>
        Promise.all([animate(a.x, x, { duration: d, ease: EASE }), animate(a.y, y, { duration: d, ease: EASE })]);
      const click = async (a: Agent, color: string) => {
        const id = Math.random();
        setRipples((r) => [...r, { id, x: a.x.get(), y: a.y.get(), color }]);
        await animate(a.s, 0.82, { duration: 0.12, ease: EASE });
        await animate(a.s, 1, { duration: 0.22, ease: EASE });
        setTimeout(() => live && setRipples((r) => r.filter((q) => q.id !== id)), 700);
      };
      const enter = (a: Agent, x: number, y: number) => { a.x.set(x); a.y.set(y); animate(a.o, 1, { duration: 0.3 }); };
      const leave = async (a: Agent, x: number, y: number) => {
        await Promise.all([move(a, x, y, 0.7), animate(a.o, 0, { duration: 0.6, delay: 0.1 })]);
      };

      const layoutJob = async () => {
        const h = R(refs.h1.current);
        enter(layout, -40, H * 0.9);
        await move(layout, h.x, h.y, 0.8);
        box("h1", { ...h, label: "Heading", color: AGENT_COLORS.ink, drag: 0.6 });
        await move(layout, h.x + h.w, h.y + h.h, 0.6);
        show("h1");
        await wait(450);
        const b = R(refs.badge.current);
        await move(layout, b.x + b.w * 0.6, b.y + b.h * 0.6, 0.55);
        await click(layout, AGENT_COLORS.ink);
        show("badge");
        await wait(250);
        await leave(layout, -60, H * 0.15);
      };

      const hardwareJob = async () => {
        await wait(250);
        const st = R(refs.stage.current);
        const pad = Math.min(24, st.w * 0.04);
        enter(hardware, W + 40, H * 0.25);
        await move(hardware, st.x + pad, st.y + pad, 0.9);
        box("stage", { x: st.x + pad, y: st.y + pad, w: st.w - pad * 2, h: st.h - pad * 2, label: "3D model", color: AGENT_COLORS.teal, drag: 0.7 });
        await move(hardware, st.x + st.w - pad, st.y + st.h - pad, 0.7);
        await move(hardware, st.x + st.w * 0.52, st.y + st.h * 0.5, 0.5);
        await click(hardware, AGENT_COLORS.teal);
        animate(build, 1, { duration: 2.8, ease: [0.45, 0, 0.2, 1] });
        // follow the assembly around the model while it builds
        await move(hardware, st.x + st.w * 0.7, st.y + st.h * 0.38, 0.9);
        await move(hardware, st.x + st.w * 0.36, st.y + st.h * 0.6, 0.9);
        await move(hardware, st.x + st.w * 0.6, st.y + st.h * 0.66, 0.8);
        await leave(hardware, W + 60, st.y + st.h * 0.8);
      };

      const copyJob = async () => {
        await wait(900);
        const s = R(refs.sub.current);
        enter(copy, W * 0.3, H + 40);
        await move(copy, s.x, s.y, 0.75);
        box("sub", { ...s, label: "Subheading", color: AGENT_COLORS.coral, drag: 0.5 });
        await move(copy, s.x + s.w, s.y + s.h, 0.5);
        show("sub");
        await wait(350);
        const c = R(refs.cta.current);
        await move(copy, c.x + Math.min(c.w, 200) * 0.6, c.y + c.h * 0.6, 0.6);
        await click(copy, AGENT_COLORS.coral);
        show("cta");
        await wait(300);
        await leave(copy, W * 0.4, H + 60);
      };

      await Promise.all([layoutJob(), hardwareJob(), copyJob()]);
      // hand the finished page over: selections fade away
      for (const id of ["badge", "h1", "sub", "stage"]) { box(id, null); await wait(90); }
    };
    run();
    return () => { live = false; };
  }, [go, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  const agents = [
    { a: layout, name: "Layout", color: AGENT_COLORS.ink },
    { a: hardware, name: "Hardware", color: AGENT_COLORS.teal },
    { a: copy, name: "Copy", color: AGENT_COLORS.coral },
  ];
  const piece = (on: boolean) => ({
    initial: { opacity: 0, y: 12 },
    animate: on ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    transition: { duration: 0.6, ease: EASE },
  });

  return (
    <section id="top" ref={section} className="panel overflow-hidden bg-ivory !pb-6 md:!pb-10" aria-label="VESTA, AI smart glasses for women's safety">
      <div className="wrap grid flex-1 grid-rows-[auto_1fr] gap-6 lg:grid-cols-12 lg:grid-rows-1 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-5 lg:py-4">
          <motion.div ref={refs.badge} {...piece(shown.badge)} className="w-fit">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3">
              <span className="caption-3 whitespace-nowrap rounded-full bg-ink px-2 py-0.5 text-ivory">In development</span>
              <span className="body-6 whitespace-nowrap text-ink-soft"><span className="hidden sm:inline">Supported by </span>MeitY Genesis EIR 3.0</span>
            </div>
          </motion.div>

          <div ref={refs.h1} className="mt-4 w-fit max-w-[680px] sm:mt-6">
            <Lines as="h1" play={shown.h1} lines={["Safety", "you can wear."]} className="heading-1" lineClass="tone-light" />
          </div>

          <motion.p ref={refs.sub} {...piece(shown.sub)} className="body-lead mt-4 max-w-[680px] text-ink-soft sm:mt-6">
            VESTA is a pair of AI smart glasses for women's safety. One press, or a sudden fall, alerts the people
            you trust with your live location and starts recording evidence.
          </motion.p>

          <motion.div
            ref={refs.cta}
            className="mt-6 w-fit sm:mt-8"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={shown.cta ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <a href="#contact" className="btn btn-lg btn-primary button-md">
              Talk to the founders <ArrowUpRightIcon size={18} weight="bold" />
            </a>
          </motion.div>
        </div>

        <div ref={refs.stage} className="relative min-h-[240px] overflow-hidden rounded-3xl bg-paper sm:min-h-[420px] lg:col-span-7 lg:min-h-0">
          <Suspense fallback={null}>
            <HeroScene build={build} />
          </Suspense>
          <p className="caption-5 absolute bottom-4 left-4 text-mute md:bottom-6 md:left-6">Concept model of the first wearable build</p>
        </div>
      </div>

      {/* the build agents */}
      <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
        <AnimatePresence>{Object.entries(boxes).map(([id, b]) => <Selection key={id} box={b} />)}</AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            className="absolute left-0 top-0 h-8 w-8 rounded-full"
            style={{ x: r.x - 16, y: r.y - 16, border: `1.5px solid ${r.color}` }}
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
        ))}
        {agents.map(({ a, name, color }) => (
          <motion.div key={name} className="absolute left-0 top-0 z-30" style={{ x: a.x, y: a.y, opacity: a.o, scale: a.s, originX: 0, originY: 0 }}>
            <AgentCursor name={name} color={color} className="!static" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
