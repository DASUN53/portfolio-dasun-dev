import * as React from "react";
import { cacheTag } from "next/cache";
import { PublicShell } from "@/components/public/PublicShell";
import { getSiteSetting } from "@/lib/repositories/settings";
import { CACHE_TAGS } from "@/lib/services/cache";

async function getReducedEffectsSetting(): Promise<boolean> {
  "use cache";
  cacheTag(CACHE_TAGS.settings);
  const setting = await getSiteSetting<boolean>("reduceBackgroundEffects");
  return Boolean(setting);
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let reducedEffects = false;
  try {
    reducedEffects = await getReducedEffectsSetting();
  } catch {
    // Allow rendering even before database is migrated/seeded
    reducedEffects = false;
  }

  return <PublicShell reducedEffects={reducedEffects}>{children}</PublicShell>;
}
