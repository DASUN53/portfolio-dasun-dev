import { SettingsManager } from "@/components/admin/SettingsManager";

export const instant = false;
import { getSiteSetting } from "@/lib/repositories/settings";

export default async function AdminSettingsPage() {
  const reduceBg = Boolean(
    await getSiteSetting<boolean>("reduceBackgroundEffects")
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Settings
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Security, site behavior toggles, cache revalidation, and data export.
        </p>
      </div>
      <SettingsManager initialReduceBg={reduceBg} />
    </div>
  );
}
