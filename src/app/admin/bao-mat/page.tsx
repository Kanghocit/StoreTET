import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listRecentAbuse } from "@/lib/abuse";
import { listBlockedIps } from "@/lib/ip-block";
import { SecurityPanel } from "../security-panel";
import { formatVnDateTime } from "@/lib/datetime";

export default async function AdminSecurityPage() {
  await requireAdmin();

  const [events, blocked] = await Promise.all([
    listRecentAbuse(),
    listBlockedIps(),
  ]);
  const blockedSet = new Set(blocked.map((row) => row.ip));
  const groups = new Map<
    string,
    {
      ip: string;
      count: number;
      lastReason: string;
      lastPath: string;
      lastAt: string;
      country: string | null;
      city: string | null;
      blocked: boolean;
    }
  >();

  for (const event of events) {
    const current = groups.get(event.ip);
    if (current) {
      current.count += 1;
      continue;
    }
    groups.set(event.ip, {
      ip: event.ip,
      count: 1,
      lastReason: event.reason,
      lastPath: event.path,
      lastAt: formatVnDateTime(event.createdAt),
      country: event.country,
      city: event.city,
      blocked: blockedSet.has(event.ip),
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin" className="text-sm text-primary hover:underline">
          ← Về quản trị
        </Link>
        <h1 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
          Bảo mật và IP spam
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Khi có người spam request, hệ thống lưu IP. Bạn tra cứu nhà mạng, rồi chặn IP nếu không truy ra người gửi.
        </p>
      </div>
      <SecurityPanel
        groups={[...groups.values()]}
        blocked={blocked.map((row) => ({
          ip: row.ip,
          reason: row.reason,
          createdAt: formatVnDateTime(row.createdAt),
        }))}
      />
    </div>
  );
}
