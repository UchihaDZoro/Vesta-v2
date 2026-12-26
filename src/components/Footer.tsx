import { ArrowUp, Linkedin, Mail } from "lucide-react";
import { COMPANY, NAV } from "../data/content";
import { Wordmark } from "./Navbar";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-night text-ivory">
      <div aria-hidden className="hairline" />
      <div className="container-x py-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark light />
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ivory/60">
              AI smart glasses for women's safety. Designed and engineered in India by {COMPANY.legal}.
            </p>
          </div>
          <nav aria-label="Footer">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-gold-light/80">Explore</p>
            <ul className="mt-4 grid grid-cols-2 gap-y-2.5 text-[15px] text-ivory/70">
              {NAV.map((n) => <li key={n.href}><a href={n.href} className="hover:text-gold-light">{n.label}</a></li>)}
            </ul>
          </nav>
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-gold-light/80">Contact</p>
            <ul className="mt-4 space-y-2.5 text-[15px] text-ivory/70">
              <li><a href={`mailto:${COMPANY.email}`} className="inline-flex items-center gap-2 hover:text-gold-light"><Mail size={15} /> {COMPANY.email}</a></li>
              <li><a href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-gold-light"><Linkedin size={15} /> LinkedIn</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="display -mb-[0.2em] text-center text-[26vw] leading-[0.8] tracking-[0.06em] text-transparent [-webkit-text-stroke:1px_rgba(226,199,132,0.22)]">VESTA</p>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap items-center justify-between gap-4 py-6 text-[13px] text-ivory/45">
          <p>© {new Date().getFullYear()} {COMPANY.legal}. All rights reserved.</p>
          <a href="#top" className="inline-flex items-center gap-2 hover:text-gold-light">Back to top <ArrowUp size={14} /></a>
        </div>
      </div>
    </footer>
  );
}
