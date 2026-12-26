import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Linkedin, Loader2, Mail } from "lucide-react";
import { CATEGORIES, COMPANY } from "../data/content";
import { EASE, Eyebrow, PulseLine, Reveal, SplitHeading } from "./ui";
import { Dust, Sheet } from "./fx";

type State = "idle" | "sending" | "sent" | "error";

function Field({ label, name, type = "text", required = false, textarea = false, autoComplete }: {
  label: string; name: string; type?: string; required?: boolean; textarea?: boolean; autoComplete?: string;
}) {
  const cls = "peer w-full rounded-2xl border border-white/12 bg-white/[0.04] px-4 pb-3 pt-7 text-[15px] text-ivory placeholder-transparent outline-none transition-colors focus:border-gold-light/70 focus:bg-white/[0.07]";
  return (
    <label className="relative block">
      {textarea ? (
        <textarea name={name} required={required} rows={5} placeholder={label} maxLength={4000} className={`${cls} resize-none`} />
      ) : (
        <input name={name} type={type} required={required} placeholder={label} autoComplete={autoComplete} maxLength={200} className={cls} />
      )}
      <span className="pointer-events-none absolute left-4 top-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ivory/50 transition-all peer-placeholder-shown:top-[18px] peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-medium peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2.5 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.14em] peer-focus:text-gold-light">
        {label}{required ? "" : " (optional)"}
      </span>
    </label>
  );
}

export default function Contact() {
  const [cat, setCat] = useState<string>(CATEGORIES[0]);
  const [state, setState] = useState<State>("idle");
  const [err, setErr] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState("sending");
    setErr("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, category: cat }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Something went wrong. Please try again.");
      setState("sent");
      form.reset();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong. Please try again.");
      setState("error");
    }
  }

  return (
    <Sheet id="contact" className="grain relative isolate bg-night py-28 text-ivory md:py-40">
      <Dust className="absolute inset-0 -z-10 h-full w-full" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_0%_100%,rgba(31,107,104,0.45),transparent_70%),radial-gradient(40%_50%_at_100%_0%,rgba(184,145,63,0.2),transparent_70%)]" />
      <div className="container-x grid gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <Eyebrow light>Get in touch</Eyebrow>
          <SplitHeading text="Help us make safety *something you wear.*" className="display mt-6 text-[clamp(42px,5.4vw,78px)] text-ivory" />
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ivory/70">
              We are talking with investors, institutions and pilot partners. Tell us a little about yourself and a
              founder will reply personally.
            </p>
            <PulseLine className="mt-10 w-full max-w-md" width={460} />
            <div className="mt-10 space-y-6">
              <a href={`mailto:${COMPANY.email}`} className="group flex items-center gap-4 rounded-2xl p-2 -m-2 transition-colors hover:bg-white/5">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-white/5 text-gold-light ring-1 ring-white/10"><Mail size={18} /></span>
                <span>
                  <span className="block text-[12px] font-semibold uppercase tracking-[0.16em] text-ivory/50">Email</span>
                  <span className="text-[16px] text-ivory group-hover:text-gold-light">{COMPANY.email}</span>
                </span>
              </a>
              <a href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 rounded-2xl p-2 -m-2 transition-colors hover:bg-white/5">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-white/5 text-gold-light ring-1 ring-white/10"><Linkedin size={18} /></span>
                <span>
                  <span className="block text-[12px] font-semibold uppercase tracking-[0.16em] text-ivory/50">LinkedIn</span>
                  <span className="text-[16px] text-ivory group-hover:text-gold-light">VESTA Wearables</span>
                </span>
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="glass-dark ring-gold relative overflow-hidden rounded-[32px] p-6 md:p-10">
            <AnimatePresence mode="wait">
              {state === "sent" ? (
                <motion.div key="ok" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: EASE }} className="grid min-h-[480px] place-items-center text-center" role="status">
                  <div>
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gold-light text-ink">
                      <Check size={34} strokeWidth={2.4} />
                    </motion.div>
                    <h3 className="display mt-8 text-5xl">Thank you.</h3>
                    <p className="mx-auto mt-3 max-w-sm text-ivory/70">Your message is with the founders. Expect a personal reply soon.</p>
                    <button onClick={() => setState("idle")} className="mt-8 text-[14px] font-semibold text-gold-light underline underline-offset-4">Send another message</button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4" noValidate={false}>
                  <fieldset>
                    <legend className="mb-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-ivory/50">I am reaching out as</legend>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((c) => (
                        <button type="button" key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
                          className={`relative rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${cat === c ? "text-ink" : "text-ivory/70 ring-1 ring-white/15 hover:text-ivory"}`}>
                          {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-gold-light" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                          <span className="relative">{c}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Full name" name="name" required autoComplete="name" />
                    <Field label="Email" name="email" type="email" required autoComplete="email" />
                  </div>
                  <Field label="Organisation" name="organization" autoComplete="organization" />
                  <Field label="Message" name="message" required textarea />
                  {/* spam trap: hidden from people, filled by bots */}
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                  <AnimatePresence>
                    {state === "error" && (
                      <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} role="alert" className="rounded-xl bg-coral/10 px-4 py-3 text-[14px] text-[#ffb4a6] ring-1 ring-coral/30">
                        {err} You can also email us at {COMPANY.email}.
                      </motion.p>
                    )}
                  </AnimatePresence>
                  <button type="submit" disabled={state === "sending"} className="btn mt-2 w-full justify-center bg-gold-light text-ink hover:bg-[#ecd59a] disabled:opacity-70">
                    {state === "sending" ? <><Loader2 size={17} className="animate-spin" /> Sending</> : <>Send message <ArrowUpRight size={17} /></>}
                  </button>
                  <p className="text-center text-[12px] text-ivory/40">We only use your details to reply to you.</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </Sheet>
  );
}
