import { JourneyCrudManager } from "@/components/admin/JourneyCrudManager";

export const instant = false;
import { db } from "@/lib/db";

export default async function AdminCertificationsPage() {
  const rows = await db.certification.findMany({
    orderBy: { issueDate: "desc" },
    include: { imageMedia: true },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Certifications
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Manage cloud, DevOps, and engineering certifications with verification
          links.
        </p>
      </div>
      <JourneyCrudManager
        kind="certification"
        items={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.name,
          organization: r.issuer,
          date: r.issueDate.toISOString(),
          status: r.status,
          credentialUrl: r.credentialUrl,
          imageMediaId: r.imageMediaId,
          imageUrl: r.imageMedia?.url ?? null,
        }))}
      />
    </div>
  );
}
