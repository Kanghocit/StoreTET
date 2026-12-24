"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { lineTotal } from "@/lib/money";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import { recordAbuseFromHeaders } from "@/lib/abuse";
import { hitRateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { nextStaffStatus } from "@/lib/order-status";
import {
  distanceKm,
  isValidCoordinate,
  shippingFeeForDistance,
} from "@/lib/maps";
import { getShopSettings, hasShopLocation } from "@/lib/shop-settings";

export type CreateOrderState =
  | {
      ok: true;
      code: string;
      total: number;
      phone: string;
      checkoutKey: string | null;
    }
  | { ok: false; error: string }
  | null;

export type LookupOrderState =
  | {
      ok: true;
      code: string;
      phone: string;
      checkoutKey: string | null;
      total: number;
      fulfillmentType: "PICKUP" | "DELIVERY";
    }
  | { ok: false; error: string }
  | null;

const itemSchema = z.object({
  kind: z.enum(["product", "combo"]),
  id: z.string().min(1),
  qty: z.coerce.number().int().min(1),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().optional().default(""),
  customerPhone: z.string().trim().optional().default(""),
  fulfillmentType: z.enum(["PICKUP", "DELIVERY"]),
  customerAddress: z.string().trim().optional(),
  customerLat: z.coerce.number().optional(),
  customerLng: z.coerce.number().optional(),
  locationAccuracy: z.coerce.number().optional(),
  note: z.string().trim().optional(),
  checkoutKey: z.string().trim().min(8).max(80).optional(),
  items: z.array(itemSchema).min(1, "Giỏ hàng đang trống."),
});

function optionalNumber(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  return raw ? raw : undefined;
}

async function nextOrderCode() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const prefix = `DH-${y}${m}${d}-`;
  const count = await prisma.order.count({
    where: { code: { startsWith: prefix } },
  });
  return `${prefix}${String(count + 1).padStart(3, "0")}`;
}

function isUniqueConflict(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function orderSuccess(order: {
  code: string;
  total: number;
  customerPhone: string;
  checkoutKey: string | null;
}) {
  return {
    ok: true as const,
    code: order.code,
    total: order.total,
    phone: order.customerPhone,
    checkoutKey: order.checkoutKey,
  };
}

function itemsFingerprint(
  items: { kind: string; id?: string | null; productId?: string | null; comboId?: string | null; qty: number }[],
) {
  return items
    .map((item) => {
      const id = item.id ?? item.productId ?? item.comboId ?? "";
      const kind = item.kind === "COMBO" || item.kind === "combo" ? "combo" : "product";
      return `${kind}:${id}:${item.qty}`;
    })
    .sort()
    .join("|");
}

async function findRecentDuplicateOrder(input: {
  phone: string;
  fingerprint: string;
  total: number;
}) {
  const recent = await prisma.order.findMany({
    where: {
      customerPhone: input.phone,
      total: input.total,
      createdAt: { gte: new Date(Date.now() - 45_000) },
      status: { not: "CANCELLED" },
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    recent.find(
      (order) => itemsFingerprint(order.items) === input.fingerprint,
    ) ?? null
  );
}

export async function createOrderAction(
  _prev: CreateOrderState,
  formData: FormData,
): Promise<CreateOrderState> {
  const headerList = await headers();
  const honeypot = String(formData.get("company") ?? "").trim();
  if (honeypot) {
    await recordAbuseFromHeaders(headerList, {
      path: "/dat-hang",
      method: "POST",
      reason: "Honeypot đặt hàng",
    });
    return { ok: false, error: "Không thể gửi đơn hàng." };
  }

  const ip = getClientIpFromHeaders(headerList);
  const checkoutKey = String(formData.get("checkoutKey") ?? "").trim() || undefined;
  if (checkoutKey) {
    const existing = await prisma.order.findUnique({ where: { checkoutKey } });
    if (existing) return orderSuccess(existing);
  }

  const ipLimit = await hitRateLimit(`order:ip:${ip}`, 5, 10 * 60_000);
  if (!ipLimit.ok) {
    await recordAbuseFromHeaders(headerList, {
      path: "/dat-hang",
      method: "POST",
      reason: "Spam đặt hàng",
    });
    return { ok: false, error: RATE_LIMIT_MESSAGE };
  }

  let itemsRaw: unknown = [];
  try {
    itemsRaw = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { ok: false, error: "Giỏ hàng không hợp lệ." };
  }

  const parsed = createOrderSchema.safeParse({
    customerName: formData.get("customerName") ?? "",
    customerPhone: formData.get("customerPhone") ?? "",
    fulfillmentType: formData.get("fulfillmentType"),
    customerAddress: formData.get("customerAddress") || undefined,
    customerLat: optionalNumber(formData.get("customerLat")),
    customerLng: optionalNumber(formData.get("customerLng")),
    locationAccuracy: optionalNumber(formData.get("locationAccuracy")),
    note: formData.get("note") || undefined,
    checkoutKey,
    items: itemsRaw,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.",
    };
  }

  if (parsed.data.fulfillmentType === "DELIVERY") {
    if (!parsed.data.customerName) {
      return { ok: false, error: "Vui lòng nhập tên khách." };
    }
    if (parsed.data.customerPhone.length < 8) {
      return { ok: false, error: "Vui lòng nhập số điện thoại hợp lệ." };
    }
    if (!parsed.data.customerAddress) {
      return { ok: false, error: "Vui lòng nhập địa chỉ giao hàng." };
    }
  }

  const hasLat = parsed.data.customerLat != null;
  const hasLng = parsed.data.customerLng != null;
  if (hasLat !== hasLng) {
    return { ok: false, error: "Vị trí giao hàng không hợp lệ." };
  }
  if (
    parsed.data.fulfillmentType === "DELIVERY" &&
    hasLat &&
    hasLng &&
    !isValidCoordinate(parsed.data.customerLat!, parsed.data.customerLng!)
  ) {
    return { ok: false, error: "Vị trí giao hàng không hợp lệ." };
  }

  const shopSettings = await getShopSettings();
  let shippingFee = 0;
  let deliveryDistanceKm: number | null = null;
  if (
    parsed.data.fulfillmentType === "DELIVERY" &&
    hasLat &&
    hasLng &&
    hasShopLocation(shopSettings)
  ) {
    deliveryDistanceKm = distanceKm(
      shopSettings.shopLat!,
      shopSettings.shopLng!,
      parsed.data.customerLat!,
      parsed.data.customerLng!,
    );
    shippingFee = shippingFeeForDistance(
      deliveryDistanceKm,
      shopSettings.freeDeliveryKm,
      shopSettings.overDistanceFee,
    );
  }

  if (parsed.data.customerPhone) {
    const phoneLimit = await hitRateLimit(
      `order:phone:${parsed.data.customerPhone}`,
      3,
      10 * 60_000,
    );
    if (!phoneLimit.ok) {
      await recordAbuseFromHeaders(headerList, {
        path: "/dat-hang",
        method: "POST",
        reason: "Spam đặt hàng theo số điện thoại",
      });
      return { ok: false, error: RATE_LIMIT_MESSAGE };
    }
  }

  const productQty = new Map<string, number>();
  const comboQty = new Map<string, number>();
  for (const item of parsed.data.items) {
    const target = item.kind === "combo" ? comboQty : productQty;
    target.set(item.id, (target.get(item.id) ?? 0) + item.qty);
  }

  const [products, combos] = await Promise.all([
    productQty.size
      ? prisma.product.findMany({
          where: { id: { in: [...productQty.keys()] } },
          include: { unit: true },
        })
      : Promise.resolve([]),
    comboQty.size
      ? prisma.combo.findMany({
          where: { id: { in: [...comboQty.keys()] }, active: true },
          include: {
            items: {
              include: {
                product: { select: { name: true, unit: { select: { name: true } } } },
              },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  if (products.length !== productQty.size || combos.length !== comboQty.size) {
    return { ok: false, error: "Một số sản phẩm hoặc combo không còn bán." };
  }

  const orderItems = [
    ...products.map((product) => {
      const qty = productQty.get(product.id) ?? 0;
      return {
        kind: "PRODUCT" as const,
        productId: product.id,
        productName: product.name,
        imageUrl: product.imageUrl,
        unitName: product.unit?.name ?? null,
        unitPrice: product.price,
        qty,
        lineTotal: lineTotal(product.price, qty),
      };
    }),
    ...combos.map((combo) => {
      const qty = comboQty.get(combo.id) ?? 0;
      return {
        kind: "COMBO" as const,
        comboId: combo.id,
        productName: combo.name,
        imageUrl: combo.imageUrl,
        unitName: "combo",
        unitPrice: combo.price,
        qty,
        lineTotal: lineTotal(combo.price, qty),
        comboContents: combo.items.map((item) => ({
          name: item.product.name,
          qty: item.qty,
          unit: item.product.unit?.name ?? "",
        })),
      };
    }),
  ];

  const total =
    orderItems.reduce((sum, item) => sum + item.lineTotal, 0) + shippingFee;
  const fingerprint = itemsFingerprint(parsed.data.items);
  if (parsed.data.customerPhone) {
    const duplicate = await findRecentDuplicateOrder({
      phone: parsed.data.customerPhone,
      fingerprint,
      total,
    });
    if (duplicate) return orderSuccess(duplicate);
  }

  const customerName =
    parsed.data.fulfillmentType === "PICKUP"
      ? parsed.data.customerName || "Khách tại shop"
      : parsed.data.customerName;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = await nextOrderCode();
    try {
      const order = await prisma.order.create({
        data: {
          code,
          status: "PREPARING",
          customerName,
          customerPhone: parsed.data.customerPhone,
          customerAddress:
            parsed.data.fulfillmentType === "DELIVERY"
              ? parsed.data.customerAddress
              : null,
          customerLat:
            parsed.data.fulfillmentType === "DELIVERY" && hasLat
              ? parsed.data.customerLat
              : null,
          customerLng:
            parsed.data.fulfillmentType === "DELIVERY" && hasLng
              ? parsed.data.customerLng
              : null,
          locationAccuracy:
            parsed.data.fulfillmentType === "DELIVERY" && hasLat
              ? parsed.data.locationAccuracy ?? null
              : null,
          fulfillmentType: parsed.data.fulfillmentType,
          shippingFee,
          deliveryDistanceKm,
          note: parsed.data.note || null,
          total,
          checkoutKey: parsed.data.checkoutKey ?? null,
          items: { create: orderItems },
        },
      });

      revalidatePath("/orders");
      revalidatePath("/");
      return orderSuccess(order);
    } catch (error) {
      if (!isUniqueConflict(error)) throw error;
      if (parsed.data.checkoutKey) {
        const existing = await prisma.order.findUnique({
          where: { checkoutKey: parsed.data.checkoutKey },
        });
        if (existing) return orderSuccess(existing);
      }
    }
  }

  return { ok: false, error: "Không tạo được mã đơn. Vui lòng thử lại." };
}

export async function lookupOrderAction(
  _prev: LookupOrderState,
  formData: FormData,
): Promise<LookupOrderState> {
  const headerList = await headers();
  const ip = getClientIpFromHeaders(headerList);
  const limit = await hitRateLimit(`lookup:ip:${ip}`, 20, 10 * 60_000);
  if (!limit.ok) {
    await recordAbuseFromHeaders(headerList, {
      path: "/don-hang",
      method: "POST",
      reason: "Spam tra cứu đơn",
    });
    return { ok: false, error: RATE_LIMIT_MESSAGE };
  }

  const code = String(formData.get("code") ?? "")
    .trim()
    .toUpperCase();
  const phone = String(formData.get("phone") ?? "").trim();
  if (!code) {
    return { ok: false, error: "Vui lòng nhập mã đơn." };
  }

  const order = await prisma.order.findUnique({ where: { code } });
  if (!order) {
    return { ok: false, error: "Không tìm thấy đơn hàng." };
  }
  if (order.customerPhone) {
    if (phone.length < 8 || order.customerPhone !== phone) {
      return { ok: false, error: "Không tìm thấy đơn hàng." };
    }
  } else if (order.fulfillmentType !== "PICKUP") {
    return { ok: false, error: "Không tìm thấy đơn hàng." };
  }

  return {
    ok: true,
    code: order.code,
    phone: order.customerPhone,
    checkoutKey: order.checkoutKey,
    total: order.total,
    fulfillmentType: order.fulfillmentType,
  };
}

export async function advanceOrderAction(formData: FormData) {
  const session = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Thiếu mã đơn.");

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw new Error("Không tìm thấy đơn.");

  const next = nextStaffStatus(order.status, order.fulfillmentType);
  if (!next) throw new Error("Đơn này không thể chuyển trạng thái tiếp.");

  await prisma.order.update({
    where: { id },
    data: {
      status: next,
      confirmedAt: order.confirmedAt ?? new Date(),
      confirmedByUserId: order.confirmedByUserId ?? session.userId,
    },
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${id}`);
  revalidatePath(`/don-hang/${order.code}`);
}

export async function cancelOrderAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Thiếu mã đơn.");

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw new Error("Không tìm thấy đơn.");
  if (order.status === "CANCELLED") throw new Error("Đơn đã hủy.");
  if (order.status === "DELIVERED") throw new Error("Đơn đã hoàn tất.");

  await prisma.order.update({
    where: { id },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${id}`);
  revalidatePath(`/don-hang/${order.code}`);
}
