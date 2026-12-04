import { MediaLibraryManager } from "@/components/admin/MediaLibraryManager";

export const instant = false;
import { listMedia } from "@/lib/repositories/media";

export default async function AdminMediaPage() {
  const rows = await listMedia();

  const items = rows.map((m) => {
    const c = m._count;
    const usageCount =
      c.profileAvatars +
      c.profileCvs +
      c.projectCovers +
      c.projectImages +
      c.achievementImages +
      c.certificationImage +
      c.workshopImages +
      c.volunteeringImages +
      c.blogCovers;
    return {
      id: m.id,
      storageKey: m.storageKey,
      url: m.url,
      mimeType: m.mimeType,
      sizeBytes: m.sizeBytes,
      alt: m.alt,
      usageCount,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Manage uploaded images and PDFs. Files currently in use cannot be
          deleted.
        </p>
      </div>
      <MediaLibraryManager items={items} />
    </div>
  );
}
