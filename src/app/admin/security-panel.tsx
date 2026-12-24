"use client";

import { useActionState } from "react";
import { Ban, Search, ShieldOff } from "lucide-react";
import {
  blockIpAction,
  lookupIpAction,
  unblockIpAction,
  type IpLookupState,
  type SecurityActionState,
} from "@/app/actions/security";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

type AbuseGroup = {
  ip: string;
  count: number;
  lastReason: string;
  lastPath: string;
  lastAt: string;
  country: string | null;
  city: string | null;
  blocked: boolean;
};

type BlockedRow = {
  ip: string;
  reason: string | null;
  createdAt: string;
};

export function SecurityPanel({
  groups,
  blocked,
}: {
  groups: AbuseGroup[];
  blocked: BlockedRow[];
}) {
  const [lookupState, lookupAction, lookupPending] = useActionState<
    IpLookupState,
    FormData
  >(lookupIpAction, null);
  const [blockState, blockAction, blockPending] = useActionState<
    SecurityActionState,
    FormData
  >(blockIpAction, null);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Tra cứu và chặn IP</h2>
          <p className="text-sm text-muted-foreground">
            IP chỉ truy ra nhà mạng và khu vực gần đúng. Không xác định được người cụ thể thì chặn IP đó.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={lookupAction} className="flex flex-col gap-2 sm:flex-row">
            <Input name="ip" placeholder="Ví dụ 113.161.12.34" required />
            <Button type="submit" disabled={lookupPending}>
              <Search aria-hidden />
              {lookupPending ? "Đang tra..." : "Tra cứu IP"}
            </Button>
          </form>
          {lookupState && !lookupState.ok ? (
            <p className="text-sm text-destructive" role="alert">
              {lookupState.error}
            </p>
          ) : null}
          {lookupState?.ok ? (
            <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 text-sm">
              <p>
                <span className="font-medium">IP:</span> {lookupState.result.ip}
              </p>
              <p>
                <span className="font-medium">Khu vực:</span>{" "}
                {[lookupState.result.city, lookupState.result.region, lookupState.result.country]
                  .filter(Boolean)
                  .join(", ") || "Không rõ"}
              </p>
              <p>
                <span className="font-medium">Nhà mạng:</span>{" "}
                {lookupState.result.isp || lookupState.result.org || "Không rõ"}
              </p>
              <p>
                <span className="font-medium">ASN:</span>{" "}
                {lookupState.result.asn || "Không rõ"}
              </p>
              <p className="text-muted-foreground">{lookupState.result.note}</p>
              <a
                href={lookupState.result.whoisUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex text-primary underline-offset-4 hover:underline"
              >
                Mở hồ sơ mạng RDAP/WHOIS
              </a>
            </div>
          ) : null}

          <form action={blockAction} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <Input name="ip" placeholder="IP cần chặn" required />
            <Input name="reason" placeholder="Lý do, ví dụ spam đặt hàng" />
            <Button type="submit" variant="destructive" disabled={blockPending}>
              <Ban aria-hidden />
              {blockPending ? "Đang chặn..." : "Chặn IP"}
            </Button>
          </form>
          {blockState ? (
            <p
              className={`text-sm ${blockState.ok ? "text-emerald-700" : "text-destructive"}`}
              role="status"
            >
              {blockState.ok ? blockState.message : blockState.error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">IP spam gần đây</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa ghi nhận request spam.</p>
          ) : (
            groups.map((group) => (
              <div
                key={group.ip}
                className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{group.ip}</p>
                  <p className="text-xs text-muted-foreground">
                    {group.count} lần · {group.lastAt}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {group.lastReason} · {group.lastPath}
                  {group.city || group.country
                    ? ` · ${[group.city, group.country].filter(Boolean).join(", ")}`
                    : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  <form action={lookupAction}>
                    <input type="hidden" name="ip" value={group.ip} />
                    <Button type="submit" size="sm" variant="outline">
                      <Search aria-hidden />
                      Tra cứu
                    </Button>
                  </form>
                  {group.blocked ? (
                    <form action={unblockIpAction}>
                      <input type="hidden" name="ip" value={group.ip} />
                      <Button type="submit" size="sm" variant="outline">
                        <ShieldOff aria-hidden />
                        Bỏ chặn
                      </Button>
                    </form>
                  ) : (
                    <form action={blockAction}>
                      <input type="hidden" name="ip" value={group.ip} />
                      <input type="hidden" name="reason" value={group.lastReason} />
                      <Button type="submit" size="sm" variant="destructive">
                        <Ban aria-hidden />
                        Chặn IP
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Danh sách IP đang chặn</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {blocked.length === 0 ? (
            <p className="text-sm text-muted-foreground">Chưa chặn IP nào.</p>
          ) : (
            blocked.map((row) => (
              <div
                key={row.ip}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3"
              >
                <div>
                  <p className="font-medium">{row.ip}</p>
                  <p className="text-sm text-muted-foreground">
                    {row.reason || "Không ghi lý do"} · {row.createdAt}
                  </p>
                </div>
                <form action={unblockIpAction}>
                  <input type="hidden" name="ip" value={row.ip} />
                  <Button type="submit" size="sm" variant="outline">
                    <ShieldOff aria-hidden />
                    Bỏ chặn
                  </Button>
                </form>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
