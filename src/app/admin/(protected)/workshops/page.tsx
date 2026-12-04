import { JourneyCrudManager } from "@/components/admin/JourneyCrudManager";

export const instant = false;
import { db } from "@/lib/db";

export default async function AdminWorkshopsPage() {
  const rows = await db.workshop.findMany({ orderBy: { date: "desc" } });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Workshops
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Manage technical workshops and sessions attended or delivered.
        </p>
      </div>
      <JourneyCrudManager
        kind="workshop"
        items={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.name,
          organization: r.organizer,
          date: r.date.toISOString(),
          status: r.status,
          location: r.location,
          topics: r.topics,
        }))}
      />
    </div>
  );
}
