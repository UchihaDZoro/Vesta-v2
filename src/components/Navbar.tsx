import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { NAV } from "../data/content";
import { EASE } from "./ui";

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-3 group" aria-label="VESTA home">
      <img src="/media/logo.webp" alt="" width={40} height={40} className="h-10 w-10 rounded-full shadow-[0_4px_14px_-6px_rgba(138,106,38,0.6)] transition-transform duration-700 group-hover:rotate-[20deg]" />
      <span className={`text-[15px] font-semibold tracking-[0.42em] ${light ? "text-ivory" : "text-ink"}`}>VESTA</span>
    </a>
  );
}

export default function Navbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > 640 && y > prev && !open);
  });

  useEffect(() => {
    const ids = NAV.map((n) => n.href.slice(1));
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden ? -100 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="fixed inset-x-0 top-0 z-50 pt-3 md:pt-4"
      >
        <div className="container-x">
          <nav
            aria-label="Main"
            className={`flex h-16 items-center justify-between rounded-full pl-3 pr-2 transition-all duration-700 ${
              scrolled
                ? "bg-ivory/75 shadow-[0_10px_40px_-18px_rgba(18,40,58,0.35)] ring-1 ring-line/80 backdrop-blur-xl"
                : "bg-transparent"
            }`}
          >
            <Wordmark />
            <ul className="hidden items-center gap-1 lg:flex">
              {NAV.map((n) => {
                const on = active === n.href.slice(1);
                return (
                  <li key={n.href}>
                    <a href={n.href} className={`relative rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${on ? "text-ink" : "text-ink-soft hover:text-ink"}`}>
                      {on && (
                        <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-paper ring-1 ring-line" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                      )}
                      {n.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-2">
              <a href="#contact" className="btn btn-primary hidden !h-12 !px-5 text-[14px] sm:inline-flex">
                Investor enquiry <ArrowUpRight size={16} />
              </a>
              <button
                className="grid h-12 w-12 place-items-center rounded-full text-ink ring-1 ring-line lg:hidden"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-expanded={open}
              >
                <Menu size={20} />
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] bg-night text-ivory lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 44px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 44px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 44px)" }}
            transition={{ duration: 0.8, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="container-x flex h-[76px] items-center justify-between pt-3">
              <Wordmark light />
              <button className="grid h-12 w-12 place-items-center rounded-full ring-1 ring-white/20" onClick={() => setOpen(false)} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <ul className="container-x mt-10 space-y-2">
              {NAV.map((n, i) => (
                <motion.li key={n.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: EASE }}>
                  <a href={n.href} onClick={() => setOpen(false)} className="display block py-2 text-5xl text-ivory/90 hover:text-gold-light">
                    {n.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div className="container-x absolute bottom-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
              <a href="#contact" onClick={() => setOpen(false)} className="btn w-full justify-center bg-gold-light text-ink">
                Investor enquiry <ArrowUpRight size={16} />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
