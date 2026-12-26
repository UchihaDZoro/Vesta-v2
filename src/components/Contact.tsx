import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRightIcon, CheckIcon, EnvelopeSimpleIcon, LinkedinLogoIcon } from "@phosphor-icons/react";
import { CATEGORIES, COMPANY } from "../data/content";
import { EASE, Label, Lines, Reveal } from "./ui";

type State = "idle" | "sending" | "sent" | "error";
type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Field({ label, name, type = "text", optional = false, textarea = false, autoComplete, error }: {
  label: string; name: string; type?: string; optional?: boolean; textarea?: boolean; autoComplete?: string; error?: string;
}) {
  const id = `f-${name}`;
  const cls = `body-3 w-full rounded-lg border bg-white/[0.04] px-3 py-2 text-ivory outline-none transition-colors duration-300 placeholder:text-ivory/30 focus:border-gold-light ${error ? "border-coral" : "border-white/15"}`;
  return (
    <div>
      <label htmlFor={id} className="title-4 mb-2 block text-ivory/70">
        {label} {optional && <span className="text-ivory/40">(optional)</span>}
      </label>
      {textarea ? (
        <textarea id={id} name={name} rows={4} maxLength={4000} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} className={`${cls} resize-none`} />
      ) : (
        <input id={id} name={name} type={type} autoComplete={autoComplete} maxLength={200} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} className={cls} />
      )}
      {error && <p id={`${id}-e`} className="caption-5 mt-1 text-[#ffb4a6]">{error}</p>}
    </div>
  );
}

export default function Contact() {
  const [cat, setCat] = useState<string>(CATEGORIES[0]);
  const [state, setState] = useState<State>("idle");
  const [err, setErr] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const next: Errors = {};
    if (!d.name?.trim()) next.name = "Please enter your name.";
    if (!EMAIL.test(d.email?.trim() ?? "")) next.email = "Please enter a valid email address.";
    if (!d.message?.trim()) next.message = "Please write a short message.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setState("sending");
    setErr("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, category: cat }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Your message could not be sent.");
      setState("sent");
      form.reset();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Your message could not be sent.");
      setState("error");
    }
  }

  return (
    <section id="contact" data-tone="dark" className="section bg-night text-ivory">
      <div className="wrap">
      <div className="relative grid gap-10 overflow-hidden rounded-[40px] border border-white/[0.06] bg-gradient-to-br from-[#1b1b18] to-[#0f0f0e] p-6 md:p-12 lg:grid-cols-12 lg:p-16">
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-gold/10 blur-[120px]" />
        <div className="flex flex-col justify-center lg:col-span-5">
          <Label dark>Contact</Label>
          <Lines lines={["Build safety", "with us."]} className="heading-1 mt-4" lineClass="tone-dark" />
          <Reveal delay={0.1}>
            <p className="body-3 mt-4 max-w-[480px] text-ivory/60">
              We are speaking with investors, institutions and pilot partners. Tell us a little about yourself and a
              founder will reply personally.
            </p>
            <div className="mt-8 flex flex-col gap-2">
              <a href={`mailto:${COMPANY.email}`} className="group flex w-fit items-center gap-3 rounded-lg py-2 pr-3 transition-colors duration-300 hover:text-gold-light">
                <EnvelopeSimpleIcon size={20} className="text-gold-light" />
                <span className="body-2">{COMPANY.email}</span>
              </a>
              <a href={COMPANY.linkedin} target="_blank" rel="noopener noreferrer" className="group flex w-fit items-center gap-3 rounded-lg py-2 pr-3 transition-colors duration-300 hover:text-gold-light">
                <LinkedinLogoIcon size={20} className="text-gold-light" />
                <span className="body-2">VESTA Wearables on LinkedIn</span>
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="rounded-[28px] border border-white/[0.08] bg-white/[0.03] p-6 md:p-8">
            <AnimatePresence mode="wait">
              {state === "sent" ? (
                <motion.div key="ok" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="grid min-h-[400px] place-items-center text-center" role="status">
                  <div>
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold-light text-night"><CheckIcon size={22} weight="bold" /></span>
                    <h3 className="heading-5 mt-6">Message sent to the founders</h3>
                    <p className="body-3 mx-auto mt-2 max-w-[360px] text-ivory/60">You will get a personal reply at the address you gave us.</p>
                    <button onClick={() => setState("idle")} className="btn button-sm btn-quiet mt-6 !text-gold-light">Send another message</button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
                  <fieldset>
                    <legend className="title-4 mb-2 text-ivory/70">I am reaching out as</legend>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map((c) => (
                        <button
                          type="button"
                          key={c}
                          onClick={() => setCat(c)}
                          aria-pressed={cat === c}
                          className={`button-sm rounded-lg border px-3 py-1 transition-colors duration-300 ${cat === c ? "border-gold-light bg-gold-light text-night" : "border-white/15 text-ivory/70 hover:text-ivory"}`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Full name" name="name" autoComplete="name" error={errors.name} />
                    <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
                  </div>
                  <Field label="Organisation" name="organization" autoComplete="organization" optional />
                  <Field label="Message" name="message" textarea error={errors.message} />
                  {/* spam trap: hidden from people, filled by bots */}
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                  {state === "error" && (
                    <p role="alert" className="body-6 rounded-lg border border-coral/40 px-3 py-2 text-[#ffb4a6]">
                      {err} Please try again, or email us at {COMPANY.email}.
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <p className="caption-5 text-ivory/40">We only use your details to reply to you.</p>
                    <button type="submit" disabled={state === "sending"} className="btn btn-lg btn-light button-md disabled:opacity-60">
                      {state === "sending" ? "Sending" : "Send message"} <ArrowUpRightIcon size={16} weight="bold" />
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
      </div>
    </section>
  );
}
