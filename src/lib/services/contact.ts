import {
  createContactMessage,
  updateMessageDeliveryStatus,
} from "@/lib/repositories/messages";
import { sendContactNotification } from "@/lib/mail";
import { checkRateLimit, hashIp } from "@/lib/rate-limit";
import type { ContactInput } from "@/lib/validation/contact";
import { errResult, okResult, type ActionResult } from "@/types/api";

export async function submitContactMessage(params: {
  input: ContactInput;
  ip: string;
  userAgent?: string;
}): Promise<ActionResult<{ id: string }>> {
  // Honeypot check: pretend success silently if a bot filled the hidden field
  if (params.input.website && params.input.website.length > 0) {
    return okResult({ id: "accepted" });
  }

  const ipHash = hashIp(params.ip);
  const rate = await checkRateLimit(`contact:${ipHash}`, 5, 60 * 60 * 1000);
  if (!rate.allowed) {
    return errResult(
      "RATE_LIMITED",
      "You have sent several messages recently. Please try again later."
    );
  }

  // Always save to PostgreSQL first
  const message = await createContactMessage({
    name: params.input.name,
    email: params.input.email,
    subject: params.input.subject,
    body: params.input.body,
    ipHash,
    userAgent: params.userAgent?.slice(0, 255) ?? null,
    emailDelivered: true,
  });

  // Send SMTP notification; never fail the request if SMTP is unreachable
  const mailResult = await sendContactNotification({
    name: params.input.name,
    email: params.input.email,
    subject: params.input.subject,
    body: params.input.body,
  });

  if (!mailResult.delivered) {
    await updateMessageDeliveryStatus(message.id, false, mailResult.error);
  }

  return okResult({ id: message.id });
}
