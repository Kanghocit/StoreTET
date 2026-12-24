import { prisma } from "@/lib/db";
import type { ShopCombo, ShopProduct } from "@/lib/shop-types";

export type CatalogItem = ShopProduct;

const CATALOG_TTL_MS = 60_000;

const globalForCatalog = globalThis as unknown as {
  productCatalog?: { items: CatalogItem[]; expiresAt: number };
  comboCatalog?: { items: ShopCombo[]; expiresAt: number };
};

export function invalidateProductCatalog() {
  globalForCatalog.productCatalog = undefined;
  globalForCatalog.comboCatalog = undefined;
}

export async function getProductCatalog(): Promise<CatalogItem[]> {
  const cached = globalForCatalog.productCatalog;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.items;
  }

  const products = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      price: true,
      imageUrl: true,
      unit: { select: { name: true } },
      category: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  });

  const items = products.map((product) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl,
    unit: product.unit?.name ?? "",
    categoryName: product.category?.name ?? undefined,
  }));

  globalForCatalog.productCatalog = {
    items,
    expiresAt: Date.now() + CATALOG_TTL_MS,
  };

  return items;
}

export async function getActiveCombos(): Promise<ShopCombo[]> {
  const cached = globalForCatalog.comboCatalog;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.items;
  }

  const combos = await prisma.combo.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              price: true,
              unit: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  const items = combos.map((combo) => {
    const comboItems = combo.items.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      qty: item.qty,
      unit: item.product.unit?.name ?? "",
    }));
    const componentTotal = combo.items.reduce(
      (sum, item) => sum + item.product.price * item.qty,
      0,
    );
    return {
      id: combo.id,
      name: combo.name,
      price: combo.price,
      imageUrl: combo.imageUrl,
      items: comboItems,
      componentTotal,
    };
  });

  globalForCatalog.comboCatalog = {
    items,
    expiresAt: Date.now() + CATALOG_TTL_MS,
  };

  return items;
}

export function filterCatalog(items: CatalogItem[], query: string, limit = 15) {
  const needle = query.trim().toLowerCase();
  if (!needle) return items.slice(0, limit);

  return items
    .filter(
      (item) =>
        item.name.toLowerCase().includes(needle) ||
        (item.categoryName?.toLowerCase().includes(needle) ?? false),
    )
    .slice(0, limit);
}

export function catalogCategories(
  products: ShopProduct[],
  combos: ShopCombo[],
) {
  const names = new Set<string>();
  for (const product of products) {
    if (product.categoryName) names.add(product.categoryName);
  }
  return ["Tất cả", ...(combos.length ? ["Combo"] : []), ...[...names].sort()];
}

export function filterShopCatalog(input: {
  products: ShopProduct[];
  combos: ShopCombo[];
  category?: string;
  query?: string;
}) {
  const category = input.category?.trim() || "Tất cả";
  const needle = input.query?.trim().toLowerCase() ?? "";

  const products =
    category === "Combo"
      ? []
      : input.products.filter((product) => {
          const matchCategory =
            category === "Tất cả" || product.categoryName === category;
          if (!matchCategory) return false;
          if (!needle) return true;
          return (
            product.name.toLowerCase().includes(needle) ||
            (product.categoryName?.toLowerCase().includes(needle) ?? false)
          );
        });

  const combos =
    category !== "Tất cả" && category !== "Combo"
      ? []
      : input.combos.filter((combo) => {
          if (!needle) return true;
          return (
            combo.name.toLowerCase().includes(needle) ||
            combo.items.some((item) => item.name.toLowerCase().includes(needle))
          );
        });

  return { products, combos, category };
}
