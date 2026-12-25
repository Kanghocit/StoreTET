import { ShopApp } from "@/app/components/shop-app";
import { filterShopCatalog } from "@/lib/catalog-filter";
import { getActiveCombos, getProductCatalog } from "@/lib/product-catalog";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [products, combos] = await Promise.all([
    getProductCatalog(),
    getActiveCombos(),
  ]);
  const filtered = filterShopCatalog({
    products,
    combos,
    category: params.category,
    query: params.q,
  });

  return (
    <ShopApp
      products={products}
      combos={combos}
      initialCategory={filtered.category}
      initialQuery={params.q?.trim() ?? ""}
    />
  );
}
