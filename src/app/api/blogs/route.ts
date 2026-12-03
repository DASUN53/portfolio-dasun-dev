import { NextResponse, type NextRequest } from "next/server";
import { listPublicBlogs } from "@/lib/repositories/blogs";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const search = searchParams.get("search") ?? undefined;
    const category = searchParams.get("category") ?? undefined;
    const tag = searchParams.get("tag") ?? undefined;
    const page = Number(searchParams.get("page") ?? "1") || 1;
    const pageSize = Number(searchParams.get("pageSize") ?? "9") || 9;

    const result = await listPublicBlogs({
      search,
      category,
      tag,
      page,
      pageSize,
    });

    return NextResponse.json({ ok: true, data: result });
  } catch (err) {
    logger.error({ err }, "Failed to fetch blogs");
    return NextResponse.json(
      {
        ok: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to load blogs" },
      },
      { status: 500 }
    );
  }
}
