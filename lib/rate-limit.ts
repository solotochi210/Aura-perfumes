import { headers } from "next/headers";
import { createHash } from "crypto";
import { db } from "@/lib/db";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function clientIp(headerList: Headers) {
  return (
    headerList.get("x-real-ip")?.trim() ||
    headerList.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "local"
  );
}

export async function getRequestIp() {
  const headerList = await headers();
  return clientIp(headerList);
}

export async function assertLoginAllowed(email: string, ip: string) {
  try {
    const [emailAllowed, ipAllowed] = await Promise.all([
      consumePublicRateLimit(`admin-login-email:${email}`, ip, MAX_ATTEMPTS),
      consumePublicRateLimit("admin-login-ip", ip, MAX_ATTEMPTS),
    ]);
    if (!emailAllowed || !ipAllowed) {
      throw new Error("Too many sign-in attempts. Please wait 15 minutes.");
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Too many")) throw error;
    throw new Error("Sign-in is unavailable right now.");
  }
}

export async function recordFailedLogin(email: string, ip: string) {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const emailKey = createHash("sha256").update(email).digest("hex");
  const ipKey = createHash("sha256").update(ip).digest("hex");
  await db.$transaction([
    db.loginAttempt.deleteMany({ where: { createdAt: { lt: dayAgo } } }),
    db.loginAttempt.create({ data: { key: `failed-email:${emailKey}` } }),
    db.loginAttempt.create({ data: { key: `failed-ip:${ipKey}` } }),
  ]);
}

export async function consumePublicRateLimit(
  scope: string,
  ip: string,
  limit: number,
  windowMs = WINDOW_MS,
) {
  const keyHash = createHash("sha256").update(`${scope}:${ip}`).digest("hex");
  const key = `api:${keyHash}`;
  const since = new Date(Date.now() - windowMs);

  return db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${key})::bigint)`;
      await tx.loginAttempt.deleteMany({ where: { key, createdAt: { lt: since } } });
      const count = await tx.loginAttempt.count({ where: { key, createdAt: { gte: since } } });
      if (count >= limit) return false;
      await tx.loginAttempt.create({ data: { key } });
      return true;
    },
    { maxWait: 15_000, timeout: 20_000 },
  );
}
