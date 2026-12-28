"use client";

import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, Copy } from "./icons";

type FieldErrors = { name?: string; email?: string; message?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: { name: string; email: string; message: string }): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();
  if (name.length < 2) errors.name = "Please enter your name (at least 2 characters).";
  else if (name.length > 80) errors.name = "Name is too long (max 80 characters).";
  if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid e-mail address, like name@example.com.";
  if (message.length < 10) errors.message = "Please write a little more (at least 10 characters).";
  else if (message.length > 4000) errors.message = "Message is too long (max 4000 characters).";
  return errors;
}

export function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText("contact@gnzk.dev");
      setCopied(true);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = "contact@gnzk.dev";
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopied(true);
      } catch {
        setCopied(false);
      }
      ta.remove();
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="contact-email-wrap">
      <a className="contact-email" href="mailto:contact@gnzk.dev">
        contact@gnzk.dev
        <ArrowUpRight width={18} height={18} />
      </a>
      <button type="button" className="copy-btn" onClick={copy} aria-label="Copy e-mail address" data-testid="copy-email">
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span key="done" className="copy-inner is-copied" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.16 }}>
              <Check width={15} height={15} /> Copied
            </motion.span>
          ) : (
            <motion.span key="copy" className="copy-inner" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.16 }}>
              <Copy width={15} height={15} /> Copy
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "E-mail address copied to clipboard" : ""}</span>
    </div>
  );
}

export function ContactSection() {
  const reduce = useReducedMotion();
  const [values, setValues] = useState({ name: "", email: "", message: "", company: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const update = (field: "name" | "email" | "message" | "company", value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field as keyof FieldErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError("");
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = nextErrors.name ? "name" : nextErrors.email ? "email" : "message";
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: FieldErrors };
      if (res.ok && data.ok) {
        setStatus("success");
        return;
      }
      if (data.fields) setErrors(data.fields);
      setServerError(data.error || "Something went wrong. Please try again or e-mail us directly.");
      setStatus("error");
    } catch {
      setServerError("Could not reach the server. Please try again or e-mail us directly.");
      setStatus("error");
    }
  };

  const reset = () => {
    setValues({ name: "", email: "", message: "", company: "" });
    setErrors({});
    setServerError("");
    setStatus("idle");
  };

  return (
    <section id="contact" className="section contact-section" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact-grid">
          <div className="contact-intro">
            <p className="section-kicker">
              <span className="kicker-index">03</span>
              <span className="kicker-rule" />
              <span>Contact</span>
            </p>
            <h2 id="contact-title" className="display contact-title">
              Have a problem <em className="accent-italic gold">worth solving?</em>
            </h2>
            <p className="contact-lede">
              Tell us what you are trying to test, automate or run on your own hardware. A short note is enough to start
              the conversation.
            </p>
            <CopyEmail />
            <p className="contact-note">This is a demo form: messages are stored locally on this server and are not emailed yet.</p>
          </div>

          <div className="contact-card">
            <AnimatePresence mode="wait" initial={false}>
              {status === "success" ? (
                <motion.div
                  key="success"
                  className="form-success"
                  role="status"
                  data-testid="contact-success"
                  initial={{ opacity: 0, y: reduce ? 0 : 16, scale: reduce ? 1 : 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: reduce ? 0 : -10 }}
                  transition={{ duration: reduce ? 0.01 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="success-badge" aria-hidden="true">
                    <svg viewBox="0 0 52 52" width="52" height="52" fill="none">
                      <motion.circle cx="26" cy="26" r="24" stroke="currentColor" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0.01 : 0.6, ease: "easeOut" }} />
                      <motion.path d="m15 27 7.5 7.5L37.5 18.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0.01 : 0.4, delay: reduce ? 0 : 0.35, ease: "easeOut" }} />
                    </svg>
                  </span>
                  <h3>Message received.</h3>
                  <p>Thank you. It is safely stored on the server. In this demo nothing is sent by e-mail yet.</p>
                  <button type="button" className="btn btn-ghost" onClick={reset}>
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  ref={formRef}
                  className="contact-form"
                  onSubmit={onSubmit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0.01 : 0.2 }}
                >
                  <div className="form-row">
                    <div className="field">
                      <label htmlFor="contact-name">Name</label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Your name"
                        value={values.name}
                        onChange={(e) => update("name", e.target.value)}
                        aria-invalid={errors.name ? "true" : undefined}
                        aria-describedby={errors.name ? "error-name" : undefined}
                        maxLength={120}
                      />
                      <AnimatePresence>
                        {errors.name && (
                          <motion.p id="error-name" className="field-error" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                            {errors.name}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    <div className="field">
                      <label htmlFor="contact-email">E-mail</label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={values.email}
                        onChange={(e) => update("email", e.target.value)}
                        aria-invalid={errors.email ? "true" : undefined}
                        aria-describedby={errors.email ? "error-email" : undefined}
                        maxLength={254}
                      />
                      <AnimatePresence>
                        {errors.email && (
                          <motion.p id="error-email" className="field-error" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                            {errors.email}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="field">
                    <div className="label-row">
                      <label htmlFor="contact-message">Message</label>
                      <span className="char-count" aria-hidden="true">{values.message.length} / 4000</span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      placeholder="What are you working on? A few sentences are enough."
                      value={values.message}
                      onChange={(e) => update("message", e.target.value)}
                      aria-invalid={errors.message ? "true" : undefined}
                      aria-describedby={errors.message ? "error-message" : undefined}
                      maxLength={4500}
                    />
                    <AnimatePresence>
                      {errors.message && (
                        <motion.p id="error-message" className="field-error" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                          {errors.message}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Honeypot for bots: hidden from people, tempting for spam scripts. */}
                  <div className="hp-field" aria-hidden="true">
                    <label htmlFor="contact-company">Company (leave this field empty)</label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.company}
                      onChange={(e) => update("company", e.target.value)}
                    />
                  </div>

                  <AnimatePresence>
                    {serverError && (
                      <motion.p className="form-error" role="alert" data-testid="contact-error" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        {serverError}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <div className="form-foot">
                    <button type="submit" className="btn btn-gold submit-btn" disabled={status === "sending"} data-testid="contact-submit">
                      <AnimatePresence mode="wait" initial={false}>
                        {status === "sending" ? (
                          <motion.span key="sending" className="btn-inner" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
                            <span className="spinner" aria-hidden="true" />
                            Sending…
                          </motion.span>
                        ) : (
                          <motion.span key="idle" className="btn-inner" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
                            Send message
                            <ArrowUpRight width={15} height={15} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                    <p className="form-privacy">No newsletters. Just a reply.</p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
