import type { Metadata } from "next";
import Image from "next/image";

export const instant = false;
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Chip } from "@/components/ui";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import {
  getAdjacentProjects,
  getPublishedProjectBySlug,
} from "@/lib/repositories/projects";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug).catch(() => null);
  if (!project) {
    return { title: "Project Not Found — Dasun.dev" };
  }
  return {
    title: `${project.title} — Dasun.dev`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug).catch(() => null);

  if (!project) {
    notFound();
  }

  const adjacent = await getAdjacentProjects(
    project.publishedAt,
    project.id
  ).catch(() => ({ prev: null, next: null }));

  return (
    <article className="mx-auto max-w-4xl px-6 pt-32 pb-24">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-text-2 hover:text-text"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>All projects</span>
      </Link>

      <div className="mt-6">
        <span className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
          {project.category}
        </span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-text sm:text-5xl">
          {project.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-text-2 sm:text-lg">
          {project.summary}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {project.techs.map((t) => (
            <Chip key={t.id}>{t.name}</Chip>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border-strong bg-surface px-5 text-xs font-medium text-text hover:border-silver/60 hover:bg-elevated"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-silver-btn px-5 text-xs font-medium text-[#090909] shadow-[var(--shadow-silver-btn)] hover:bg-white"
            >
              <span>Live demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>

      {project.coverMedia ? (
        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border-strong bg-surface">
          <Image
            src={project.coverMedia.url}
            alt={project.coverMedia.alt ?? project.title}
            fill
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
            priority
          />
        </div>
      ) : null}

      <div className="mt-10 border-t border-border pt-10">
        <MarkdownContent content={project.description} />
      </div>

      {project.images.length > 0 ? (
        <div className="mt-12">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-text-2">
            Gallery
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {project.images.map((img) => (
              <figure
                key={img.id}
                className="overflow-hidden rounded-xl border border-border-strong bg-surface"
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={img.media.url}
                    alt={img.caption ?? img.media.alt ?? project.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 430px"
                    className="object-cover"
                  />
                </div>
                {img.caption ? (
                  <figcaption className="px-4 py-2.5 text-xs text-text-2">
                    {img.caption}
                  </figcaption>
                ) : null}
              </figure>
            ))}
          </div>
        </div>
      ) : null}

      {(adjacent.prev || adjacent.next) && (
        <nav
          aria-label="Project navigation"
          className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8 font-mono text-xs"
        >
          {adjacent.prev ? (
            <Link
              href={`/projects/${adjacent.prev.slug}`}
              className="inline-flex items-center gap-2 text-text-2 hover:text-text"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{adjacent.prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {adjacent.next ? (
            <Link
              href={`/projects/${adjacent.next.slug}`}
              className="inline-flex items-center gap-2 text-text-2 hover:text-text"
            >
              <span>{adjacent.next.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </nav>
      )}
    </article>
  );
}
