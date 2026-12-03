import { NextResponse, type NextRequest } from "next/server";
import { getRecentActivity } from "@/lib/repositories/activity";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const type = searchParams.get("type");
    const limitParam = Number(searchParams.get("limit") ?? "6");
    const limit = Number.isFinite(limitParam) ? limitParam : 6;

    const items = await getRecentActivity(limit, type);
    return NextResponse.json(
      { ok: true, data: items },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    logger.error({ err }, "Failed to fetch recent activity");
    return NextResponse.json(
      {
        ok: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to load recent activity" },
      },
      { status: 500 }
    );
  }
}
