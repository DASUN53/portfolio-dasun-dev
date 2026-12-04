import { JourneyCrudManager } from "@/components/admin/JourneyCrudManager";

export const instant = false;
import { db } from "@/lib/db";

export default async function AdminAchievementsPage() {
  const rows = await db.achievement.findMany({
    orderBy: { date: "desc" },
    include: { imageMedia: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Achievements
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Manage awards, hackathons, and recognitions.
        </p>
      </div>
      <JourneyCrudManager
        kind="achievement"
        items={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          organization: r.organization,
          date: r.date.toISOString(),
          status: r.status,
          description: r.description,
          awardDetails: r.awardDetails,
          imageMediaId: r.imageMediaId,
          imageUrl: r.imageMedia?.url ?? null,
        }))}
      />
    </div>
  );
}
