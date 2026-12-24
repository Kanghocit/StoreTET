import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatVnd } from "@/lib/money";
import { formatVnDateTime } from "@/lib/datetime";
import { advanceOrderAction, cancelOrderAction } from "@/app/actions/orders";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { OrderLocation } from "@/app/components/order-location";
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
  nextStaffActionLabel,
} from "@/lib/order-status";

type ComboContent = { name: string; qty: number; unit?: string };

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order) notFound();

  const nextLabel = nextStaffActionLabel(order.status, order.fulfillmentType);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            <Link href="/orders" className="hover:underline">
              Đơn hàng
            </Link>
          </p>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{order.code}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {customerStatusLabel(order.status, order.fulfillmentType)} ·{" "}
            {FULFILLMENT_LABEL[order.fulfillmentType]} ·{" "}
            {order.customerName || "Khách tại shop"}
            {order.customerPhone ? ` · ${order.customerPhone}` : ""}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Đặt lúc {formatVnDateTime(order.createdAt)}
          </p>
          {order.customerAddress ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Địa chỉ: {order.customerAddress}
            </p>
          ) : null}
          {order.fulfillmentType === "DELIVERY" ? (
            <div className="mt-3">
              <OrderLocation
                lat={order.customerLat}
                lng={order.customerLng}
                accuracy={order.locationAccuracy}
                showDirections
              />
            </div>
          ) : null}
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          {nextLabel ? (
            <form action={advanceOrderAction} className="w-full sm:w-auto">
              <input type="hidden" name="id" value={order.id} />
              <Button type="submit" variant="cta" className="w-full sm:w-auto">
                <Check aria-hidden />
                {nextLabel}
              </Button>
            </form>
          ) : null}
          {order.status !== "CANCELLED" && order.status !== "DELIVERED" ? (
            <form action={cancelOrderAction} className="w-full sm:w-auto">
              <input type="hidden" name="id" value={order.id} />
              <Button type="submit" variant="destructive" className="w-full sm:w-auto">
                <X aria-hidden />
                Hủy đơn
              </Button>
            </form>
          ) : null}
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Chi tiết tính tiền</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3 md:hidden">
            {order.items.map((item) => {
              const comboContents = Array.isArray(item.comboContents)
                ? (item.comboContents as ComboContent[])
                : [];
              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-lg border border-border p-3"
                >
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.productName}
                    size={48}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{item.productName}</div>
                    {comboContents.length > 0 ? (
                      <div className="text-xs text-muted-foreground">
                        {comboContents
                          .map((content) => `${content.name} × ${content.qty}`)
                          .join(", ")}
                      </div>
                    ) : item.unitName ? (
                      <div className="text-xs text-muted-foreground">
                        {item.unitName}
                      </div>
                    ) : null}
                    <div className="mt-2 flex items-center justify-between gap-2 text-sm">
                      <span className="text-muted-foreground">
                        {formatVnd(item.unitPrice)} × {item.qty}
                      </span>
                      <span className="font-semibold">{formatVnd(item.lineTotal)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead className="text-right">Đơn giá</TableHead>
                  <TableHead className="text-right">SL</TableHead>
                  <TableHead className="text-right">Thành tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => {
                  const comboContents = Array.isArray(item.comboContents)
                    ? (item.comboContents as ComboContent[])
                    : [];
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <ProductImage
                            src={item.imageUrl}
                            alt={item.productName}
                            size={40}
                          />
                          <div>
                            <div className="font-medium">{item.productName}</div>
                            {comboContents.length > 0 ? (
                              <div className="text-xs text-muted-foreground">
                                {comboContents
                                  .map(
                                    (content) => `${content.name} × ${content.qty}`,
                                  )
                                  .join(", ")}
                              </div>
                            ) : item.unitName ? (
                              <div className="text-xs text-muted-foreground">
                                {item.unitName}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {formatVnd(item.unitPrice)}
                      </TableCell>
                      <TableCell className="text-right">{item.qty}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatVnd(item.lineTotal)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {order.note ? (
            <p className="text-sm text-muted-foreground">Ghi chú: {order.note}</p>
          ) : null}

          {order.fulfillmentType === "DELIVERY" ? (
            <div className="space-y-1 text-sm">
              {order.deliveryDistanceKm != null ? (
                <p className="text-muted-foreground">
                  Khoảng cách: {order.deliveryDistanceKm.toFixed(1)} km
                </p>
              ) : null}
              <div className="flex items-center justify-between">
                <span>Phí ship</span>
                <span>
                  {order.deliveryDistanceKm == null
                    ? "Chưa gửi vị trí"
                    : order.shippingFee > 0
                      ? formatVnd(order.shippingFee)
                      : "Miễn phí"}
                </span>
              </div>
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-border pt-3 text-base font-semibold">
            <span>Tổng phải thu</span>
            <span className="text-cta">{formatVnd(order.total)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
