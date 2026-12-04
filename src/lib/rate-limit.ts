import { createHash } from "crypto";
import { db } from "./db";

export function hashIp(ip: string): string {
  const salt = process.env.SESSION_SECRET ?? "portfolio-ip-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/**
 * Postgres-backed fixed-window rate limiter.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);

  const existing = await db.rateLimitEntry.findUnique({
    where: { key },
  });

  if (!existing || existing.resetAt <= now) {
    const entry = await db.rateLimitEntry.upsert({
      where: { key },
      update: { count: 1, resetAt: nextReset },
      create: { key, count: 1, resetAt: nextReset },
    });
    return {
      allowed: true,
      remaining: Math.max(0, limit - entry.count),
      resetAt: entry.resetAt,
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: existing.resetAt,
    };
  }

  const updated = await db.rateLimitEntry.update({
    where: { key },
    data: { count: { increment: 1 } },
  });

  return {
    allowed: true,
    remaining: Math.max(0, limit - updated.count),
    resetAt: updated.resetAt,
  };
}
