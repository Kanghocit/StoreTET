"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getImageFile, saveProductImage } from "@/lib/upload";
import { invalidateProductCatalog } from "@/lib/product-catalog";

const comboItemSchema = z.object({
  productId: z.string().min(1),
  qty: z.coerce.number().int().min(1),
});

const comboSchema = z.object({
  name: z.string().trim().min(1, "Vui lòng nhập tên combo."),
  price: z.coerce.number().min(0, "Giá combo không hợp lệ."),
  items: z.array(comboItemSchema).min(1, "Combo cần ít nhất một sản phẩm."),
});

function parseItems(formData: FormData) {
  try {
    return JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return [];
  }
}

async function assertProductsExist(productIds: string[]) {
  const uniqueIds = [...new Set(productIds)];
  const products = await prisma.product.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true },
  });
  if (products.length !== uniqueIds.length) {
    throw new Error("Một số sản phẩm trong combo không còn tồn tại.");
  }
}

function mergeItems(items: { productId: string; qty: number }[]) {
  const merged = new Map<string, number>();
  for (const item of items) {
    merged.set(item.productId, (merged.get(item.productId) ?? 0) + item.qty);
  }
  return [...merged.entries()].map(([productId, qty]) => ({ productId, qty }));
}

export async function createComboAction(formData: FormData) {
  await requireAdmin();
  const parsed = comboSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    items: parseItems(formData),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.");
  }

  const items = mergeItems(parsed.data.items);
  await assertProductsExist(items.map((item) => item.productId));
  const imageUrl = await saveProductImage(getImageFile(formData));

  await prisma.combo.create({
    data: {
      name: parsed.data.name,
      price: Math.round(parsed.data.price * 1000),
      imageUrl,
      active: formData.get("active") !== "off",
      items: { create: items },
    },
  });

  invalidateProductCatalog();
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function updateComboAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Thiếu mã combo.");

  const parsed = comboSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    items: parseItems(formData),
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.");
  }

  const items = mergeItems(parsed.data.items);
  await assertProductsExist(items.map((item) => item.productId));
  const imageUrl = await saveProductImage(getImageFile(formData));

  await prisma.comboItem.deleteMany({ where: { comboId: id } });
  await prisma.combo.update({
    where: { id },
    data: {
      name: parsed.data.name,
      price: Math.round(parsed.data.price * 1000),
      active: formData.get("active") === "on",
      ...(imageUrl ? { imageUrl } : {}),
      items: { create: items },
    },
  });

  invalidateProductCatalog();
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function deleteComboAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Thiếu mã combo.");
  await prisma.combo.delete({ where: { id } });
  invalidateProductCatalog();
  revalidatePath("/admin");
  revalidatePath("/");
}
