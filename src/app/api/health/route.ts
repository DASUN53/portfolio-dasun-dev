import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { ok: true, data: { status: "healthy", database: "connected" } },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: { code: "UNHEALTHY", message: "Database connectivity check failed" },
      },
      { status: 503 }
    );
  }
}
