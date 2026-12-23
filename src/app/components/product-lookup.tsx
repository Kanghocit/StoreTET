"use client";

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Minus, Plus, Search, ShoppingCart, Trash2 } from "lucide-react";
import { lookupProductAction } from "@/app/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ProductImage } from "@/components/product-image";
import { formatVnd, lineTotal } from "@/lib/money";

type SuggestItem = {
  id: string;
  name: string;
  price: number;
  unit: string;
  categoryName?: string;
  imageUrl?: string | null;
};

type CartItem = SuggestItem & { qty: number };

function QuantityStepper({
  value,
  min = 1,
  onChange,
  className,
}: {
  value: number;
  min?: number;
  onChange: (qty: number) => void;
  className?: string;
}) {
  const clamped = Math.max(min, Math.floor(Number(value) || min));
  return (
    <div
      className={`flex h-9 items-stretch overflow-hidden rounded-md border border-input bg-background ${className ?? ""}`}
    >
      <Input
        type="number"
        inputMode="numeric"
        min={min}
        value={clamped}
        onChange={(e) => {
          const v = parseInt(e.target.value, 10);
          if (!Number.isNaN(v)) onChange(Math.max(min, v));
        }}
        className="h-full w-10 shrink rounded-none border-0 py-0 text-center text-sm focus-visible:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-full w-8 shrink cursor-pointer rounded-none border-l border-border p-0"
        onClick={() => onChange(Math.max(min, clamped - 1))}
        disabled={clamped <= min}
        aria-label="Giảm số lượng"
      >
        <Minus className="h-3 w-3" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-full w-8 shrink cursor-pointer rounded-none border-l border-border p-0"
        onClick={() => onChange(clamped + 1)}
        aria-label="Tăng số lượng"
      >
        <Plus className="h-3 w-3" />
      </Button>
    </div>
  );
}

export function ProductLookup() {
  const [state, action, pending] = useActionState(lookupProductAction, null);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SuggestItem[]>([]);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      abortRef.current?.abort();
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const timer = setTimeout(async () => {
      try {
        setLoadingSuggest(true);
        const res = await fetch(
          `/api/products/suggest?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = (await res.json()) as { items: SuggestItem[] };
        setSuggestions(data.items ?? []);
      } catch {
        // ignore abort / network errors
      } finally {
        setLoadingSuggest(false);
      }
    }, 200);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  const handleSelect = (item: SuggestItem) => {
    setQuery(item.name);
    setSuggestions([]);
    const fd = new FormData();
    fd.set("id", item.id);
    startTransition(() => {
      action(fd);
    });
  };

  const addToCart = (item: SuggestItem, qty: number) => {
    const safeQty = Math.max(1, qty);
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + safeQty } : i,
        );
      }
      return [...prev, { ...item, qty: safeQty }];
    });
  };

  const handleAddToCartFromState = () => {
    if (!state?.ok) return;
    addToCart(
      {
        id: state.id,
        name: state.name,
        price: state.price,
        unit: state.unit,
        categoryName: state.categoryName,
        imageUrl: state.imageUrl,
      },
      1,
    );
  };

  const handleQtyChange = (id: string, qty: number) => {
    if (!Number.isFinite(qty) || qty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id));
      return;
    }
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
  };

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + lineTotal(item.price, item.qty), 0),
    [cart],
  );

  return (
    <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
      <Card>
        <CardHeader className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Tra cứu sản phẩm và tính tiền
          </h1>
          <p className="text-sm text-muted-foreground">
            Tìm theo tên, thêm vào giỏ và xem tổng tiền đơn hàng.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={action} className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              name="name"
              placeholder="Nhập tên sản phẩm"
              className="flex-1"
              autoComplete="off"
            />
            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
              <Search aria-hidden />
              {pending ? "Đang tra cứu..." : "Tra cứu"}
            </Button>
          </form>

          {suggestions.length > 0 && (
            <div className="max-h-72 w-full overflow-auto rounded-md border border-border bg-card text-sm">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="flex min-h-12 w-full cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors duration-200 hover:bg-muted"
                  onClick={() => handleSelect(s)}
                >
                  <ProductImage src={s.imageUrl} alt={s.name} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{s.name}</span>
                    {s.categoryName ? (
                      <span className="text-xs text-muted-foreground">
                        {s.categoryName}
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatVnd(s.price)}
                    {s.unit ? ` / ${s.unit}` : ""}
                  </span>
                </button>
              ))}
              {loadingSuggest && (
                <div className="border-t border-border px-3 py-1 text-xs text-muted-foreground">
                  Đang tải gợi ý...
                </div>
              )}
            </div>
          )}

          {state?.ok ? (
            <div className="rounded-lg border border-border bg-muted/60 px-3 py-2.5">
              <div className="flex items-start gap-3">
                <ProductImage src={state.imageUrl} alt={state.name} size={48} />
                <div className="min-w-0 flex-1">
                  <div className="font-medium">
                    {state.name}
                    {state.categoryName ? (
                      <span className="ml-1.5 font-normal text-muted-foreground">
                        ({state.categoryName})
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 text-sm">
                    Đơn giá:{" "}
                    <span className="font-semibold text-primary">
                      {formatVnd(state.price)}
                      {state.unit ? ` / ${state.unit}` : ""}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <Button
                      type="button"
                      size="sm"
                      className="h-8"
                      onClick={handleAddToCartFromState}
                    >
                      <ShoppingCart aria-hidden />
                      Thêm vào giỏ
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : state && !state.ok ? (
            <div className="rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
              {state.error}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Gõ tên sản phẩm để xem đơn giá và hình ảnh.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <h2 className="text-base font-semibold">Giỏ hàng</h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {cart.length} mặt hàng
            </span>
            {cart.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                onClick={() => setCart([])}
              >
                <Trash2 aria-hidden />
                Xóa giỏ
              </Button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {cart.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Chưa có sản phẩm trong giỏ.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {cart.map((item) => (
                <div key={item.id} className="flex items-start gap-2.5 py-2.5">
                  <ProductImage src={item.imageUrl} alt={item.name} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Đơn giá: {formatVnd(item.price)}
                      {item.unit ? ` / ${item.unit}` : ""}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <QuantityStepper
                        value={item.qty}
                        min={1}
                        onChange={(qty) => handleQtyChange(item.id, qty)}
                      />
                      <span className="ml-auto text-sm font-semibold">
                        {formatVnd(lineTotal(item.price, item.qty))}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-9 text-destructive hover:text-destructive"
                        onClick={() =>
                          setCart((prev) => prev.filter((i) => i.id !== item.id))
                        }
                      >
                        <Trash2 aria-hidden />
                        Xóa
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-border pt-3 text-sm font-semibold">
            <span>Tổng tiền</span>
            <span className="text-base text-cta">{formatVnd(total)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
