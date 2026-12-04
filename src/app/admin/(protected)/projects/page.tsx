import { ProjectsManager } from "@/components/admin/ProjectsManager";

export const instant = false;
import { listAdminProjects } from "@/lib/repositories/projects";

export default async function AdminProjectsPage() {
  const { items } = await listAdminProjects({ pageSize: 50 });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Projects
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Create, edit, feature, and publish portfolio projects.
        </p>
      </div>
      <ProjectsManager
        items={items.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          summary: p.summary,
          description: p.description,
          category: p.category,
          status: p.status,
          featured: p.featured,
          repoUrl: p.repoUrl,
          liveUrl: p.liveUrl,
          coverMediaId: p.coverMediaId,
          coverUrl: p.coverMedia?.url ?? null,
          sortOrder: p.sortOrder,
          techs: p.techs.map((t) => t.name),
          updatedAt: p.updatedAt.toISOString(),
        }))}
      />
    </div>
  );
}
