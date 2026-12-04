"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { GraduationCap } from "lucide-react";
import { Card, SectionHeading, TimelineNode } from "@/components/ui";

export interface EducationItem {
  id: string;
  institution: string;
  qualification: string;
  startYear: string;
  endYear: string | null;
  isCurrent: boolean;
  location: string;
  description: string;
}

export interface EducationSectionProps {
  items: EducationItem[];
}

function formatRange(item: EducationItem): string {
  if (item.isCurrent) return `${item.startYear} – Present`;
  if (item.endYear && item.endYear !== item.startYear) {
    return `${item.startYear} – ${item.endYear}`;
  }
  return item.startYear;
}

export function EducationSection({ items }: EducationSectionProps) {
  const prefersReduced = useReducedMotion();
  const timelineRef = React.useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 65%"],
  });

  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <section
      id="education"
      className="relative mx-auto max-w-5xl px-6 pt-10 pb-20 sm:pt-12 sm:pb-24 scroll-mt-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeading tag="education" title="Education" />
      </motion.div>

      <div ref={timelineRef} className="relative mt-14">
        {/* Desktop centered vertical track + scroll-filled silver line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-5 top-2 bottom-2 w-[1.5px] bg-border md:left-1/2 md:-translate-x-1/2"
        />
        <motion.div
          aria-hidden="true"
          style={prefersReduced ? undefined : { scaleY: lineScaleY }}
          className="pointer-events-none absolute left-5 top-2 bottom-2 w-[1.5px] origin-top bg-gradient-to-b from-silver via-silver/80 to-silver/20 md:left-1/2 md:-translate-x-1/2"
        />

        <div className="flex flex-col gap-10 md:gap-12">
          {items.map((item, index) => {
            const isLeft = index % 2 === 0;
            const dateLabel = formatRange(item);

            const cardElement = (
              <motion.div
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, x: isLeft ? -36 : 36 }
                }
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <Card interactive className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-text sm:text-lg">
                      {item.qualification}
                    </h3>
                    <span className="font-mono text-xs text-text-2">
                      {item.institution}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-text-2">{item.location}</p>
                  <p className="mt-3 text-sm leading-relaxed text-text-2">
                    {item.description}
                  </p>
                </Card>
              </motion.div>
            );

            const dateElement = (
              <div
                className={`pt-2.5 font-mono text-xs italic text-text-2 ${
                  isLeft ? "md:text-left" : "md:text-right"
                }`}
              >
                {dateLabel}
              </div>
            );

            return (
              <div key={item.id} className="relative">
                {/* Mobile layout: left-aligned node + stacked date & card */}
                <div className="flex items-start gap-5 md:hidden">
                  <div className="relative z-10 shrink-0">
                    <TimelineNode active>
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    </TimelineNode>
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <span className="font-mono text-xs italic text-text-2">
                      {dateLabel}
                    </span>
                    {cardElement}
                  </div>
                </div>

                {/* Desktop 3-column grid: card / 100px node column / date */}
                <div className="hidden md:grid md:grid-cols-[1fr_100px_1fr] md:items-start">
                  <div>{isLeft ? cardElement : dateElement}</div>
                  <div className="flex justify-center">
                    <motion.div
                      initial={prefersReduced ? false : { scale: 0.8, opacity: 0.5 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <TimelineNode active>
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                      </TimelineNode>
                    </motion.div>
                  </div>
                  <div>{isLeft ? dateElement : cardElement}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
