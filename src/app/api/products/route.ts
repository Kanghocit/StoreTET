import { NextResponse } from "next/server";
import {
  catalogCategories,
  filterShopCatalog,
  getActiveCombos,
  getProductCatalog,
} from "@/lib/product-catalog";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category")?.trim() || "Tất cả";
  const query = searchParams.get("q")?.trim() ?? "";

  const [products, combos] = await Promise.all([
    getProductCatalog(),
    getActiveCombos(),
  ]);
  const filtered = filterShopCatalog({ products, combos, category, query });

  return NextResponse.json({
    category: filtered.category,
    q: query,
    categories: catalogCategories(products, combos),
    products: filtered.products,
    combos: filtered.combos,
  });
}
