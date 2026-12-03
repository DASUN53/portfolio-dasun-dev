import { z } from "zod";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export function computeReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function zodIssuesToFieldErrors(
  error: z.ZodError
): Record<string, string[]> {
  const fields: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_root";
    if (!fields[key]) fields[key] = [];
    fields[key].push(issue.message);
  }
  return fields;
}

export const slugSchema = z
  .string()
  .min(2, "Slug must be at least 2 characters")
  .max(120, "Slug is too long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens");

export const contentStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
export const projectCategorySchema = z.enum([
  "DEVOPS",
  "CLOUD",
  "FULLSTACK",
  "COMPETITION",
  "OTHER",
]);
export const messageStatusSchema = z.enum(["UNREAD", "READ", "ARCHIVED"]);
