"use client";

import { motion, useReducedMotion } from "motion/react";
import { Info } from "lucide-react";

export interface AboutSectionProps {
  paragraphs: string[];
}

export function AboutSection({ paragraphs }: AboutSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="about"
      className="relative mx-auto max-w-5xl px-6 pb-6 scroll-mt-24"
    >
      <div className="relative flex gap-6 sm:gap-10">
        {/* Left rail: aligned with the 124px Hero avatar center */}
        <div className="relative flex w-20 sm:w-[124px] shrink-0 flex-col items-center">
          {/* Top vertical line connecting from Hero */}
          <div
            aria-hidden="true"
            className="h-10 w-[1.5px] bg-silver/50"
          />

          {/* Info (i) icon node */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-silver/80 bg-surface text-silver shadow-[0_0_20px_rgba(191,196,206,0.3)]"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </motion.div>

          {/* Vertical line continuing down to the rounded bottom-left corner */}
          <div
            aria-hidden="true"
            className="w-[1.5px] flex-1 bg-gradient-to-b from-silver/60 via-silver/45 to-silver/55 min-h-[120px]"
          />
        </div>

        {/* About Me Content */}
        <div className="flex-1 pt-9 pb-8">
          {/* Title + left-to-right silver gradient rule */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-5"
          >
            <h2 className="shrink-0 text-2xl font-semibold tracking-[-0.02em] text-text sm:text-[30px]">
              About Me
            </h2>
            <motion.div
              aria-hidden="true"
              initial={prefersReduced ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="h-[1px] w-full max-w-md origin-left bg-gradient-to-r from-silver/70 via-silver/25 to-transparent"
            />
          </motion.div>

          {/* Three short paragraphs */}
          <div className="mt-6 flex max-w-2xl flex-col gap-4">
            {paragraphs.map((paragraph, index) => (
              <motion.p
                key={index}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="text-[15px] leading-[1.7] text-text-2 sm:text-base"
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        </div>
      </div>

      {/* Rounded bottom-left corner curving rightwards to the center */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative ml-[39.25px] sm:ml-[61.25px] h-7 w-[calc(50%-39.25px)] sm:w-[calc(50%-61.25px)] rounded-bl-3xl border-b-[1.5px] border-l-[1.5px] border-silver/55"
        style={{
          maskImage: "linear-gradient(to right, black 75%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, black 75%, transparent 100%)",
        }}
      />
    </section>
  );
}
