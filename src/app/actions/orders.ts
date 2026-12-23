"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { lineTotal } from "@/lib/money";

export type CreateOrderState =
  | { ok: true; code: string; total: number }
  | { ok: false; error: string }
  | null;

const itemSchema = z.object({
  id: z.string().min(1),
  qty: z.coerce.number().int().min(1),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(1, "Vui lòng nhập tên khách."),
  customerPhone: z.string().trim().min(8, "Vui lòng nhập số điện thoại hợp lệ."),
  note: z.string().trim().optional(),
  items: z.array(itemSchema).min(1, "Giỏ hàng đang trống."),
});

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

export async function createOrderAction(
  _prev: CreateOrderState,
  formData: FormData,
): Promise<CreateOrderState> {
  let itemsRaw: unknown = [];
  try {
    itemsRaw = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { ok: false, error: "Giỏ hàng không hợp lệ." };
  }

  const parsed = createOrderSchema.safeParse({
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    note: formData.get("note") || undefined,
    items: itemsRaw,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.",
    };
  }

  const merged = new Map<string, number>();
  for (const item of parsed.data.items) {
    merged.set(item.id, (merged.get(item.id) ?? 0) + item.qty);
  }

  const products = await prisma.product.findMany({
    where: { id: { in: [...merged.keys()] } },
    include: { unit: true },
  });

  if (products.length !== merged.size) {
    return { ok: false, error: "Một số sản phẩm không còn tồn tại." };
  }

  const orderItems = products.map((product) => {
    const qty = merged.get(product.id) ?? 0;
    return {
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl,
      unitName: product.unit?.name ?? null,
      unitPrice: product.price,
      qty,
      lineTotal: lineTotal(product.price, qty),
    };
  });

  const total = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const code = await nextOrderCode();

  await prisma.order.create({
    data: {
      code,
      status: "PENDING",
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      note: parsed.data.note || null,
      total,
      items: { create: orderItems },
    },
  });

  revalidatePath("/orders");
  revalidatePath("/");
  return { ok: true, code, total };
}

export async function confirmOrderAction(formData: FormData) {
  const session = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Thiếu mã đơn.");

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw new Error("Không tìm thấy đơn.");
  if (order.status !== "PENDING") throw new Error("Chỉ xác nhận đơn đang chờ.");

  await prisma.order.update({
    where: { id },
    data: {
      status: "CONFIRMED",
      confirmedAt: new Date(),
      confirmedByUserId: session.userId,
    },
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${id}`);
}

export async function cancelOrderAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Thiếu mã đơn.");

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw new Error("Không tìm thấy đơn.");
  if (order.status === "CANCELLED") throw new Error("Đơn đã hủy.");

  await prisma.order.update({
    where: { id },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${id}`);
}
