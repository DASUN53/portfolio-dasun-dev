import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export async function listSkillCategoriesWithSkills() {
  return db.skillCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      skills: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export async function createSkillCategory(
  data: Prisma.SkillCategoryCreateInput
) {
  return db.skillCategory.create({ data });
}

export async function updateSkillCategory(
  id: string,
  data: Prisma.SkillCategoryUpdateInput
) {
  return db.skillCategory.update({ where: { id }, data });
}

export async function deleteSkillCategory(id: string) {
  return db.skillCategory.delete({ where: { id } });
}

export async function createSkill(data: Prisma.SkillUncheckedCreateInput) {
  return db.skill.create({ data });
}

export async function updateSkill(
  id: string,
  data: Prisma.SkillUncheckedUpdateInput
) {
  return db.skill.update({ where: { id }, data });
}

export async function deleteSkill(id: string) {
  return db.skill.delete({ where: { id } });
}
