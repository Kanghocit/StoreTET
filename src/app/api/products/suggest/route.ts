import { NextResponse } from "next/server";
import { filterCatalog, getProductCatalog } from "@/lib/product-catalog";
import { getClientIpFromHeaders } from "@/lib/client-ip";
import { recordAbuseFromHeaders } from "@/lib/abuse";
import { hitRateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";

export async function GET(req: Request) {
  const ip = getClientIpFromHeaders(req.headers);
  const limit = await hitRateLimit(`suggest:ip:${ip}`, 60, 60_000);
  if (!limit.ok) {
    await recordAbuseFromHeaders(req.headers, {
      path: "/api/products/suggest",
      method: "GET",
      reason: "Spam tìm sản phẩm",
    });
    return NextResponse.json(
      { error: RATE_LIMIT_MESSAGE },
      { status: 429 },
    );
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const catalog = await getProductCatalog();
  const items = q ? filterCatalog(catalog, q) : catalog;

  return NextResponse.json({ items });
}
