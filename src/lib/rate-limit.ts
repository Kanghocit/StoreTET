import { prisma } from "@/lib/db";

export const RATE_LIMIT_MESSAGE =
  "Bạn thao tác quá nhanh, vui lòng thử lại sau.";

export async function hitRateLimit(
  key: string,
  limit: number,
  windowMs: number,
) {
  const now = new Date();
  const existing = await prisma.rateLimit.findUnique({ where: { key } });

  if (!existing || existing.resetAt <= now) {
    await prisma.rateLimit.upsert({
      where: { key },
      create: {
        key,
        count: 1,
        resetAt: new Date(now.getTime() + windowMs),
      },
      update: {
        count: 1,
        resetAt: new Date(now.getTime() + windowMs),
      },
    });
    return { ok: true as const };
  }

  if (existing.count >= limit) {
    return { ok: false as const, retryAt: existing.resetAt };
  }

  await prisma.rateLimit.update({
    where: { key },
    data: { count: { increment: 1 } },
  });
  return { ok: true as const };
}

export async function isRateLimited(key: string, limit: number) {
  const existing = await prisma.rateLimit.findUnique({ where: { key } });
  if (!existing) return false;
  if (existing.resetAt <= new Date()) return false;
  return existing.count >= limit;
}
