import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  profile: "profile",
  skills: "skills",
  projects: "projects",
  blogs: "blogs",
  journey: "journey",
  activity: "activity",
  settings: "settings",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export function revalidateContentTags(
  tags: CacheTag[],
  paths: string[] = ["/"]
): void {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of paths) {
    revalidatePath(path);
  }
}
