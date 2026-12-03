import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export async function getPublicProfile() {
  return db.profile.findFirst({
    include: {
      avatarMedia: true,
      cvMedia: true,
    },
  });
}

export async function getSocialLinks() {
  return db.socialLink.findMany({
    orderBy: { sortOrder: "asc" },
  });
}

export async function upsertProfile(data: Prisma.ProfileUncheckedCreateInput) {
  const existing = await db.profile.findFirst();
  if (!existing) {
    return db.profile.create({ data });
  }
  return db.profile.update({
    where: { id: existing.id },
    data,
  });
}

export async function createSocialLink(
  data: Prisma.SocialLinkCreateInput
) {
  return db.socialLink.create({ data });
}

export async function updateSocialLink(
  id: string,
  data: Prisma.SocialLinkUpdateInput
) {
  return db.socialLink.update({ where: { id }, data });
}

export async function deleteSocialLink(id: string) {
  return db.socialLink.delete({ where: { id } });
}
