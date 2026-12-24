import { prisma } from "@/lib/db";
import {
  getClientIpFromHeaders,
  getRequestGeoFromHeaders,
} from "@/lib/client-ip";

export async function recordAbuse(input: {
  ip: string;
  path: string;
  method: string;
  userAgent?: string | null;
  reason: string;
  country?: string | null;
  city?: string | null;
}) {
  try {
    await prisma.abuseEvent.create({
      data: {
        ip: input.ip || "unknown",
        path: input.path.slice(0, 300),
        method: input.method.slice(0, 12),
        userAgent: input.userAgent?.slice(0, 300) || null,
        reason: input.reason.slice(0, 120),
        country: input.country ?? null,
        city: input.city ?? null,
      },
    });
  } catch (error) {
    console.error("recordAbuse failed", error);
  }
}

export async function recordAbuseFromHeaders(
  headerList: Headers,
  input: { path: string; method: string; reason: string },
) {
  const geo = getRequestGeoFromHeaders(headerList);
  await recordAbuse({
    ip: getClientIpFromHeaders(headerList),
    path: input.path,
    method: input.method,
    userAgent: headerList.get("user-agent"),
    reason: input.reason,
    country: geo.country,
    city: geo.city,
  });
}

export async function listRecentAbuse(limit = 200) {
  return prisma.abuseEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
