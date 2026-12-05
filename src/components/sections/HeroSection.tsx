"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { PetBot } from "@/components/bot/PetBot";

export interface HeroSectionProps {
  fullName: string;
  headline: string;
  intro: string;
  githubUrl: string;
  email?: string;
  phone?: string;
  avatarUrl: string;
  openToWork: boolean;
  openToWorkText: string;
}

const LINE_1 = "Hey,";
const LINE_2 = "I'm Dasun,";
const LINE_3 = "engineering what's next.";
const FULL_TEXT = `${LINE_1}\n${LINE_2}\n${LINE_3}`;

export function HeroSection({
  fullName,
  headline,
  intro,
  githubUrl,
  email,
  phone,
  avatarUrl,
  openToWork,
  openToWorkText,
}: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const buttonsRef = React.useRef<HTMLDivElement | null>(null);
  const [photoOpen, setPhotoOpen] = React.useState(false);
  const [typedCount, setTypedCount] = React.useState<number>(
    prefersReduced ? FULL_TEXT.length : 0
  );

  React.useEffect(() => {
    if (!photoOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPhotoOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [photoOpen]);

  // Typewriter effect on first load (~40ms per character, once, no loop)
  React.useEffect(() => {
    if (prefersReduced) return;

    let count = 0;
    const interval = window.setInterval(() => {
      count += 1;
      setTypedCount(count);
      if (count >= FULL_TEXT.length) {
        window.clearInterval(interval);
      }
    }, 38);

    return () => window.clearInterval(interval);
  }, [prefersReduced]);

  const effectiveCount = prefersReduced ? FULL_TEXT.length : typedCount;
  const l1End = LINE_1.length;
  const l2Start = l1End + 1;
  const l2End = l2Start + LINE_2.length;
  const l3Start = l2End + 1;

  const visibleL1 = FULL_TEXT.slice(0, Math.min(effectiveCount, l1End));
  const visibleL2 =
    effectiveCount > l2Start
      ? FULL_TEXT.slice(l2Start, Math.min(effectiveCount, l2End))
      : "";
  const visibleL3 =
    effectiveCount > l3Start ? FULL_TEXT.slice(l3Start, effectiveCount) : "";

  // Highlight the "D" in "Dasun" in silver
  const renderLine2 = () => {
    const dIndex = visibleL2.indexOf("D");
    if (dIndex === -1) return visibleL2;
    return (
      <>
        {visibleL2.slice(0, dIndex)}
        <span className="text-silver">D</span>
        {visibleL2.slice(dIndex + 1)}
      </>
    );
  };

  return (
    <section
      id="home"
      className="relative mx-auto max-w-5xl px-6 pt-32 pb-0 sm:pt-40 scroll-mt-24"
    >
      <div className="relative flex gap-6 sm:gap-10">
        {/* Left glowing vertical line + 124px circular avatar */}
        <div className="relative flex w-20 sm:w-[124px] flex-col items-center shrink-0">
          {/* Top vertical line segment */}
          <div
            aria-hidden="true"
            className="h-10 w-[1.5px] bg-gradient-to-b from-transparent to-silver/70"
          />

          {/* 124px Circular Avatar (click to enlarge) */}
          <motion.button
            type="button"
            aria-label={`Enlarge ${fullName} profile photo`}
            onClick={() => setPhotoOpen(true)}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="group relative h-20 w-20 sm:h-[124px] sm:w-[124px] rounded-full border-2 border-silver/80 bg-surface p-0.5 shadow-[0_0_26px_rgba(191,196,206,0.3)] transition-all duration-300 hover:scale-[1.04] hover:border-white hover:shadow-[0_0_34px_rgba(191,196,206,0.48)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver cursor-pointer"
          >
            <div className="relative h-full w-full overflow-hidden rounded-full bg-elevated">
              <Image
                src={avatarUrl}
                alt={`${fullName} avatar`}
                fill
                sizes="(max-width: 640px) 80px, 124px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                priority
              />
            </div>
          </motion.button>

          {/* Continuing vertical glowing line downwards into About */}
          <div
            aria-hidden="true"
            className="w-[1.5px] flex-1 bg-gradient-to-b from-silver/75 via-silver/55 to-silver/50 min-h-[120px]"
          />
        </div>

        {/* Hero Main Content */}
        <div className="flex-1 pt-2 pb-12 sm:pb-16">
          {/* Code-style mono label */}
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="font-mono text-xs tracking-[0.14em] text-text-2"
          >
            <span className="text-text-muted">{"<span>"}</span>{" "}
            <span className="text-silver lowercase">{headline}</span>{" "}
            <span className="text-text-muted">{"</span>"}</span>
          </motion.p>

          {/* Typing H1 */}
          <h1
            aria-label="Hey, I'm Dasun, engineering what's next."
            className="mt-5 min-h-[144px] sm:min-h-[225px] text-[clamp(2.25rem,5.4vw,4.25rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-text"
          >
            <span className="block">{visibleL1}</span>
            {effectiveCount > l2Start ? (
              <span className="block">{renderLine2()}</span>
            ) : null}
            {effectiveCount > l3Start ? (
              <span className="inline">
                {visibleL3}
                <span
                  aria-hidden="true"
                  className="ml-1 inline-block h-[0.88em] w-[3px] translate-y-[0.08em] bg-silver animate-pulse"
                />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-[0.88em] w-[3px] translate-y-[0.08em] bg-silver animate-pulse"
              />
            )}
          </h1>

          {/* Two-line intro */}
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-[15px] leading-[1.7] text-text-2 sm:text-[17px]"
          >
            {intro}
          </motion.p>

          {/* Action Buttons with 80ms stagger */}
          <div ref={buttonsRef} className="relative mt-7 flex flex-wrap items-center gap-3">
            <PetBot containerRef={buttonsRef} email={email} phone={phone} />
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                href="/#contact"
                className="inline-flex h-11 items-center justify-center rounded-full bg-silver-btn px-6 text-sm font-medium text-[#090909] shadow-[var(--shadow-silver-btn)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_28px_rgba(191,196,206,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver"
              >
                Contact me →
              </Link>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <a
                href="/api/cv"
                download="Dasun-CV.pdf"
                className="inline-flex h-11 items-center justify-center rounded-full border border-border-strong bg-surface/85 px-5 text-sm font-medium text-text transition-all duration-200 hover:-translate-y-0.5 hover:border-silver/60 hover:bg-elevated/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver"
              >
                Download CV ↓
              </a>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center rounded-full border border-border-strong bg-surface/85 px-5 text-sm font-medium text-text transition-all duration-200 hover:-translate-y-0.5 hover:border-silver/60 hover:bg-elevated/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-silver"
              >
                GitHub
              </a>
            </motion.div>
          </div>

          {/* Open to work status line */}
          {openToWork ? (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.44 }}
              className="mt-5 flex items-center gap-2.5 font-mono text-xs text-text-2"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-green-dot shadow-[0_0_10px_#4CC38A]"
              />
              <span>{openToWorkText}</span>
            </motion.div>
          ) : null}
        </div>
      </div>
      {/* Enlarged Circular Avatar Lightbox */}
      <AnimatePresence>
        {photoOpen ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${fullName} profile photo`}
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setPhotoOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col items-center"
            >
              <button
                type="button"
                aria-label="Close photo preview"
                onClick={() => setPhotoOpen(false)}
                className="mb-4 flex h-10 w-10 items-center justify-center rounded-full border border-border-strong bg-surface/90 text-text-2 transition-colors hover:border-silver hover:text-text cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="relative h-64 w-64 sm:h-80 sm:w-80 rounded-full border-2 border-silver/90 bg-surface p-1 shadow-[0_0_50px_rgba(191,196,206,0.35)]">
                <div className="relative h-full w-full overflow-hidden rounded-full bg-elevated">
                  <Image
                    src={avatarUrl}
                    alt={`${fullName} profile photo`}
                    fill
                    sizes="(max-width: 640px) 256px, 320px"
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
