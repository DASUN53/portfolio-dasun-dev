import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  clearSessionCookie,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth/session";
import { checkRateLimit, hashIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/repositories/audit";
import { logger } from "@/lib/logger";
import { errResult, okResult, type ActionResult } from "@/types/api";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export async function loginAdmin(params: {
  email: string;
  password: string;
  rememberMe: boolean;
  ip: string;
}): Promise<ActionResult<{ email: string; name: string }>> {
  const normalizedEmail = params.email.toLowerCase().trim();
  const ipHash = hashIp(params.ip);

  // Rate limit per IP + email
  const rate = await checkRateLimit(
    `login:${ipHash}:${normalizedEmail}`,
    10,
    15 * 60 * 1000
  );
  if (!rate.allowed) {
    return errResult(
      "RATE_LIMITED",
      "Too many login attempts. Please try again later."
    );
  }

  const user = await db.adminUser.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    // Perform a dummy verify to keep response timing roughly constant
    await verifyPassword(
      "$argon2id$v=19$m=19456,t=2,p=1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      params.password
    );
    return errResult("INVALID_CREDENTIALS", "Invalid email or password");
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return errResult(
      "ACCOUNT_LOCKED",
      "Account temporarily locked due to failed login attempts. Try again later."
    );
  }

  const valid = await verifyPassword(user.passwordHash, params.password);
  if (!valid) {
    const nextFailed = user.failedLogins + 1;
    const lockedUntil =
      nextFailed >= MAX_FAILED_ATTEMPTS
        ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
        : null;

    await db.adminUser.update({
      where: { id: user.id },
      data: {
        failedLogins: lockedUntil ? 0 : nextFailed,
        lockedUntil,
      },
    });

    logger.warn({ adminId: user.id, ipHash }, "Failed admin login attempt");
    return errResult("INVALID_CREDENTIALS", "Invalid email or password");
  }

  await db.adminUser.update({
    where: { id: user.id },
    data: {
      failedLogins: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    },
  });

  const { token, maxAgeSeconds } = await createSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    rememberMe: params.rememberMe,
  });

  await setSessionCookie(token, maxAgeSeconds);
  await recordAuditLog({
    adminId: user.id,
    action: "LOGIN",
    entity: "AdminUser",
    entityId: user.id,
  });

  return okResult({ email: user.email, name: user.name });
}

export async function logoutAdmin(): Promise<void> {
  await clearSessionCookie();
}

export async function changeAdminPassword(params: {
  adminId: string;
  currentPassword: string;
  newPassword: string;
}): Promise<ActionResult<{ updated: boolean }>> {
  const user = await db.adminUser.findUnique({
    where: { id: params.adminId },
  });
  if (!user) {
    return errResult("NOT_FOUND", "Admin account not found");
  }

  const valid = await verifyPassword(user.passwordHash, params.currentPassword);
  if (!valid) {
    return errResult("INVALID_PASSWORD", "Current password is incorrect", {
      currentPassword: ["Current password is incorrect"],
    });
  }

  const passwordHash = await hashPassword(params.newPassword);
  await db.adminUser.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  await recordAuditLog({
    adminId: user.id,
    action: "CHANGE_PASSWORD",
    entity: "AdminUser",
    entityId: user.id,
  });

  return okResult({ updated: true });
}
