import type { ShopCombo, ShopProduct } from "@/lib/shop-types";

export function filterCatalog(
  items: ShopProduct[],
  query: string,
  limit = 15,
) {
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
