"use client";

import { useMemo, useState } from "react";
import {
  createComboAction,
  deleteComboAction,
  updateComboAction,
} from "@/app/actions/combos";
import { RefreshAfterSubmit } from "./refresh-after-submit";
import { SearchableSelect } from "./searchable-select";
import { ImageField } from "./image-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ProductImage } from "@/components/product-image";
import { formatVnd } from "@/lib/money";
import { Plus, Save, Trash2, X } from "lucide-react";

type ProductOption = {
  id: string;
  name: string;
  price: number;
  unitName?: string | null;
};

type ComboItemRow = {
  productId: string;
  name: string;
  qty: number;
  price: number;
};

type ComboRow = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  active: boolean;
  items: ComboItemRow[];
};

function ComboItemsEditor({
  products,
  items,
  onChange,
}: {
  products: ProductOption[];
  items: ComboItemRow[];
  onChange: (items: ComboItemRow[]) => void;
}) {
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [pickerKey, setPickerKey] = useState(0);

  const addItem = () => {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    const existing = items.find((item) => item.productId === product.id);
    if (existing) {
      onChange(
        items.map((item) =>
          item.productId === product.id
            ? { ...item, qty: item.qty + qty }
            : item,
        ),
      );
    } else {
      onChange([
        ...items,
        {
          productId: product.id,
          name: product.name,
          qty,
          price: product.price,
        },
      ]);
    }
    setProductId("");
    setQty(1);
    setPickerKey((value) => value + 1);
  };

  const componentTotal = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );

  return (
    <div className="space-y-3">
      <input type="hidden" name="items" value={JSON.stringify(items.map((item) => ({ productId: item.productId, qty: item.qty })))} />
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_5.5rem_auto]">
        <SearchableSelect
          key={pickerKey}
          name="comboProductPicker"
          options={products.map((product) => ({
            id: product.id,
            name: product.name,
          }))}
          defaultValue={productId}
          placeholder="Chọn sản phẩm"
          allowEmpty
          onValueChange={setProductId}
        />
        <Input
          type="number"
          inputMode="numeric"
          min={1}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          aria-label="Số lượng"
        />
        <Button type="button" variant="outline" onClick={addItem}>
          <Plus aria-hidden />
          Thêm món
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Chưa có sản phẩm trong combo.
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
            >
              <span className="min-w-0 truncate">
                {item.name} × {item.qty}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">
                  {formatVnd(item.price * item.qty)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onChange(items.filter((row) => row.productId !== item.productId))
                  }
                >
                  <X aria-hidden />
                  Xóa
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-muted-foreground">
        Tổng giá lẻ: {formatVnd(componentTotal)}
      </p>
    </div>
  );
}

export function CombosTable({
  products,
  combos,
}: {
  products: ProductOption[];
  combos: ComboRow[];
}) {
  const [q, setQ] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createItems, setCreateItems] = useState<ComboItemRow[]>([]);
  const editing = combos.find((combo) => combo.id === editingId) ?? null;
  const [editItems, setEditItems] = useState<ComboItemRow[]>([]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return combos;
    return combos.filter((combo) => combo.name.toLowerCase().includes(needle));
  }, [combos, q]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold">Tạo combo</h2>
        </CardHeader>
        <CardContent>
          <form action={createComboAction} className="space-y-3">
            <RefreshAfterSubmit onComplete={() => setCreateItems([])} />
            <Input name="name" placeholder="Tên combo" required />
            <Input
              name="price"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              placeholder="Giá combo (nghìn)"
              required
            />
            <ImageField />
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="active" defaultChecked />
              Đang bán
            </label>
            <ComboItemsEditor
              products={products}
              items={createItems}
              onChange={setCreateItems}
            />
            <Button type="submit">
              <Plus aria-hidden />
              Thêm combo
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 space-y-0 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold">Danh sách combo</h2>
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm combo..."
            className="w-full sm:max-w-56"
          />
        </CardHeader>
        <CardContent className="space-y-3">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {combos.length === 0 ? "Chưa có combo." : "Không tìm thấy."}
            </p>
          ) : (
            filtered.map((combo) => {
              const componentTotal = combo.items.reduce(
                (sum, item) => sum + item.price * item.qty,
                0,
              );
              const isEditing = editing?.id === combo.id;
              return (
                <div
                  key={combo.id}
                  className="space-y-3 rounded-lg border border-border p-3"
                >
                  <div className="flex items-start gap-3">
                    <ProductImage src={combo.imageUrl} alt={combo.name} size={56} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{combo.name}</p>
                      <p className="text-sm text-cta">{formatVnd(combo.price)}</p>
                      <p className="text-xs text-muted-foreground">
                        Giá lẻ {formatVnd(componentTotal)} ·{" "}
                        {combo.active ? "Đang bán" : "Tạm ẩn"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {combo.items
                          .map((item) => `${item.name} × ${item.qty}`)
                          .join(", ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingId(combo.id);
                        setEditItems(combo.items);
                      }}
                    >
                      Sửa
                    </Button>
                    <form action={deleteComboAction}>
                      <RefreshAfterSubmit />
                      <input type="hidden" name="id" value={combo.id} />
                      <Button type="submit" variant="destructive" size="sm">
                        <Trash2 aria-hidden />
                        Xóa
                      </Button>
                    </form>
                  </div>
                  {isEditing ? (
                    <form action={updateComboAction} className="space-y-3 border-t border-border pt-3">
                      <RefreshAfterSubmit onComplete={() => setEditingId(null)} />
                      <input type="hidden" name="id" value={combo.id} />
                      <Input name="name" defaultValue={combo.name} required />
                      <Input
                        name="price"
                        type="number"
                        inputMode="numeric"
                        min={0}
                        defaultValue={combo.price / 1000}
                        required
                      />
                      <ImageField currentUrl={combo.imageUrl} />
                      <label className="flex min-h-11 items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          name="active"
                          defaultChecked={combo.active}
                        />
                        Đang bán
                      </label>
                      <ComboItemsEditor
                        products={products}
                        items={editItems}
                        onChange={setEditItems}
                      />
                      <div className="flex gap-2">
                        <Button type="submit">
                          <Save aria-hidden />
                          Lưu combo
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setEditingId(null)}
                        >
                          Hủy
                        </Button>
                      </div>
                    </form>
                  ) : null}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
