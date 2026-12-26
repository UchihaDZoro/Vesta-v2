import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { EASE } from "./ui";

/** A small pill that stays within reach once the hero has gone, and steps aside at the contact form. */
export default function FloatingCta() {
  const { scrollY } = useScroll();
  const [past, setPast] = useState(false);
  const [atContact, setAtContact] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setPast(y > window.innerHeight * 0.9));
  useEffect(() => {
    const el = document.getElementById("contact");
    if (!el) return;
    const o = new IntersectionObserver(([e]) => setAtContact(e.isIntersecting), { threshold: 0.15 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <AnimatePresence>
      {past && !atContact && (
        <motion.a
          href="#contact"
          className="btn btn-gold button-sm fixed bottom-4 right-4 z-40 !px-4 !py-3 md:!px-6 md:!py-3.5 md:text-[15px] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.7)] md:bottom-8 md:right-8"
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.9 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          Talk to the founders <ArrowUpRightIcon size={16} weight="bold" />
        </motion.a>
      )}
    </AnimatePresence>
  );
}
