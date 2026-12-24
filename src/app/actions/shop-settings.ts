"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { isValidCoordinate } from "@/lib/maps";
import { SHOP_SETTINGS_KEY } from "@/lib/shop-settings";

export type ShopSettingsState =
  | { ok: true }
  | { ok: false; error: string }
  | null;

const settingsSchema = z.object({
  shopLat: z.coerce.number(),
  shopLng: z.coerce.number(),
  locationAccuracy: z.coerce.number().optional(),
  freeDeliveryKm: z.coerce.number().positive("Số km miễn phí phải lớn hơn 0."),
  overDistanceFee: z.coerce
    .number()
    .int("Phí ship phải là số nguyên.")
    .min(0, "Phí ship không được âm."),
});

export async function saveShopSettingsAction(
  _prev: ShopSettingsState,
  formData: FormData,
): Promise<ShopSettingsState> {
  await requireAdmin();

  if (!String(formData.get("shopLat") ?? "").trim() || !String(formData.get("shopLng") ?? "").trim()) {
    return { ok: false, error: "Vui lòng lấy vị trí shop." };
  }

  const parsed = settingsSchema.safeParse({
    shopLat: formData.get("shopLat"),
    shopLng: formData.get("shopLng"),
    locationAccuracy: String(formData.get("locationAccuracy") ?? "").trim()
      ? formData.get("locationAccuracy")
      : undefined,
    freeDeliveryKm: formData.get("freeDeliveryKm"),
    overDistanceFee: formData.get("overDistanceFee"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.",
    };
  }

  if (!isValidCoordinate(parsed.data.shopLat, parsed.data.shopLng)) {
    return { ok: false, error: "Vị trí shop không hợp lệ." };
  }

  await prisma.shopSettings.upsert({
    where: { key: SHOP_SETTINGS_KEY },
    update: {
      shopLat: parsed.data.shopLat,
      shopLng: parsed.data.shopLng,
      locationAccuracy: parsed.data.locationAccuracy ?? null,
      freeDeliveryKm: parsed.data.freeDeliveryKm,
      overDistanceFee: parsed.data.overDistanceFee,
    },
    create: {
      key: SHOP_SETTINGS_KEY,
      shopLat: parsed.data.shopLat,
      shopLng: parsed.data.shopLng,
      locationAccuracy: parsed.data.locationAccuracy ?? null,
      freeDeliveryKm: parsed.data.freeDeliveryKm,
      overDistanceFee: parsed.data.overDistanceFee,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/dat-hang");
  return { ok: true };
}
