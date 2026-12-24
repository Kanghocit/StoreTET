import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import {
  createProductAction,
  deleteProductAction,
  updateProductAction,
} from "@/app/actions/products";
import Link from "next/link";
import { Shield, Users } from "lucide-react";
import { AdminTabs } from "./admin-tabs";
import { ShopDeliverySettings } from "./shop-delivery-settings";
import { getShopSettings } from "@/lib/shop-settings";
import { Button } from "@/components/ui/button";

export default async function AdminPage() {
  await requireAdmin();

  const [categories, units, products, combos, shopSettings] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.unit.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
        categoryId: true,
        unitId: true,
        category: { select: { name: true } },
        unit: { select: { name: true } },
      },
    }),
    prisma.combo.findMany({
      orderBy: { name: "asc" },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, price: true } },
          },
        },
      },
    }),
    getShopSettings(),
  ]);

  const productsForTable = products.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    imageUrl: p.imageUrl,
    categoryId: p.categoryId ?? undefined,
    categoryName: p.category?.name ?? null,
    unitId: p.unitId ?? undefined,
    unitName: p.unit?.name ?? null,
  }));

  const combosForTable = combos.map((combo) => ({
    id: combo.id,
    name: combo.name,
    price: combo.price,
    imageUrl: combo.imageUrl,
    active: combo.active,
    items: combo.items.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      qty: item.qty,
      price: item.product.price,
    })),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Quản trị mặt hàng</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Xem danh sách sản phẩm. Bấm biểu tượng mắt để xem chi tiết và sửa. Loại và đơn vị giữ ở các tab còn lại.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/tai-khoan">
              <Users aria-hidden />
              Tài khoản
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/bao-mat">
              <Shield aria-hidden />
              IP spam
            </Link>
          </Button>
        </div>
      </div>

      <ShopDeliverySettings
        shopLat={shopSettings.shopLat}
        shopLng={shopSettings.shopLng}
        locationAccuracy={shopSettings.locationAccuracy}
        freeDeliveryKm={shopSettings.freeDeliveryKm}
        overDistanceFee={shopSettings.overDistanceFee}
      />

      <AdminTabs
        categories={categories}
        units={units}
        products={productsForTable}
        combos={combosForTable}
        createProductAction={createProductAction}
        updateProductAction={updateProductAction}
        deleteProductAction={deleteProductAction}
      />
    </div>
  );
}
