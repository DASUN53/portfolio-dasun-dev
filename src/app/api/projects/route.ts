import { NextResponse, type NextRequest } from "next/server";
import { ProjectCategory } from "@/generated/prisma/client";
import { listPublicProjects } from "@/lib/repositories/projects";
import { logger } from "@/lib/logger";

const VALID_CATEGORIES = new Set<string>(Object.values(ProjectCategory));

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const rawCategory = searchParams.get("category")?.toUpperCase();
    const category =
      rawCategory && VALID_CATEGORIES.has(rawCategory)
        ? (rawCategory as ProjectCategory)
        : "ALL";
    const search = searchParams.get("search") ?? undefined;

    const projects = await listPublicProjects({ category, search });
    return NextResponse.json({ ok: true, data: projects });
  } catch (err) {
    logger.error({ err }, "Failed to fetch projects");
    return NextResponse.json(
      {
        ok: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to load projects" },
      },
      { status: 500 }
    );
  }
}
