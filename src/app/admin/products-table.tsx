"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshAfterSubmit } from "./refresh-after-submit";
import { SearchableSelect } from "./searchable-select";
import { ImageField } from "./image-field";
import { ProductViewButton } from "./product-view-button";
import { ProductDetailDialog, type ProductRow } from "./product-detail-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProductImage } from "@/components/product-image";
import { formatVnd } from "@/lib/money";
import { Plus, X } from "lucide-react";

const DIALOG_STORAGE_KEY = "KStore-admin-product-dialog";

function readDialogState(): { id: string | null; saved: boolean } {
  if (typeof window === "undefined") return { id: null, saved: false };
  try {
    const raw = sessionStorage.getItem(DIALOG_STORAGE_KEY);
    if (!raw) return { id: null, saved: false };
    const parsed = JSON.parse(raw) as { id?: string; saved?: boolean };
    return { id: parsed.id ?? null, saved: Boolean(parsed.saved) };
  } catch {
    return { id: null, saved: false };
  }
}

function writeDialogState(id: string | null, saved = false) {
  if (typeof window === "undefined") return;
  if (!id) {
    sessionStorage.removeItem(DIALOG_STORAGE_KEY);
    return;
  }
  sessionStorage.setItem(DIALOG_STORAGE_KEY, JSON.stringify({ id, saved }));
}

type Category = { id: string; name: string };
type Unit = { id: string; name: string };

export function ProductsTable({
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
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    const stored = readDialogState();
    if (!stored.id) return;
    setSelectedId(stored.id);
    setJustSaved(stored.saved);
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        (p.categoryName?.toLowerCase().includes(needle) ?? false) ||
        (p.unitName?.toLowerCase().includes(needle) ?? false),
    );
  }, [products, q]);

  const selectedProduct =
    products.find((product) => product.id === selectedId) ?? null;

  return (
    <Card>
      <CardHeader className="space-y-4">
        <form
          action={createProductAction}
          className="grid gap-3 sm:grid-cols-2"
        >
          <RefreshAfterSubmit />
          <SearchableSelect
            name="categoryId"
            options={categories}
            placeholder="-- Loại --"
            allowEmpty
            className="w-full"
          />
          <SearchableSelect
            name="unitId"
            options={units}
            placeholder="-- Đơn vị --"
            allowEmpty
            className="w-full"
          />
          <Input
            name="name"
            placeholder="Tên sản phẩm"
            className="w-full sm:col-span-2"
            required
          />
          <Input
            name="price"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder="Đơn giá (nghìn)"
            className="w-full"
            required
          />
          <ImageField />
          <div className="sm:col-span-2">
            <Button type="submit" className="w-full sm:w-auto">
              <Plus aria-hidden />
              Thêm sản phẩm
            </Button>
          </div>
        </form>
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tên, loại hoặc đơn vị..."
            className="min-w-0 w-full flex-1 sm:max-w-md"
          />
          {q.trim() ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setQ("")}
            >
              <X aria-hidden />
              Xóa lọc
            </Button>
          ) : null}
          <span className="shrink-0 text-sm text-muted-foreground">
            {filtered.length}
            {q.trim() ? ` / ${products.length}` : ""} sản phẩm
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {products.length === 0
              ? "Chưa có sản phẩm. Thêm tên, đơn giá và hình ảnh ở trên."
              : "Không tìm thấy."}
          </p>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="flex items-start gap-3 rounded-lg border border-border p-3"
                >
                  <ProductImage src={p.imageUrl} alt={p.name} size={56} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {p.categoryName || "Chưa phân loại"}
                      {" · "}
                      {p.unitName || "--"}
                    </p>
                    <p className="text-sm">
                      {p.price / 1000} nghìn
                      <span className="text-muted-foreground">
                        {" "}
                        · {formatVnd(p.price)}
                        {p.unitName ? ` / ${p.unitName}` : ""}
                      </span>
                    </p>
                  </div>
                  <ProductViewButton
                    productName={p.name}
                    onClick={() => {
                      setSelectedId(p.id);
                      setJustSaved(false);
                      writeDialogState(p.id, false);
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ảnh</TableHead>
                    <TableHead>Đơn vị</TableHead>
                    <TableHead>Tên</TableHead>
                    <TableHead>Đơn giá (nghìn)</TableHead>
                    <TableHead>Hiển thị</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <ProductImage src={p.imageUrl} alt={p.name} size={40} />
                      </TableCell>
                      <TableCell>{p.unitName || "--"}</TableCell>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.price / 1000}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatVnd(p.price)}
                        {p.unitName ? ` / ${p.unitName}` : ""}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end">
                          <ProductViewButton
                            productName={p.name}
                            onClick={() => {
                              setSelectedId(p.id);
                              setJustSaved(false);
                              writeDialogState(p.id, false);
                            }}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
      <ProductDetailDialog
        product={selectedProduct}
        categories={categories}
        units={units}
        open={selectedProduct !== null}
        justSaved={justSaved}
        onSaved={() => {
          if (!selectedId) return;
          setJustSaved(true);
          writeDialogState(selectedId, true);
        }}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
            setJustSaved(false);
            writeDialogState(null);
          }
        }}
        updateProductAction={updateProductAction}
        deleteProductAction={deleteProductAction}
      />
    </Card>
  );
}
