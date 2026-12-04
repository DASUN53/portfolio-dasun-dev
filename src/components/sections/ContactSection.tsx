"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import {
  Button,
  Card,
  FormField,
  SectionHeading,
  Textarea,
  TextInput,
} from "@/components/ui";
import { contactSchema } from "@/lib/validation/contact";
import { zodIssuesToFieldErrors } from "@/lib/validation/common";

export interface ContactSectionProps {
  email: string;
  githubUrl: string;
  linkedinUrl: string;
}

function formatDisplayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
}

export function ContactSection({
  email,
  githubUrl,
  linkedinUrl,
}: ContactSectionProps) {
  const prefersReduced = useReducedMotion();
  const [name, setName] = React.useState("");
  const [senderEmail, setSenderEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [body, setBody] = React.useState("");
  const [website, setWebsite] = React.useState(""); // honeypot

  const [fieldErrors, setFieldErrors] = React.useState<
    Record<string, string[]>
  >({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const errorSummaryRef = React.useRef<HTMLDivElement | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed = contactSchema.safeParse({
      name,
      email: senderEmail,
      subject,
      body,
      website,
    });

    if (!parsed.success) {
      const errors = zodIssuesToFieldErrors(parsed.error);
      setFieldErrors(errors);
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: { message: string; fields?: Record<string, string[]> };
      };

      if (!res.ok || !json.ok) {
        if (json.error?.fields) {
          setFieldErrors(json.error.fields);
        }
        setFormError(
          json.error?.message ?? "Unable to send message. Please try again."
        );
        window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
        return;
      }

      setSubmitted(true);
    } catch {
      setFormError("Network error while sending message. Please try again.");
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setName("");
    setSenderEmail("");
    setSubject("");
    setBody("");
    setWebsite("");
    setFieldErrors({});
    setFormError(null);
    setSubmitted(false);
  };

  const hasAnyError =
    Boolean(formError) || Object.keys(fieldErrors).length > 0;

  return (
    <section
      id="contact"
      className="relative mx-auto max-w-5xl px-6 py-20 sm:py-24 scroll-mt-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeading tag="contact" title="Let's Talk" />
      </motion.div>

      <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* Left column: display headline & direct links */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <h3 className="text-3xl font-extrabold uppercase leading-[1.1] tracking-tight text-text sm:text-4xl">
            LET&apos;S BUILD
            <br />
            <span className="text-silver">{"{"}</span>
            SOMETHING GREAT
            <span className="text-silver">{"}"}</span>
            <br />
            TOGETHER.
          </h3>

          <p className="mt-5 max-w-sm text-sm leading-relaxed text-text-2">
            Open to internships, collaborations and conversations about
            software, DevOps and cloud.
          </p>

          <div className="mt-8 flex flex-col border-t border-border">
            <div className="flex items-center justify-between gap-4 border-b border-border py-3.5 text-sm">
              <span className="text-text-2">Email</span>
              <a
                href={`mailto:${email}`}
                className="font-mono text-xs text-text transition-colors hover:text-silver"
              >
                {email}
              </a>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-border py-3.5 text-sm">
              <span className="text-text-2">GitHub</span>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-text transition-colors hover:text-silver"
              >
                {formatDisplayUrl(githubUrl)}
              </a>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-border py-3.5 text-sm">
              <span className="text-text-2">LinkedIn</span>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-text transition-colors hover:text-silver"
              >
                {formatDisplayUrl(linkedinUrl)}
              </a>
            </div>
          </div>
        </motion.div>

        {/* Right column: validated contact form */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <Card className="p-6 sm:p-8">
            {submitted ? (
              <div className="flex flex-col items-center py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-silver/60 bg-elevated text-silver shadow-[var(--shadow-silver-btn)]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="mt-4 text-xl font-semibold text-text">
                  Message sent
                </h4>
                <p className="mt-2 max-w-sm text-sm text-text-2">
                  Thanks for reaching out. Your message has been saved and I
                  will get back to you soon.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="mt-6"
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                {hasAnyError ? (
                  <div
                    ref={errorSummaryRef}
                    tabIndex={-1}
                    role="alert"
                    className="rounded-lg border border-silver/60 bg-surface-2 px-4 py-2.5 text-xs text-silver focus:outline-none"
                  >
                    {formError ?? "Please fix the errors highlighted below."}
                  </div>
                ) : null}

                {/* Hidden honeypot field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <FormField
                  id="contact-name"
                  label="Name"
                  required
                  error={fieldErrors.name?.[0]}
                >
                  <TextInput
                    id="contact-name"
                    name="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    hasError={Boolean(fieldErrors.name?.[0])}
                    aria-describedby={
                      fieldErrors.name?.[0] ? "contact-name-error" : undefined
                    }
                  />
                </FormField>

                <FormField
                  id="contact-email"
                  label="Email"
                  required
                  error={fieldErrors.email?.[0]}
                >
                  <TextInput
                    id="contact-email"
                    name="email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@example.com"
                    hasError={Boolean(fieldErrors.email?.[0])}
                    aria-describedby={
                      fieldErrors.email?.[0] ? "contact-email-error" : undefined
                    }
                  />
                </FormField>

                <FormField
                  id="contact-subject"
                  label="Subject"
                  required
                  error={fieldErrors.subject?.[0]}
                >
                  <TextInput
                    id="contact-subject"
                    name="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Internship, project collaboration, or inquiry"
                    hasError={Boolean(fieldErrors.subject?.[0])}
                    aria-describedby={
                      fieldErrors.subject?.[0]
                        ? "contact-subject-error"
                        : undefined
                    }
                  />
                </FormField>

                <FormField
                  id="contact-message"
                  label="Message"
                  required
                  error={fieldErrors.body?.[0]}
                >
                  <Textarea
                    id="contact-message"
                    name="body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Tell me a little about what you're building..."
                    hasError={Boolean(fieldErrors.body?.[0])}
                    aria-describedby={
                      fieldErrors.body?.[0]
                        ? "contact-message-error"
                        : undefined
                    }
                  />
                </FormField>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    loading={submitting}
                  >
                    Send message →
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
