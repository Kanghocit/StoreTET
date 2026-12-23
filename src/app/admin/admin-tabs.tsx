"use client";

import { CategoriesTable } from "./categories-table";
import { UnitsTable } from "./units-table";
import { ProductsTable } from "./products-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Category = { id: string; name: string };
type Unit = { id: string; name: string };

type ProductRow = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  categoryId?: string;
  categoryName?: string | null;
  unitId?: string;
  unitName?: string | null;
};

export function AdminTabs({
  categories,
  units,
  products,
  createProductAction,
  updateProductAction,
  deleteProductAction,
}: {
  categories: Category[];
  units: Unit[];
  products: ProductRow[];
  createProductAction: (formData: FormData) => void | Promise<void>;
  updateProductAction: (formData: FormData) => void | Promise<void>;
  deleteProductAction: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <Tabs defaultValue="products" className="w-full space-y-4 sm:space-y-6">
      <TabsList className="grid h-11 w-full grid-cols-3 sm:h-9 sm:max-w-lg">
        <TabsTrigger value="products" className="px-1 text-xs sm:px-2 sm:text-sm">
          Sản phẩm
        </TabsTrigger>
        <TabsTrigger value="categories" className="px-1 text-xs sm:px-2 sm:text-sm">
          <span className="sm:hidden">Loại</span>
          <span className="hidden sm:inline">Loại sản phẩm</span>
        </TabsTrigger>
        <TabsTrigger value="units" className="px-1 text-xs sm:px-2 sm:text-sm">
          Đơn vị
        </TabsTrigger>
      </TabsList>
      <TabsContent value="products">
        <ProductsTable
          categories={categories}
          units={units}
          products={products}
          createProductAction={createProductAction}
          updateProductAction={updateProductAction}
          deleteProductAction={deleteProductAction}
        />
      </TabsContent>
      <TabsContent value="categories">
        <CategoriesTable categories={categories} />
      </TabsContent>
      <TabsContent value="units">
        <UnitsTable units={units} />
      </TabsContent>
    </Tabs>
  );
}
