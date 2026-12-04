import { SkillsManager } from "@/components/admin/SkillsManager";

export const instant = false;
import { listSkillCategoriesWithSkills } from "@/lib/repositories/skills";

export default async function AdminSkillsPage() {
  const categories = await listSkillCategoriesWithSkills();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Skills
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Manage technology categories and skill chips shown on the portfolio.
        </p>
      </div>
      <SkillsManager categories={categories} />
    </div>
  );
}
