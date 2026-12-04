"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Card, Chip, SearchInput } from "@/components/ui";
import type { ProjectSummaryItem } from "@/components/sections/ProjectsSection";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "ALL", label: "All" },
  { id: "DEVOPS", label: "DevOps" },
  { id: "CLOUD", label: "Cloud" },
  { id: "FULLSTACK", label: "Full-stack" },
  { id: "COMPETITION", label: "Competition" },
];

export function ProjectsCatalog({
  initialProjects,
}: {
  initialProjects: ProjectSummaryItem[];
}) {
  const prefersReduced = useReducedMotion();
  const [category, setCategory] = React.useState("ALL");
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialProjects.filter((p) => {
      if (category !== "ALL" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.techs.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [initialProjects, category, search]);

  return (
    <div className="mt-10">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs font-medium transition-all cursor-pointer",
                  active
                    ? "border-silver-btn bg-silver-btn text-[#090909]"
                    : "border-border-strong bg-surface text-text-2 hover:border-silver/50 hover:text-text"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search projects or stack..."
          className="w-full sm:w-64"
        />
      </div>

      {filtered.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: prefersReduced ? 0 : idx * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Card interactive className="group flex h-full flex-col p-5">
                <Link
                  href={`/projects/${project.slug}`}
                  className="block overflow-hidden rounded-lg border border-border bg-surface-2"
                >
                  {project.coverUrl ? (
                    <div className="relative aspect-[16/10] w-full">
                      <Image
                        src={project.coverUrl}
                        alt={project.coverAlt ?? project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 360px"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[16/10] w-full flex-col gap-2.5 p-3.5 transition-transform duration-300 group-hover:scale-[1.03]">
                      <div className="h-2 w-1/3 rounded-full bg-elevated" />
                      <div className="flex-1 rounded bg-elevated/75" />
                      <div className="grid grid-cols-2 gap-2">
                        <div className="h-8 rounded bg-elevated/75" />
                        <div className="h-8 rounded bg-elevated/75" />
                      </div>
                    </div>
                  )}
                </Link>

                <div className="mt-4 flex flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-2">
                        {project.category}
                      </span>
                    </div>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="mt-1.5 block text-lg font-semibold text-text hover:text-silver"
                    >
                      {project.title}
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-sm text-text-2">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.techs.slice(0, 4).map((tech) => (
                      <Chip key={tech} subtle className="px-2.5 py-0.5 text-[11px]">
                        {tech}
                      </Chip>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 font-mono text-xs">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-silver hover:text-text"
                    >
                      Details →
                    </Link>
                    <div className="flex items-center gap-3">
                      {project.repoUrl ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-text-2 hover:text-text"
                        >
                          GitHub <ArrowUpRight className="h-3 w-3" />
                        </a>
                      ) : null}
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-text-2 hover:text-text"
                        >
                          Live <ArrowUpRight className="h-3 w-3" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-xl border border-border-strong bg-surface p-12 text-center text-sm text-text-2">
          No projects match your current filter.
        </div>
      )}
    </div>
  );
}
