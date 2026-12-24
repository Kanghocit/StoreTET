import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import {
  createProductAction,
  deleteProductAction,
  updateProductAction,
} from "@/app/actions/products";
import { AdminTabs } from "./admin-tabs";

export default async function AdminPage() {
  await requireAdmin();

  const [categories, units, products, combos] = await Promise.all([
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
      <div>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Quản trị mặt hàng</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Xem danh sách sản phẩm. Bấm biểu tượng mắt để xem chi tiết và sửa. Loại và đơn vị giữ ở các tab còn lại.
        </p>
      </div>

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
