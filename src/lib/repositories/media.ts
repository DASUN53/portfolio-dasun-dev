import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export async function createMediaRecord(data: Prisma.MediaUncheckedCreateInput) {
  return db.media.create({ data });
}

export async function getMediaById(id: string) {
  return db.media.findUnique({ where: { id } });
}

export async function listMedia(search?: string) {
  return db.media.findMany({
    where: search?.trim()
      ? {
          OR: [
            { alt: { contains: search.trim(), mode: "insensitive" } },
            { storageKey: { contains: search.trim(), mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          profileAvatars: true,
          profileCvs: true,
          projectCovers: true,
          projectImages: true,
          achievementImages: true,
          certificationImage: true,
          workshopImages: true,
          volunteeringImages: true,
          blogCovers: true,
        },
      },
    },
  });
}

export async function countMediaUsage(id: string): Promise<number> {
  const media = await db.media.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          profileAvatars: true,
          profileCvs: true,
          projectCovers: true,
          projectImages: true,
          achievementImages: true,
          certificationImage: true,
          workshopImages: true,
          volunteeringImages: true,
          blogCovers: true,
        },
      },
    },
  });
  if (!media) return 0;

  const c = media._count;
  return (
    c.profileAvatars +
    c.profileCvs +
    c.projectCovers +
    c.projectImages +
    c.achievementImages +
    c.certificationImage +
    c.workshopImages +
    c.volunteeringImages +
    c.blogCovers
  );
}

export async function deleteMediaRecord(id: string) {
  return db.media.delete({ where: { id } });
}
