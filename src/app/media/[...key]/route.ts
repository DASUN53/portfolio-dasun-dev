import { NextResponse, type NextRequest } from "next/server";
import { getStorageProvider } from "@/lib/storage";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  if (!key || key.length === 0) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: "File not found" } },
      { status: 404 }
    );
  }

  const storageKey = key.join("/");
  if (storageKey.includes("..")) {
    return NextResponse.json(
      { ok: false, error: { code: "BAD_REQUEST", message: "Invalid path" } },
      { status: 400 }
    );
  }

  const storage = getStorageProvider();
  const obj = await storage.getObject(storageKey);

  if (!obj) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: "File not found" } },
      { status: 404 }
    );
  }

  return new NextResponse(new Uint8Array(obj.body), {
    status: 200,
    headers: {
      "Content-Type": obj.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
