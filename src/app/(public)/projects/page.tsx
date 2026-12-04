import type { Metadata } from "next";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { ArrowLeft } from "lucide-react";
import { ProjectsCatalog } from "@/components/public/ProjectsCatalog";
import type { ProjectSummaryItem } from "@/components/sections/ProjectsSection";
import { SectionHeading } from "@/components/ui";
import { listPublicProjects } from "@/lib/repositories/projects";
import { CACHE_TAGS } from "@/lib/services/cache";

export const metadata: Metadata = {
  title: "Projects — Dasun.dev",
  description:
    "Full-stack, DevOps, cloud, and competition projects built by Dasun.",
};

const getCachedProjects = unstable_cache(
  async () => listPublicProjects(),
  ["all-public-projects"],
  { tags: [CACHE_TAGS.projects], revalidate: 60 }
);

export default async function ProjectsPage() {
  let projects: ProjectSummaryItem[] = [];
  try {
    const rows = await getCachedProjects();
    projects = rows.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      summary: item.summary,
      category: item.category,
      repoUrl: item.repoUrl,
      liveUrl: item.liveUrl,
      coverUrl: item.coverMedia?.url ?? null,
      coverAlt: item.coverMedia?.alt ?? null,
      techs: item.techs.map((t) => t.name),
    }));
  } catch {
    projects = [];
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pt-32 pb-24">
      <Link
        href="/#projects"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-text-2 hover:text-text"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to home</span>
      </Link>

      <div className="mt-6">
        <SectionHeading
          align="left"
          tag="work"
          title="All Projects"
          subtitle="Full-stack applications, DevOps tooling, cloud experiments, and competition builds."
        />
      </div>

      <ProjectsCatalog initialProjects={projects} />
    </div>
  );
}
