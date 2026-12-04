import { NextResponse, type NextRequest } from "next/server";
import { getPublicProfile } from "@/lib/repositories/profile";
import { getStorageProvider } from "@/lib/storage";

export async function GET(req: NextRequest) {
  const profile = await getPublicProfile();

  if (!profile?.cvMedia) {
    return NextResponse.redirect(new URL("/cv.pdf", req.url));
  }

  const storage = getStorageProvider();
  const obj = await storage.getObject(profile.cvMedia.storageKey);
  if (!obj) {
    return NextResponse.redirect(profile.cvMedia.url);
  }

  return new NextResponse(new Uint8Array(obj.body), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Dasun-CV.pdf"',
      "Cache-Control": "public, max-age=300",
    },
  });
}
