import { NextResponse, type NextRequest } from "next/server";
import { getClientIp, verifySameOrigin } from "@/lib/http";
import { logger } from "@/lib/logger";
import { submitContactMessage } from "@/lib/services/contact";
import { zodIssuesToFieldErrors } from "@/lib/validation/common";
import { contactSchema } from "@/lib/validation/contact";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: "FORBIDDEN", message: "Invalid request origin" },
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: { code: "INVALID_JSON", message: "Invalid JSON payload" },
      },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please check the highlighted fields.",
          fields: zodIssuesToFieldErrors(parsed.error),
        },
      },
      { status: 400 }
    );
  }

  try {
    const result = await submitContactMessage({
      input: parsed.data,
      ip: getClientIp(req),
      userAgent: req.headers.get("user-agent") ?? undefined,
    });

    if (!result.ok) {
      const status = result.error.code === "RATE_LIMITED" ? 429 : 400;
      return NextResponse.json(result, { status });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    logger.error({ err }, "Unexpected error submitting contact message");
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Unable to send message right now. Please try again later.",
        },
      },
      { status: 500 }
    );
  }
}
