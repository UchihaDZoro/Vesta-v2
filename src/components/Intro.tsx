import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE } from "./ui";

const IntroCtx = createContext(false);
/** True once the preloader has lifted, so the hero can start its entrance. */
export const useIntroDone = () => useContext(IntroCtx);

function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const minMs = 1900;
    let loaded = document.readyState === "complete";
    const onLoad = () => { loaded = true; };
    window.addEventListener("load", onLoad);
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / minMs);
      const target = loaded ? k : Math.min(k, 0.86);
      setN(Math.round((1 - Math.pow(1 - target, 2.2)) * 100));
      if (target >= 1) { setTimeout(onDone, 250); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("load", onLoad); };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] grid place-items-center bg-ivory"
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      aria-hidden
    >
      <div className="relative grid place-items-center">
        <svg width="190" height="190" viewBox="0 0 190 190" className="absolute">
          <circle cx="95" cy="95" r="88" fill="none" stroke="#e6dcc8" strokeWidth="1" />
          <motion.circle cx="95" cy="95" r="88" fill="none" stroke="#b8913f" strokeWidth="1.6" strokeLinecap="round"
            style={{ rotate: -90, transformOrigin: "95px 95px" }} initial={{ pathLength: 0 }} animate={{ pathLength: n / 100 }} transition={{ duration: 0.2 }} />
        </svg>
        <motion.img src="/media/logo.webp" alt="" width={140} height={140} className="h-[140px] w-[140px] rounded-full"
          initial={{ opacity: 0, scale: 0.85, filter: "blur(10px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 1.2, ease: EASE }} />
      </div>
      <div className="absolute bottom-10 left-0 right-0 flex items-end justify-between px-8 md:px-12">
        <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Vesta Technologies</p>
        <p className="display text-[56px] tabular-nums leading-none text-ink md:text-[88px]">{n}<span className="text-gold">%</span></p>
      </div>
    </motion.div>
  );
}

export function IntroProvider({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(false);
  const [show, setShow] = useState(true);
  useEffect(() => { if (reduce) { setShow(false); setDone(true); } }, [reduce]);
  useEffect(() => { document.documentElement.style.overflow = show ? "hidden" : ""; }, [show]);
  return (
    <IntroCtx.Provider value={done}>
      <AnimatePresence onExitComplete={() => setDone(true)}>
        {show && <Preloader key="pre" onDone={() => setShow(false)} />}
      </AnimatePresence>
      {children}
    </IntroCtx.Provider>
  );
}
