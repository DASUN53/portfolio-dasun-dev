"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Chip, SectionHeading } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface ProjectSummaryItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  repoUrl: string | null;
  liveUrl: string | null;
  coverUrl: string | null;
  coverAlt: string | null;
  techs: string[];
}

export interface ProjectsSectionProps {
  projects: ProjectSummaryItem[];
}

function ProjectPreviewCard({
  project,
}: {
  project: ProjectSummaryItem;
}) {
  const prefersReduced = useReducedMotion();
  const ref = React.useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <motion.div
      ref={ref}
      style={prefersReduced ? undefined : { y }}
      className="group relative overflow-hidden rounded-xl border border-border-strong bg-surface p-4 shadow-[var(--shadow-card)] transition-colors duration-300 hover:border-[rgba(76,195,138,0.32)]"
    >
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`View ${project.title} details`}
        className="block"
      >
        {project.coverUrl ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-surface-2">
            <Image
              src={project.coverUrl}
              alt={project.coverAlt ?? `${project.title} preview`}
              fill
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          </div>
        ) : (
          /* Wireframe preview matching the design when no cover image is uploaded yet */
          <div className="flex aspect-[16/10] w-full flex-col gap-3 rounded-lg bg-surface-2/60 p-4 transition-transform duration-300 group-hover:scale-[1.02]">
            <div className="h-2.5 w-1/3 rounded-full bg-elevated" />
            <div className="flex-1 rounded-lg bg-elevated/75" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-12 rounded-lg bg-elevated/75" />
              <div className="h-12 rounded-lg bg-elevated/75" />
            </div>
          </div>
        )}
      </Link>
    </motion.div>
  );
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="projects"
      className="relative mx-auto max-w-5xl px-6 py-20 sm:py-24 scroll-mt-24"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeading tag="work" title="Projects" />
      </motion.div>

      <div className="mt-14 flex flex-col gap-20 lg:gap-24">
        {projects.map((project, index) => {
          const isEven = index % 2 === 0;

          return (
            <div
              key={project.id}
              className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-0"
            >
              {/* Preview Panel */}
              <div
                className={cn(
                  "lg:col-span-7",
                  isEven ? "lg:order-1" : "lg:order-2"
                )}
              >
                <ProjectPreviewCard project={project} />
              </div>

              {/* Overlapping Description & Meta */}
              <motion.div
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0, x: isEven ? 32 : -32 }
                }
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "relative z-10 flex flex-col gap-4 lg:col-span-5",
                  isEven
                    ? "lg:order-2 lg:items-end lg:text-right"
                    : "lg:order-1 lg:items-start lg:text-left"
                )}
              >
                <Link
                  href={`/projects/${project.slug}`}
                  className="text-2xl font-semibold tracking-tight text-text transition-colors hover:text-silver"
                >
                  {project.title}
                </Link>

                {/* Overlapping description card */}
                <div
                  className={cn(
                    "w-full rounded-xl border border-border-strong bg-surface/95 p-5 shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-xs",
                    isEven ? "lg:-ml-16 lg:w-[calc(100%+4rem)]" : "lg:-mr-16 lg:w-[calc(100%+4rem)]"
                  )}
                >
                  <p className="text-sm leading-relaxed text-text-2">
                    {project.summary}
                  </p>
                </div>

                {/* Tech Stack */}
                <div
                  className={cn(
                    "flex flex-wrap gap-2",
                    isEven ? "lg:justify-end" : "lg:justify-start"
                  )}
                >
                  {project.techs.map((tech) => (
                    <Chip key={tech} subtle className="text-[11px]">
                      {tech}
                    </Chip>
                  ))}
                </div>

                {/* Links */}
                <div
                  className={cn(
                    "flex items-center gap-5 font-mono text-xs",
                    isEven ? "lg:justify-end" : "lg:justify-start"
                  )}
                >
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-text transition-colors hover:text-silver"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span
                      title="Repository URL not added yet"
                      aria-disabled="true"
                      className="inline-flex items-center gap-1 text-text-muted cursor-not-allowed"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  )}

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-text transition-colors hover:text-silver"
                    >
                      <span>Live demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span
                      title="Live demo URL not added yet"
                      aria-disabled="true"
                      className="inline-flex items-center gap-1 text-text-muted cursor-not-allowed"
                    >
                      <span>Live demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* View all projects */}
      <div className="mt-14 flex justify-center">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface px-6 py-2.5 font-mono text-xs text-silver transition-all duration-200 hover:-translate-y-0.5 hover:border-silver/60 hover:text-text"
        >
          <span>View all projects</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
