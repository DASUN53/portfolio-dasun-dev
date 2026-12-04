import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export async function getSiteSetting<T = unknown>(key: string): Promise<T | null> {
  const row = await db.siteSetting.findUnique({ where: { key } });
  return row ? (row.value as T) : null;
}

export async function setSiteSetting(
  key: string,
  value: Prisma.InputJsonValue
) {
  return db.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

export async function listSiteSettings() {
  return db.siteSetting.findMany({ orderBy: { key: "asc" } });
}
