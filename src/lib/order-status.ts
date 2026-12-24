import type { FulfillmentType, OrderStatus } from "@/generated/prisma";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PREPARING: "Đang chuẩn bị đơn",
  READY: "Đã chuẩn bị xong",
  SHIPPING: "Đang vận chuyển",
  DELIVERED: "Đã đến nơi",
  CANCELLED: "Đã hủy",
};

export const FULFILLMENT_LABEL: Record<FulfillmentType, string> = {
  PICKUP: "Nhận tại shop",
  DELIVERY: "Ship tận nhà",
};

export function customerStatusLabel(
  status: OrderStatus,
  fulfillmentType: FulfillmentType,
) {
  if (status === "DELIVERED" && fulfillmentType === "PICKUP") {
    return "Đã nhận tại shop";
  }
  return ORDER_STATUS_LABEL[status];
}

export function trackingSteps(fulfillmentType: FulfillmentType) {
  if (fulfillmentType === "PICKUP") {
    return [
      { status: "PREPARING" as const, label: "Đang chuẩn bị đơn" },
      { status: "READY" as const, label: "Đã chuẩn bị xong" },
      { status: "DELIVERED" as const, label: "Đã nhận tại shop" },
    ];
  }
  return [
    { status: "PREPARING" as const, label: "Đang chuẩn bị đơn" },
    { status: "READY" as const, label: "Đã chuẩn bị xong" },
    { status: "SHIPPING" as const, label: "Đang vận chuyển" },
    { status: "DELIVERED" as const, label: "Đã đến nơi" },
  ];
}

export function nextStaffStatus(
  status: OrderStatus,
  fulfillmentType: FulfillmentType,
): OrderStatus | null {
  if (status === "PREPARING") return "READY";
  if (status === "READY") {
    return fulfillmentType === "DELIVERY" ? "SHIPPING" : "DELIVERED";
  }
  if (status === "SHIPPING") return "DELIVERED";
  return null;
}

export function nextStaffActionLabel(
  status: OrderStatus,
  fulfillmentType: FulfillmentType,
) {
  const next = nextStaffStatus(status, fulfillmentType);
  if (next === "READY") return "Đã chuẩn bị xong";
  if (next === "SHIPPING") return "Bắt đầu giao hàng";
  if (next === "DELIVERED" && fulfillmentType === "PICKUP") {
    return "Khách đã nhận tại shop";
  }
  if (next === "DELIVERED") return "Đã đến nơi";
  return null;
}
