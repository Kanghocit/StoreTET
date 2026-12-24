"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Clock, Package, Store, Truck } from "lucide-react";
import { formatVnd } from "@/lib/money";
import {
  RECENT_ORDER_TTL_MS,
  readRecentOrders,
  recentOrderHref,
  remainingRecentOrderMs,
  type RecentOrder,
} from "@/lib/recent-orders";

const FULFILLMENT_LABEL = {
  PICKUP: "Nhận tại shop",
  DELIVERY: "Ship tận nhà",
} as const;

function remainingMinutes(order: RecentOrder, now: number) {
  return Math.max(1, Math.ceil(remainingRecentOrderMs(order, now) / 60_000));
}

export function RecentOrders() {
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function refresh() {
      const current = Date.now();
      setNow(current);
      setOrders(readRecentOrders(current));
    }

    refresh();
    setReady(true);
    const timer = window.setInterval(refresh, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!ready) return null;

  return (
    <section className="glass space-y-3 rounded-[1.4rem] p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="brand-fill inline-flex size-9 items-center justify-center rounded-2xl text-white">
            <Package className="size-4" aria-hidden />
          </span>
          <div>
            <h2 className="text-base font-semibold">Đơn vừa đặt</h2>
            <p className="text-xs text-muted-foreground">
              Được lưu trong 1 giờ
            </p>
          </div>
        </div>
        {orders.length > 0 ? (
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-primary">
            {orders.length}
          </span>
        ) : null}
      </div>

      {orders.length === 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-300/80 bg-white/40 px-3 py-4">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
            <Package className="size-4" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-medium">
              Bạn chưa đặt đơn hàng gần đây.
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Đặt xong, mã đơn sẽ hiện ở đây.
            </p>
          </div>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {orders.map((order) => {
            const Icon = order.fulfillmentType === "DELIVERY" ? Truck : Store;
            const remaining = remainingRecentOrderMs(order, now);
            const progress = Math.min(
              100,
              Math.max(0, (remaining / RECENT_ORDER_TTL_MS) * 100),
            );
            return (
              <li key={order.code}>
                <Link
                  href={recentOrderHref(order)}
                  className="group relative block overflow-hidden rounded-[1.2rem] border border-white/70 bg-white/55 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] active:brightness-95"
                >
                  <span
                    className="brand-fill absolute inset-x-0 top-0 h-1"
                    aria-hidden
                  />
                  <span className="flex items-center gap-3 px-3 pt-4 pb-3">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="whitespace-nowrap font-heading text-sm font-semibold tracking-tight">
                          {order.code}
                        </span>
                        {order.total != null ? (
                          <span className="shrink-0 text-sm font-semibold text-cta">
                            {formatVnd(order.total)}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-medium text-foreground">
                          {order.fulfillmentType
                            ? FULFILLMENT_LABEL[order.fulfillmentType]
                            : "Đơn hàng"}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          <Clock className="size-3" aria-hidden />
                          Còn {remainingMinutes(order, now)} phút
                        </span>
                      </span>
                      <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-200/80">
                        <span
                          className="brand-fill block h-full rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                      </span>
                    </span>
                    <span className="brand-fill inline-flex h-9 shrink-0 items-center gap-0.5 rounded-full px-2.5 text-xs font-semibold text-white">
                      Xem
                      <ChevronRight className="size-3.5" aria-hidden />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
