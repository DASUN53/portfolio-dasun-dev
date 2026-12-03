import nodemailer from "nodemailer";
import { logger } from "@/lib/logger";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createTransporter() {
  const host = process.env.SMTP_HOST ?? "localhost";
  const port = Number(process.env.SMTP_PORT ?? 1025);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined,
  });
}

export interface ContactEmailPayload {
  name: string;
  email: string;
  subject: string;
  body: string;
}

export async function sendContactNotification(
  payload: ContactEmailPayload
): Promise<{ delivered: boolean; error?: string }> {
  const to = process.env.MAIL_TO ?? "hello@yourdomain.dev";
  const from = process.env.MAIL_FROM ?? "Dasun.dev <noreply@dasun.dev>";

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from,
      to,
      replyTo: payload.email,
      subject: `[Portfolio Contact] ${payload.subject}`,
      text: `From: ${payload.name} <${payload.email}>\nSubject: ${payload.subject}\n\n${payload.body}`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #111;">
          <h2>New Portfolio Contact Message</h2>
          <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
          <p><strong>Subject:</strong> ${escapeHtml(payload.subject)}</p>
          <hr />
          <pre style="white-space: pre-wrap; font-family: inherit;">${escapeHtml(payload.body)}</pre>
        </div>
      `,
    });
    return { delivered: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown SMTP error";
    logger.error({ err: message }, "Failed to deliver contact notification email");
    return { delivered: false, error: message };
  }
}
