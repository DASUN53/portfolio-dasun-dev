import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";

export type ActivityType =
  | "PROJECT"
  | "CERTIFICATION"
  | "WORKSHOP"
  | "ACHIEVEMENT"
  | "VOLUNTEERING"
  | "BLOG";

export interface RecentActivityItem {
  type: ActivityType;
  id: string;
  slug: string;
  title: string;
  summary: string;
  date: string;
  sectionAnchor: string;
  journeyTab: string | null;
}

const VALID_TYPES = new Set<ActivityType>([
  "PROJECT",
  "CERTIFICATION",
  "WORKSHOP",
  "ACHIEVEMENT",
  "VOLUNTEERING",
  "BLOG",
]);

/**
 * Queries the newest published items across all content tables using one SQL UNION ALL.
 */
export async function getRecentActivity(
  limit = 6,
  type?: string | null
): Promise<RecentActivityItem[]> {
  const safeLimit = Math.min(30, Math.max(1, limit));
  const normalizedType = type?.toUpperCase() as ActivityType | undefined;
  const filterType =
    normalizedType && VALID_TYPES.has(normalizedType) ? normalizedType : null;

  const rows = await db.$queryRaw<
    Array<{
      type: ActivityType;
      id: string;
      slug: string;
      title: string;
      summary: string;
      date: Date;
      sectionAnchor: string;
      journeyTab: string | null;
    }>
  >(Prisma.sql`
    SELECT * FROM (
      SELECT
        'PROJECT'::text AS "type",
        id,
        slug,
        title,
        summary,
        COALESCE(published_at, created_at) AS "date",
        '#projects'::text AS "sectionAnchor",
        NULL::text AS "journeyTab"
      FROM projects
      WHERE status = 'PUBLISHED'

      UNION ALL

      SELECT
        'ACHIEVEMENT'::text AS "type",
        id,
        slug,
        title,
        description AS summary,
        date AS "date",
        '#journey'::text AS "sectionAnchor",
        'achievements'::text AS "journeyTab"
      FROM achievements
      WHERE status = 'PUBLISHED'

      UNION ALL

      SELECT
        'CERTIFICATION'::text AS "type",
        id,
        slug,
        name AS title,
        issuer AS summary,
        issue_date AS "date",
        '#journey'::text AS "sectionAnchor",
        'certifications'::text AS "journeyTab"
      FROM certifications
      WHERE status = 'PUBLISHED'

      UNION ALL

      SELECT
        'WORKSHOP'::text AS "type",
        id,
        slug,
        name AS title,
        organizer AS summary,
        date AS "date",
        '#journey'::text AS "sectionAnchor",
        'workshops'::text AS "journeyTab"
      FROM workshops
      WHERE status = 'PUBLISHED'

      UNION ALL

      SELECT
        'VOLUNTEERING'::text AS "type",
        id,
        slug,
        activity AS title,
        description AS summary,
        date AS "date",
        '#journey'::text AS "sectionAnchor",
        'volunteering'::text AS "journeyTab"
      FROM volunteerings
      WHERE status = 'PUBLISHED'

      UNION ALL

      SELECT
        'BLOG'::text AS "type",
        id,
        slug,
        title,
        excerpt AS summary,
        COALESCE(published_at, created_at) AS "date",
        '#blogs'::text AS "sectionAnchor",
        NULL::text AS "journeyTab"
      FROM blog_posts
      WHERE status = 'PUBLISHED'
    ) AS combined
    ${filterType ? Prisma.sql`WHERE "type" = ${filterType}` : Prisma.empty}
    ORDER BY "date" DESC
    LIMIT ${safeLimit}
  `);

  return rows.map((row) => ({
    ...row,
    date: row.date.toISOString(),
  }));
}
