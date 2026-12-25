import { prisma } from "@/lib/db";
import { isPlausibleIp, normalizeIp } from "@/lib/client-ip";

const CACHE_MS = 60_000;
const LOOKUP_TIMEOUT_MS = 200;

let cache: { ips: Set<string>; loadedAt: number } | null = null;
let inflight: Promise<Set<string>> | null = null;

export function invalidateBlockedIpCache() {
  cache = null;
  inflight = null;
}

function loadBlockedIps() {
  const now = Date.now();
  if (cache && now - cache.loadedAt < CACHE_MS) return Promise.resolve(cache.ips);
  if (inflight) return inflight;

  inflight = prisma.blockedIp
    .findMany({ select: { ip: true } })
    .then((rows) => {
      cache = {
        ips: new Set(rows.map((row) => normalizeIp(row.ip))),
        loadedAt: Date.now(),
      };
      return cache.ips;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export async function isIpBlocked(ip: string) {
  if (!isPlausibleIp(ip)) return false;
  try {
    const ips = await Promise.race([
      loadBlockedIps(),
      new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), LOOKUP_TIMEOUT_MS);
      }),
    ]);
    if (!ips) return false;
    return ips.has(normalizeIp(ip));
  } catch (error) {
    console.error("isIpBlocked failed", error);
    return false;
  }
}

export async function listBlockedIps() {
  return prisma.blockedIp.findMany({ orderBy: { createdAt: "desc" } });
}

export async function blockIp(ip: string, reason: string, createdBy?: string) {
  const normalized = normalizeIp(ip);
  if (!isPlausibleIp(normalized)) {
    throw new Error("IP không hợp lệ.");
  }

  await prisma.blockedIp.upsert({
    where: { ip: normalized },
    create: {
      ip: normalized,
      reason: reason.trim() || "Chặn thủ công",
      createdBy: createdBy ?? null,
    },
    update: {
      reason: reason.trim() || "Chặn thủ công",
      createdBy: createdBy ?? null,
    },
  });
  invalidateBlockedIpCache();
}

export async function unblockIp(ip: string) {
  const normalized = normalizeIp(ip);
  await prisma.blockedIp.deleteMany({ where: { ip: normalized } });
  invalidateBlockedIpCache();
}
