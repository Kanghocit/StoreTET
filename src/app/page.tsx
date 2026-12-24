import { ShopApp } from "@/app/components/shop-app";
import { getActiveCombos, getProductCatalog } from "@/lib/product-catalog";

export default async function Home() {
  const [products, combos] = await Promise.all([
    getProductCatalog(),
    getActiveCombos(),
  ]);

  return <ShopApp products={products} combos={combos} />;
}
