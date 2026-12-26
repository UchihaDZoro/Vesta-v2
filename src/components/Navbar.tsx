import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { NAV } from "../data/content";
import { EASE } from "./ui";

export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <a href="#top" className="flex items-center gap-2" aria-label="VESTA home">
      <img src="/media/logo.webp" alt="" width={32} height={32} className="h-8 w-8 rounded-full" />
      <span className={`title-4 font-semibold tracking-[0.3em] ${dark ? "text-ivory" : "text-ink"}`}>VESTA</span>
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
  const [dark, setDark] = useState(false);

  // current section, and whether the bar sits over a dark section
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        setActive(el.id);
        setDark(el.dataset.tone === "dark");
      }),
      { rootMargin: "-10% 0px -85% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const bar = dark ? "bg-night/70 border-white/10 text-ivory" : "bg-ivory/75 border-line text-ink";

  return (
    <>
      <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <nav
          aria-label="Main"
          className={`flex w-full max-w-fit items-center gap-2 rounded-2xl border py-2 pl-3 pr-2 backdrop-blur-xl transition-colors duration-500 ${bar} max-lg:max-w-none max-lg:justify-between`}
        >
          <Wordmark dark={dark} />
          <ul className="ml-6 hidden items-center lg:flex">
            {NAV.map((n) => {
              const on = active === n.href.slice(1);
              return (
                <li key={n.href}>
                  <a
                    href={n.href}
                    aria-current={on ? "true" : undefined}
                    className={`title-4 relative block rounded-lg px-3 py-2 transition-colors duration-300 ${on ? "" : dark ? "text-ivory/60 hover:text-ivory" : "text-ink-soft hover:text-ink"}`}
                  >
                    {on && (
                      <motion.span layoutId="nav-on" className={`absolute inset-0 -z-10 rounded-lg ${dark ? "bg-white/10" : "bg-ink/[0.06]"}`} transition={{ duration: 0.5, ease: EASE }} />
                    )}
                    {n.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <a href="#contact" className={`btn button-sm ml-4 hidden sm:inline-flex ${dark ? "btn-light" : "btn-primary"}`}>
            Investor enquiry <ArrowUpRightIcon size={14} weight="bold" />
          </a>
          <button
            className="grid h-10 w-10 place-items-center rounded-lg lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            <Toggle open={open} />
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col bg-ivory/95 px-6 pb-8 pt-24 backdrop-blur-2xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <ul className="flex flex-col">
              {NAV.map((n, i) => (
                <motion.li key={n.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.06, 0.4), duration: 0.5, ease: EASE }}>
                  <a href={n.href} onClick={() => setOpen(false)} className="heading-3 block border-b border-line py-3 text-ink">
                    {n.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.a
              href="#contact"
              onClick={() => setOpen(false)}
              className="btn btn-lg btn-primary button-md mt-auto w-full"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5, ease: EASE }}
            >
              Investor enquiry <ArrowUpRightIcon size={16} weight="bold" />
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
