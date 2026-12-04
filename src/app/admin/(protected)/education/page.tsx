import { EducationManager } from "@/components/admin/EducationManager";

export const instant = false;
import { listEducations } from "@/lib/repositories/education";

export default async function AdminEducationPage() {
  const items = await listEducations();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Education
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Manage your academic timeline entries.
        </p>
      </div>
      <EducationManager items={items} />
    </div>
  );
}
