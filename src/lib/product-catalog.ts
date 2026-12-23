import { prisma } from "@/lib/db";

export type CatalogItem = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  unit: string;
  categoryName?: string;
};

const CATALOG_TTL_MS = 60_000;

const globalForCatalog = globalThis as unknown as {
  productCatalog?: { items: CatalogItem[]; expiresAt: number };
};

export function invalidateProductCatalog() {
  globalForCatalog.productCatalog = undefined;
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
