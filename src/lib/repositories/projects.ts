import { db } from "@/lib/db";
import {
  ContentStatus,
  ProjectCategory,
  type Prisma,
} from "@/generated/prisma/client";

export async function listFeaturedProjects() {
  return db.project.findMany({
    where: { status: ContentStatus.PUBLISHED, featured: true },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    include: {
      coverMedia: true,
      techs: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function listPublicProjects(filters?: {
  category?: ProjectCategory | "ALL";
  search?: string;
}) {
  const where: Prisma.ProjectWhereInput = {
    status: ContentStatus.PUBLISHED,
  };

  if (filters?.category && filters.category !== "ALL") {
    where.category = filters.category;
  }

  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { summary: { contains: q, mode: "insensitive" } },
      { techs: { some: { name: { contains: q, mode: "insensitive" } } } },
    ];
  }

  return db.project.findMany({
    where,
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
    include: {
      coverMedia: true,
      techs: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function getPublishedProjectBySlug(slug: string) {
  return db.project.findFirst({
    where: { slug, status: ContentStatus.PUBLISHED },
    include: {
      coverMedia: true,
      techs: { orderBy: { sortOrder: "asc" } },
      images: {
        orderBy: { sortOrder: "asc" },
        include: { media: true },
      },
    },
  });
}

export async function getAdjacentProjects(publishedAt: Date | null, id: string) {
  const refDate = publishedAt ?? new Date(0);
  const [prev, next] = await Promise.all([
    db.project.findFirst({
      where: {
        status: ContentStatus.PUBLISHED,
        id: { not: id },
        publishedAt: { lt: refDate },
      },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true },
    }),
    db.project.findFirst({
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

export async function listAdminProjects(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: ContentStatus;
  category?: ProjectCategory;
}) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 10));
  const where: Prisma.ProjectWhereInput = {};

  if (params.status) where.status = params.status;
  if (params.category) where.category = params.category;
  if (params.search?.trim()) {
    const q = params.search.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    db.project.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { coverMedia: true, techs: { orderBy: { sortOrder: "asc" } } },
    }),
    db.project.count({ where }),
  ]);

  return { items, total, page, pageSize };
}
