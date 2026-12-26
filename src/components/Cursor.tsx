import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

/** Gold ring cursor that trails the pointer and swells over interactive elements. Desktop only. */
export default function Cursor() {
  const [on, setOn] = useState(false);
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 300, damping: 28, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 300, damping: 28, mass: 0.5 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return;
    setOn(true);
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      const t = e.target as HTMLElement;
      setHover(!!t.closest("a,button,[role=tab],label,input,textarea,canvas"));
    };
    const d = () => setDown(true), u = () => setDown(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", d);
    window.addEventListener("pointerup", u);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", d);
      window.removeEventListener("pointerup", u);
    };
  }, [x, y]);

  if (!on) return null;
  return (
    <>
      <motion.div aria-hidden style={{ x: rx, y: ry }} className="pointer-events-none fixed left-0 top-0 z-[300] -ml-5 -mt-5">
        <motion.div
          animate={{ scale: down ? 0.75 : hover ? 1.7 : 1, backgroundColor: hover ? "rgba(226,199,132,0.16)" : "rgba(226,199,132,0)" }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="h-10 w-10 rounded-full border border-gold/80 backdrop-blur-[1px]"
        />
      </motion.div>
      <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-[301] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-coral" />
    </>
  );
}
