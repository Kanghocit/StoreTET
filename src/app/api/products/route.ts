import { NextResponse } from "next/server";
import {
  catalogCategories,
  filterShopCatalog,
  getActiveCombos,
  getProductCatalog,
} from "@/lib/product-catalog";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import { recordAbuseFromHeaders } from "@/lib/abuse";
import { hitRateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const ip = getClientIpFromHeaders(req.headers);
  const limit = await hitRateLimit(`catalog:ip:${ip}`, 120, 60_000);
  if (!limit.ok) {
    await recordAbuseFromHeaders(req.headers, {
      path: "/api/products",
      method: "GET",
      reason: "Spam lọc sản phẩm",
    });
    return NextResponse.json(
      { error: RATE_LIMIT_MESSAGE },
      { status: 429 },
    );
  }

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
