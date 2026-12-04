import { randomUUID } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin, UnauthorizedError } from "@/lib/auth/session";
import { verifySameOrigin } from "@/lib/http";
import { logger } from "@/lib/logger";
import { recordAuditLog } from "@/lib/repositories/audit";
import { createMediaRecord } from "@/lib/repositories/media";
import { getStorageProvider } from "@/lib/storage";
import {
  detectMimeFromBytes,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  processUploadedImage,
} from "@/lib/storage/image";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Invalid origin" } },
      { status: 403 }
    );
  }

  let session;
  try {
    session = await requireAdmin();
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json(
        {
          ok: false,
          error: { code: "UNAUTHORIZED", message: "Authentication required" },
        },
        { status: 401 }
      );
    }
    throw err;
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const alt = String(formData.get("alt") ?? "").trim().slice(0, 200) || null;

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          ok: false,
          error: { code: "BAD_REQUEST", message: "No file uploaded" },
        },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const detectedMime = detectMimeFromBytes(rawBuffer);

    if (!detectedMime) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "UNSUPPORTED_FILE",
            message:
              "Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF, and PDF.",
          },
        },
        { status: 400 }
      );
    }

    const storage = getStorageProvider();
    const id = randomUUID();

    if (detectedMime === "application/pdf") {
      if (rawBuffer.length > MAX_PDF_BYTES) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "FILE_TOO_LARGE",
              message: "PDF files must be 10 MB or smaller.",
            },
          },
          { status: 400 }
        );
      }

      const storageKey = `docs/${id}.pdf`;
      await storage.putObject({
        key: storageKey,
        body: rawBuffer,
        contentType: "application/pdf",
      });

      const media = await createMediaRecord({
        storageKey,
        url: storage.getPublicUrl(storageKey),
        mimeType: "application/pdf",
        sizeBytes: rawBuffer.length,
        alt,
        uploadedById: session.sub,
      });

      await recordAuditLog({
        adminId: session.sub,
        action: "UPLOAD",
        entity: "Media",
        entityId: media.id,
      });

      return NextResponse.json({ ok: true, data: media }, { status: 201 });
    }

    if (rawBuffer.length > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "FILE_TOO_LARGE",
            message: "Image files must be 5 MB or smaller.",
          },
        },
        { status: 400 }
      );
    }

    const processed = await processUploadedImage(rawBuffer);
    const mainKey = `images/${id}.webp`;
    const thumbKey = `images/${id}-thumb.webp`;

    await Promise.all([
      storage.putObject({
        key: mainKey,
        body: processed.mainBuffer,
        contentType: processed.mimeType,
      }),
      storage.putObject({
        key: thumbKey,
        body: processed.thumbBuffer,
        contentType: processed.mimeType,
      }),
    ]);

    const media = await createMediaRecord({
      storageKey: mainKey,
      url: storage.getPublicUrl(mainKey),
      mimeType: processed.mimeType,
      sizeBytes: processed.mainBuffer.length,
      width: processed.width,
      height: processed.height,
      alt,
      uploadedById: session.sub,
    });

    await recordAuditLog({
      adminId: session.sub,
      action: "UPLOAD",
      entity: "Media",
      entityId: media.id,
    });

    return NextResponse.json({ ok: true, data: media }, { status: 201 });
  } catch (err) {
    logger.error({ err }, "Upload processing failed");
    return NextResponse.json(
      {
        ok: false,
        error: { code: "UPLOAD_FAILED", message: "Failed to process upload" },
      },
      { status: 500 }
    );
  }
}
