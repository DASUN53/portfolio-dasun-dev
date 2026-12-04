import { JourneyCrudManager } from "@/components/admin/JourneyCrudManager";

export const instant = false;
import { db } from "@/lib/db";

export default async function AdminVolunteeringPage() {
  const rows = await db.volunteering.findMany({ orderBy: { date: "desc" } });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Volunteering
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Manage community, university club, and event volunteering roles.
        </p>
      </div>
      <JourneyCrudManager
        kind="volunteering"
        items={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.activity,
          organization: r.organization,
          date: r.date.toISOString(),
          status: r.status,
          role: r.role,
          description: r.description,
        }))}
      />
    </div>
  );
}
