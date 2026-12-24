import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatVnd } from "@/lib/money";
import { formatVnDateTime } from "@/lib/datetime";
import { ProductImage } from "@/components/product-image";
import {
  customerStatusLabel,
  FULFILLMENT_LABEL,
  trackingSteps,
} from "@/lib/order-status";
import { OrderLocation } from "@/app/components/order-location";

type ComboContent = { name: string; qty: number; unit?: string };

export default async function CustomerOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ phone?: string; k?: string }>;
}) {
  const { code } = await params;
  const { phone, k } = await searchParams;

  const order = await prisma.order.findUnique({
    where: { code: decodeURIComponent(code) },
    include: { items: true },
  });
  if (!order) notFound();

  const phoneOk = Boolean(order.customerPhone) && order.customerPhone === phone;
  const pickupKeyOk =
    order.fulfillmentType === "PICKUP" &&
    !order.customerPhone &&
    Boolean(k) &&
    order.checkoutKey === k;
  if (!phoneOk && !pickupKeyOk) {
    return (
      <div className="mx-auto w-full max-w-lg space-y-3">
        <p className="text-sm text-muted-foreground">
          {order.customerPhone
            ? "Vui lòng nhập số điện thoại để xem đơn."
            : "Không xem được đơn này. Hãy tra cứu lại bằng mã đơn."}
        </p>
        <Link href="/don-hang" className="text-sm text-primary hover:underline">
          Tra cứu đơn
        </Link>
      </div>
    );
  }

  const steps = trackingSteps(order.fulfillmentType);
  const currentIndex =
    order.status === "CANCELLED"
      ? -1
      : steps.findIndex((step) => step.status === order.status);

  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href="/don-hang" className="hover:underline">
            Đơn của tôi
          </Link>
        </p>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          {order.code}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {customerStatusLabel(order.status, order.fulfillmentType)} ·{" "}
          {FULFILLMENT_LABEL[order.fulfillmentType]}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Đặt lúc {formatVnDateTime(order.createdAt)}
        </p>
      </div>

      <ol className="glass space-y-2 rounded-[1.4rem] p-4">
        {steps.map((step, index) => {
          const done = currentIndex >= index && order.status !== "CANCELLED";
          return (
            <li key={step.status} className="flex items-center gap-3 text-sm">
              <span
                className={`inline-flex size-7 items-center justify-center rounded-full text-xs font-semibold ${
                  done
                    ? "brand-fill text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {index + 1}
              </span>
              <span className={done ? "font-medium" : "text-muted-foreground"}>
                {step.label}
              </span>
            </li>
          );
        })}
        {order.status === "CANCELLED" ? (
          <li className="text-sm font-medium text-destructive">Đơn đã hủy</li>
        ) : null}
      </ol>

      <section className="glass space-y-3 rounded-[1.4rem] p-4">
        {order.items.map((item) => {
          const comboContents = Array.isArray(item.comboContents)
            ? (item.comboContents as ComboContent[])
            : [];
          return (
            <div key={item.id} className="flex items-start gap-3">
              <ProductImage
                src={item.imageUrl}
                alt={item.productName}
                size={48}
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{item.productName}</p>
                {comboContents.length > 0 ? (
                  <p className="text-xs text-muted-foreground">
                    {comboContents
                      .map((content) => `${content.name} × ${content.qty}`)
                      .join(", ")}
                  </p>
                ) : item.unitName ? (
                  <p className="text-xs text-muted-foreground">{item.unitName}</p>
                ) : null}
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatVnd(item.unitPrice)} × {item.qty}
                </p>
              </div>
              <p className="text-sm font-semibold">{formatVnd(item.lineTotal)}</p>
            </div>
          );
        })}
        {order.customerAddress ? (
          <p className="text-sm text-muted-foreground">
            Địa chỉ: {order.customerAddress}
          </p>
        ) : null}
        <OrderLocation
          lat={order.customerLat}
          lng={order.customerLng}
          accuracy={order.locationAccuracy}
        />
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
                  ? "Shop xác nhận sau"
                  : order.shippingFee > 0
                    ? formatVnd(order.shippingFee)
                    : "Miễn phí"}
              </span>
            </div>
          </div>
        ) : null}
        <div className="flex items-center justify-between border-t border-white/50 pt-3 font-semibold">
          <span>Tổng tiền</span>
          <span className="text-cta">{formatVnd(order.total)}</span>
        </div>
      </section>
    </div>
  );
}
