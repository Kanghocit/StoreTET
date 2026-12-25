import { revalidateTag, unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import type { ShopCombo, ShopProduct } from "@/lib/shop-types";

export type CatalogItem = ShopProduct;

export {
  catalogCategories,
  filterCatalog,
  filterShopCatalog,
} from "@/lib/catalog-filter";

export const PRODUCT_CATALOG_TAG = "product-catalog";
export const COMBO_CATALOG_TAG = "combo-catalog";

const CATALOG_REVALIDATE_SECONDS = 60;

async function loadProductCatalog(): Promise<CatalogItem[]> {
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

  return products.map((product) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    imageUrl: product.imageUrl,
    unit: product.unit?.name ?? "",
    categoryName: product.category?.name ?? undefined,
  }));
}

async function loadActiveCombos(): Promise<ShopCombo[]> {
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

  return combos.map((combo) => {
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
}

export const getProductCatalog = unstable_cache(
  loadProductCatalog,
  ["product-catalog"],
  {
    tags: [PRODUCT_CATALOG_TAG],
    revalidate: CATALOG_REVALIDATE_SECONDS,
  },
);

export const getActiveCombos = unstable_cache(
  loadActiveCombos,
  ["combo-catalog"],
  {
    tags: [COMBO_CATALOG_TAG],
    revalidate: CATALOG_REVALIDATE_SECONDS,
  },
);

export function invalidateProductCatalog() {
  revalidateTag(PRODUCT_CATALOG_TAG, { expire: 0 });
  revalidateTag(COMBO_CATALOG_TAG, { expire: 0 });
}
