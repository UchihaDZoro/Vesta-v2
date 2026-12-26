import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { NAV } from "../data/content";
import { EASE } from "./ui";
import { lockScroll } from "./SmoothScroll";

export function Wordmark({ dark = true }: { dark?: boolean }) {
  return (
    <a href="#top" className="flex shrink-0 items-center gap-2" aria-label="VESTA home">
      <img src="/media/logo.webp" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
      <span className={`font-display text-[15px] font-medium tracking-[0.28em] ${dark ? "text-ivory" : "text-ink"}`}>VESTA</span>
    </a>
  );
}

/** Two lines that turn into a cross. */
function Toggle({ open }: { open: boolean }) {
  const line = "absolute left-0 h-[1.5px] w-5 rounded-full bg-current";
  return (
    <span className="relative block h-3.5 w-5" aria-hidden>
      <motion.span className={line} style={{ top: 2 }} animate={open ? { y: 4, rotate: 45 } : { y: 0, rotate: 0 }} transition={{ duration: 0.5, ease: EASE }} />
      <motion.span className={line} style={{ top: 10 }} animate={open ? { y: -4, rotate: -45 } : { y: 0, rotate: 0 }} transition={{ duration: 0.5, ease: EASE }} />
    </span>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("top");
  const [compact, setCompact] = useState(false);
  const [hover, setHover] = useState(false);
  const last = useRef(0);
  const { scrollY } = useScroll();

  // the bar folds its links away while reading down, and opens again on the way back up
  useMotionValueEvent(scrollY, "change", (y) => {
    const dy = y - last.current;
    if (Math.abs(dy) > 4) setCompact(y > 140 && dy > 0);
    last.current = y;
  });

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive((e.target as HTMLElement).id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    lockScroll(open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const folded = compact && !hover;

  return (
    <>
      <header className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 md:top-4">
        <motion.nav
          layout
          transition={{ layout: { duration: 0.6, ease: EASE } }}
          aria-label="Main"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className="glass flex items-center rounded-full !bg-[#141414]/75 py-1.5 pl-3 pr-1.5 text-ivory max-lg:w-full max-lg:justify-between"
        >
          <motion.div layout="position"><Wordmark /></motion.div>
          <AnimatePresence initial={false}>
            {!folded && (
              <motion.ul
                key="links"
                className="hidden items-center overflow-hidden lg:flex"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <li className="w-6" aria-hidden />
                {NAV.map((n) => {
                  const on = active === n.href.slice(1);
                  return (
                    <li key={n.href}>
                      <a
                        href={n.href}
                        aria-current={on ? "true" : undefined}
                        className={`title-4 relative block whitespace-nowrap rounded-full px-3 py-2 transition-colors duration-300 ${on ? "text-ivory" : "text-ivory/55 hover:text-ivory"}`}
                      >
                        {on && <motion.span layoutId="nav-on" className="absolute inset-0 -z-10 rounded-full bg-white/10" transition={{ duration: 0.5, ease: EASE }} />}
                        {n.label}
                      </a>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
          <motion.a layout="position" href="#contact" className="btn btn-gold button-sm ml-3 hidden sm:inline-flex">
            Investor enquiry <ArrowUpRightIcon size={14} weight="bold" />
          </motion.a>
          <button
            className="grid h-10 w-10 place-items-center rounded-full lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            <Toggle open={open} />
          </button>
        </motion.nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col bg-night/90 px-6 pb-8 pt-24 backdrop-blur-2xl lg:hidden"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.7, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <ul className="flex flex-col">
              {NAV.map((n, i) => (
                <motion.li key={n.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + Math.min(i * 0.05, 0.35), duration: 0.5, ease: EASE }}>
                  <a href={n.href} onClick={() => setOpen(false)} className="heading-3 block border-b border-white/10 py-3 text-ivory">
                    {n.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.a
              href="#contact"
              onClick={() => setOpen(false)}
              className="btn btn-lg btn-gold button-md mt-auto w-full"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5, ease: EASE }}
            >
              Investor enquiry <ArrowUpRightIcon size={16} weight="bold" />
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
