import { NextResponse } from "next/server";
import { filterCatalog, getProductCatalog } from "@/lib/product-catalog";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const catalog = await getProductCatalog();
  const items = q ? filterCatalog(catalog, q) : catalog;

  return NextResponse.json({ items });
}
