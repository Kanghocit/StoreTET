import { prisma } from "@/lib/db";

export const SHOP_SETTINGS_KEY = "default";

export async function getShopSettings() {
  return prisma.shopSettings.upsert({
    where: { key: SHOP_SETTINGS_KEY },
    update: {},
    create: { key: SHOP_SETTINGS_KEY },
  });
}

export function hasShopLocation(settings: {
  shopLat: number | null;
  shopLng: number | null;
}) {
  return settings.shopLat != null && settings.shopLng != null;
}
