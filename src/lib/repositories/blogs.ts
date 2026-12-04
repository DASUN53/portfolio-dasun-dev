import { db } from "@/lib/db";
import { ContentStatus, Prisma } from "@/generated/prisma/client";

export async function getFeaturedAndRecentBlogs() {
  const [featured, recent] = await Promise.all([
    db.blogPost.findFirst({
      where: { status: ContentStatus.PUBLISHED, featured: true },
      orderBy: { publishedAt: "desc" },
      include: {
        category: true,
        coverMedia: true,
        tags: { include: { tag: true } },
      },
    }),
    db.blogPost.findMany({
      where: { status: ContentStatus.PUBLISHED },
      orderBy: { publishedAt: "desc" },
      take: 4,
      include: {
        category: true,
        coverMedia: true,
        tags: { include: { tag: true } },
      },
    }),
  ]);

  const nonFeaturedRecent = featured
    ? recent.filter((post) => post.id !== featured.id).slice(0, 3)
    : recent.slice(0, 3);

  return { featured, recent: nonFeaturedRecent };
}

export async function listPublicBlogs(params: {
  search?: string;
  category?: string;
  tag?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 9));
  const search = params.search?.trim();

  // If a search query is provided, use PostgreSQL tsvector + GIN index via parameterized Prisma.sql
  let matchingIds: string[] | null = null;
  if (search) {
    const rows = await db.$queryRaw<Array<{ id: string }>>(
      Prisma.sql`
        SELECT id
        FROM blog_posts
        WHERE status = 'PUBLISHED'
          AND search_vector @@ websearch_to_tsquery('english', ${search})
        ORDER BY ts_rank(search_vector, websearch_to_tsquery('english', ${search})) DESC,
                 published_at DESC
      `
    );
    matchingIds = rows.map((r) => r.id);
    if (matchingIds.length === 0) {
      return { items: [], total: 0, page, pageSize };
    }
  }

  const where: Prisma.BlogPostWhereInput = {
    status: ContentStatus.PUBLISHED,
  };

  if (matchingIds) {
    where.id = { in: matchingIds };
  }
  if (params.category && params.category !== "all") {
    where.category = { slug: params.category };
  }
  if (params.tag && params.tag !== "all") {
    where.tags = { some: { tag: { slug: params.tag } } };
  }

  const [items, total] = await Promise.all([
    db.blogPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        category: true,
        coverMedia: true,
        tags: { include: { tag: true } },
      },
    }),
    db.blogPost.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getPublishedBlogBySlug(slug: string) {
  return db.blogPost.findFirst({
    where: { slug, status: ContentStatus.PUBLISHED },
    include: {
      category: true,
      coverMedia: true,
      tags: { include: { tag: true } },
    },
  });
}

export async function getAdjacentBlogs(publishedAt: Date | null, id: string) {
  const refDate = publishedAt ?? new Date(0);
  const [prev, next] = await Promise.all([
    db.blogPost.findFirst({
      where: {
        status: ContentStatus.PUBLISHED,
        id: { not: id },
        publishedAt: { lt: refDate },
      },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true },
    }),
    db.blogPost.findFirst({
      where: {
        status: ContentStatus.PUBLISHED,
        id: { not: id },
        publishedAt: { gt: refDate },
      },
      orderBy: { publishedAt: "asc" },
      select: { slug: true, title: true },
    }),
  ]);
  return { prev, next };
}

export async function listBlogCategoriesAndTags() {
  const [categories, tags] = await Promise.all([
    db.blogCategory.findMany({ orderBy: { name: "asc" } }),
    db.tag.findMany({ orderBy: { name: "asc" } }),
  ]);
  return { categories, tags };
}
