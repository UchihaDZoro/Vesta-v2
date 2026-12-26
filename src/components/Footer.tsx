import { ArrowUpIcon } from "@phosphor-icons/react";
import { COMPANY, NAV } from "../data/content";
import { Wordmark } from "./Navbar";

export default function Footer() {
  return (
    <footer data-tone="dark" className="snap-end border-t border-white/10 bg-night py-12 text-ivory" style={{ scrollSnapAlign: "end" }}>
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark dark />
            <p className="body-6 mt-4 max-w-[360px] text-ivory/50">
              AI smart glasses for women's safety. Designed and engineered in India by {COMPANY.legal}.
            </p>
          </div>
          <nav aria-label="Footer" className="md:col-span-4">
            <p className="caption-3 text-ivory/40">Explore</p>
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {NAV.map((n) => (
                <li key={n.href}><a href={n.href} className="body-6 text-ivory/70 transition-colors duration-300 hover:text-ivory">{n.label}</a></li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            <p className="caption-3 text-ivory/40">Contact</p>
            <ul className="mt-4 flex flex-col gap-2">
              <li><a href={`mailto:${COMPANY.email}`} className="body-6 text-ivory/70 transition-colors duration-300 hover:text-ivory">{COMPANY.email}</a></li>
              <li><a href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer" className="body-6 text-ivory/70 transition-colors duration-300 hover:text-ivory">LinkedIn</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-6">
          <p className="caption-5 text-ivory/40">© {new Date().getFullYear()} {COMPANY.legal}. All rights reserved.</p>
          <a href="#top" className="caption-5 flex items-center gap-2 text-ivory/60 transition-colors duration-300 hover:text-ivory">
            Back to top <ArrowUpIcon size={12} />
          </a>
        </div>
      </div>
    </footer>
  );
}
