import { db } from "@/lib/db";
import { ContentStatus } from "@/generated/prisma/client";

export async function listPublicJourney() {
  const [achievements, certifications, workshops, volunteerings] =
    await Promise.all([
      db.achievement.findMany({
        where: { status: ContentStatus.PUBLISHED },
        orderBy: { date: "desc" },
        include: { imageMedia: true },
      }),
      db.certification.findMany({
        where: { status: ContentStatus.PUBLISHED },
        orderBy: { issueDate: "desc" },
        include: { imageMedia: true },
      }),
      db.workshop.findMany({
        where: { status: ContentStatus.PUBLISHED },
        orderBy: { date: "desc" },
        include: {
          images: { orderBy: { sortOrder: "asc" }, include: { media: true } },
        },
      }),
      db.volunteering.findMany({
        where: { status: ContentStatus.PUBLISHED },
        orderBy: { date: "desc" },
        include: {
          images: { orderBy: { sortOrder: "asc" }, include: { media: true } },
        },
      }),
    ]);

  return { achievements, certifications, workshops, volunteerings };
}
