import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatVnd } from "@/lib/money";
import { formatVnDateTime } from "@/lib/datetime";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  customerStatusLabel,
  FULFILLMENT_LABEL,
  ORDER_STATUS_LABEL,
} from "@/lib/order-status";
import type { OrderStatus } from "@/generated/prisma";

const STATUSES: OrderStatus[] = [
  "PREPARING",
  "READY",
  "SHIPPING",
  "DELIVERED",
  "CANCELLED",
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireUser();
  const params = await searchParams;
  const status = STATUSES.includes(params.status as OrderStatus)
    ? (params.status as OrderStatus)
    : undefined;

  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const filters = [
    { href: "/orders", label: "Tất cả", active: !status },
    ...STATUSES.map((value) => ({
      href: `/orders?status=${value}`,
      label: ORDER_STATUS_LABEL[value],
      active: status === value,
    })),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Đơn hàng</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Xem đơn khách gửi, chuẩn bị hàng rồi cập nhật giao nhận.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <Link
            key={filter.href}
            href={filter.href}
            className={`inline-flex min-h-11 items-center rounded-md border px-3 py-2 text-sm transition-colors duration-200 md:min-h-9 ${
              filter.active
                ? "brand-fill border-transparent text-primary-foreground"
                : "border-border bg-card hover:bg-muted"
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Danh sách đơn</h2>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Chưa có đơn hàng.
            </p>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/orders/${order.id}`}
                    className="block rounded-lg border border-border p-3 transition-colors duration-200 hover:bg-muted"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-medium">{order.code}</div>
                        <div className="mt-1 truncate text-sm text-muted-foreground">
                          {order.customerName || "Khách tại shop"}
                          {order.customerPhone ? ` · ${order.customerPhone}` : ""}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {customerStatusLabel(order.status, order.fulfillmentType)} ·{" "}
                          {FULFILLMENT_LABEL[order.fulfillmentType]} ·{" "}
                          {order.items.length} mặt hàng
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {formatVnDateTime(order.createdAt)}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-semibold text-cta">
                          {formatVnd(order.total)}
                        </div>
                        <div className="mt-1 text-xs text-primary">Xem</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mã đơn</TableHead>
                      <TableHead>Thời gian</TableHead>
                      <TableHead>Khách</TableHead>
                      <TableHead>SĐT</TableHead>
                      <TableHead>Hình thức</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead className="text-right">Tổng tiền</TableHead>
                      <TableHead className="text-right">Chi tiết</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.code}</TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {formatVnDateTime(order.createdAt)}
                        </TableCell>
                        <TableCell>{order.customerName || "Khách tại shop"}</TableCell>
                        <TableCell>{order.customerPhone || "—"}</TableCell>
                        <TableCell>
                          {FULFILLMENT_LABEL[order.fulfillmentType]}
                        </TableCell>
                        <TableCell>
                          {customerStatusLabel(order.status, order.fulfillmentType)}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatVnd(order.total)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Link
                            href={`/orders/${order.id}`}
                            className="text-primary hover:underline"
                          >
                            Xem
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
