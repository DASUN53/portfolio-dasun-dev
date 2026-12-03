import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export async function listEducations() {
  return db.education.findMany({
    orderBy: { sortOrder: "asc" },
  });
}

export async function createEducation(data: Prisma.EducationCreateInput) {
  return db.education.create({ data });
}

export async function updateEducation(
  id: string,
  data: Prisma.EducationUpdateInput
) {
  return db.education.update({ where: { id }, data });
}

export async function deleteEducation(id: string) {
  return db.education.delete({ where: { id } });
}
