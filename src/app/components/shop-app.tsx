"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Search, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductImage } from "@/components/product-image";
import { TruncatedName } from "@/components/truncated-name";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QuantityStepper } from "@/app/components/quantity-stepper";
import { formatVnd } from "@/lib/money";
import { cartCount, cartTotal, readCart, writeCart } from "@/lib/cart-storage";
import { catalogCategories, filterShopCatalog } from "@/lib/catalog-filter";
import type { CartLine, ShopCombo, ShopProduct } from "@/lib/shop-types";

const CATALOG_REFRESH_MS = 60_000;

function shopHref(category: string, query: string) {
  const params = new URLSearchParams();
  if (category && category !== "Tất cả") params.set("category", category);
  if (query.trim()) params.set("q", query.trim());
  const next = params.toString();
  return next ? `/?${next}` : "/";
}

function lineKey(kind: CartLine["kind"], id: string) {
  return `${kind}:${id}`;
}

function CategoryChipRow({
  categories,
  category,
  onSelect,
}: {
  categories: string[];
  category: string;
  onSelect: (name: string) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startScroll: 0,
    moved: false,
  });

  useEffect(() => {
    const selected = scrollerRef.current?.querySelector<HTMLElement>(
      '[aria-pressed="true"]',
    );
    selected?.scrollIntoView({
      inline: "nearest",
      block: "nearest",
      behavior: "smooth",
    });
  }, [category]);

  return (
    <div
      ref={scrollerRef}
      className="-mx-3 flex w-[calc(100%+1.5rem)] max-w-[calc(100%+1.5rem)] min-w-0 cursor-grab gap-2 overflow-x-auto overflow-y-hidden px-3 pb-1 touch-pan-x active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        const scroller = scrollerRef.current;
        if (!scroller) return;
        dragRef.current = {
          active: true,
          pointerId: event.pointerId,
          startX: event.clientX,
          startScroll: scroller.scrollLeft,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current;
        const scroller = scrollerRef.current;
        if (!drag.active || !scroller || event.pointerId !== drag.pointerId) {
          return;
        }
        const delta = event.clientX - drag.startX;
        if (Math.abs(delta) > 6) {
          drag.moved = true;
          setPressed(null);
          if (!scroller.hasPointerCapture(event.pointerId)) {
            scroller.setPointerCapture(event.pointerId);
          }
        }
        if (drag.moved) {
          scroller.scrollLeft = drag.startScroll - delta;
        }
      }}
      onPointerUp={(event) => {
        const scroller = scrollerRef.current;
        if (scroller?.hasPointerCapture(event.pointerId)) {
          scroller.releasePointerCapture(event.pointerId);
        }
        dragRef.current.active = false;
        setPressed(null);
      }}
      onPointerCancel={(event) => {
        const scroller = scrollerRef.current;
        if (scroller?.hasPointerCapture(event.pointerId)) {
          scroller.releasePointerCapture(event.pointerId);
        }
        dragRef.current.active = false;
        setPressed(null);
      }}
      onWheel={(event) => {
        const scroller = scrollerRef.current;
        if (!scroller) return;
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        scroller.scrollLeft += event.deltaY;
      }}
    >
      {categories.map((name) => {
        const selected = category === name;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={selected}
            onPointerDown={() => setPressed(name)}
            onPointerUp={() => setPressed(null)}
            onPointerLeave={() => setPressed(null)}
            onClick={() => {
              if (dragRef.current.moved) {
                dragRef.current.moved = false;
                return;
              }
              onSelect(name);
            }}
            className={`inline-flex min-h-11 shrink-0 touch-manipulation items-center rounded-full border px-3.5 text-sm whitespace-nowrap transition-all duration-150 active:scale-95 active:brightness-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none ${
              pressed === name ? "scale-95 brightness-90" : ""
            } ${
              selected
                ? "brand-fill border-transparent text-primary-foreground shadow-md"
                : "border-white/60 bg-white/45 text-foreground backdrop-blur-md hover:bg-white/70"
            }`}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}

export function ShopApp({
  products,
  combos,
  initialCategory = "Tất cả",
  initialQuery = "",
}: {
  products: ShopProduct[];
  combos: ShopCombo[];
  initialCategory?: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [liveCatalog, setLiveCatalog] = useState<{
    products: ShopProduct[];
    combos: ShopCombo[];
  } | null>(null);
  const [catalogSource, setCatalogSource] = useState({ products, combos });
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [cartSlot, setCartSlot] = useState<HTMLElement | null>(null);
  const lastCategory = useRef(initialCategory);
  const lastHref = useRef<string | null>(null);
  const refreshInFlight = useRef(false);
  const lastRefreshAt = useRef(0);

  if (
    catalogSource.products !== products ||
    catalogSource.combos !== combos
  ) {
    setCatalogSource({ products, combos });
    setLiveCatalog(null);
  }

  const catalogProducts = liveCatalog?.products ?? products;
  const catalogCombos = liveCatalog?.combos ?? combos;

  useEffect(() => {
    setCart(readCart());
    setReady(true);
    setCartSlot(document.getElementById("mobile-cart-slot"));
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeCart(cart);
  }, [cart, ready]);

  const categories = useMemo(
    () => catalogCategories(catalogProducts, catalogCombos),
    [catalogProducts, catalogCombos],
  );

  const filtered = useMemo(
    () =>
      filterShopCatalog({
        products: catalogProducts,
        combos: catalogCombos,
        category,
        query,
      }),
    [catalogProducts, catalogCombos, category, query],
  );
  const visibleProducts = filtered.products;
  const visibleCombos = filtered.combos;

  useEffect(() => {
    const href = shopHref(category, query);
    if (lastHref.current === null) {
      lastHref.current = href;
      lastCategory.current = category;
      return;
    }
    if (lastHref.current === href) return;

    const categoryChanged = lastCategory.current !== category;
    lastCategory.current = category;
    lastHref.current = href;
    if (`${window.location.pathname}${window.location.search}` !== href) {
      if (categoryChanged) window.history.pushState(null, "", href);
      else window.history.replaceState(null, "", href);
    }
  }, [category, query]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      setCategory(params.get("category")?.trim() || "Tất cả");
      setQuery(params.get("q") ?? "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const refreshCatalog = async () => {
      const now = Date.now();
      if (
        refreshInFlight.current ||
        document.visibilityState === "hidden" ||
        now - lastRefreshAt.current < CATALOG_REFRESH_MS
      ) {
        return;
      }
      refreshInFlight.current = true;
      lastRefreshAt.current = now;
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as {
          products?: ShopProduct[];
          combos?: ShopCombo[];
        };
        if (!Array.isArray(data.products) || !Array.isArray(data.combos)) return;
        setLiveCatalog({ products: data.products, combos: data.combos });
      } catch {
        // Keep the current catalog if a background refresh fails.
      } finally {
        refreshInFlight.current = false;
      }
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") void refreshCatalog();
    };

    const intervalId = window.setInterval(() => {
      void refreshCatalog();
    }, CATALOG_REFRESH_MS);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const addProduct = (product: ShopProduct) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.kind === "product" && item.id === product.id,
      );
      if (existing) {
        return prev.map((item) =>
          item.kind === "product" && item.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          kind: "product",
          id: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          unit: product.unit,
          qty: 1,
        },
      ];
    });
  };

  const addCombo = (combo: ShopCombo) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.kind === "combo" && item.id === combo.id,
      );
      if (existing) {
        return prev.map((item) =>
          item.kind === "combo" && item.id === combo.id
            ? { ...item, qty: item.qty + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          kind: "combo",
          id: combo.id,
          name: combo.name,
          price: combo.price,
          imageUrl: combo.imageUrl,
          unit: "combo",
          qty: 1,
          comboItems: combo.items,
        },
      ];
    });
  };

  const updateQty = (kind: CartLine["kind"], id: string, qty: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.kind === kind && item.id === id ? { ...item, qty } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const count = cartCount(cart);
  const total = cartTotal(cart);

  return (
    <TooltipProvider>
      <div className="w-full">
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_18.5rem]">
          <div className="min-w-0 space-y-4">
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                Cửa hàng KStore
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Chọn sản phẩm hoặc combo, thêm vào giỏ rồi đặt hàng.
              </p>
            </div>

            <label className="relative block">
              <span className="sr-only">Tìm sản phẩm</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên sản phẩm hoặc combo"
                className="h-12 rounded-full pl-9"
                autoComplete="off"
              />
            </label>

            <CategoryChipRow
              categories={categories}
              category={category}
              onSelect={setCategory}
            />

            <p
              className="min-h-5 text-sm text-muted-foreground"
              role="status"
              aria-live="polite"
            >
              {category === "Tất cả"
                ? "Đang xem tất cả mặt hàng."
                : `Đang xem ${category}.`}
            </p>

            {visibleCombos.length > 0 ? (
              <section className="space-y-3">
                <h2 className="text-base font-semibold">Combo</h2>
                <div className="space-y-3">
                  {visibleCombos.map((combo) => (
                      <article
                        key={combo.id}
                        className="glass rounded-[1.4rem] p-3 [content-visibility:auto] [contain-intrinsic-size:auto_180px]"
                      >
                      <div className="flex items-start gap-3">
                        <ProductImage
                          src={combo.imageUrl}
                          alt={combo.name}
                          size={72}
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="min-w-0">
                            <TruncatedName
                              text={combo.name}
                              className="font-medium"
                            />
                          </h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {combo.items
                              .map(
                                (item) =>
                                  `${item.name} × ${item.qty}${item.unit ? ` ${item.unit}` : ""}`,
                              )
                              .join(", ")}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-cta">
                              {formatVnd(combo.price)}
                            </span>
                            {combo.componentTotal > combo.price ? (
                              <span className="text-xs text-muted-foreground line-through">
                                {formatVnd(combo.componentTotal)}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="cta"
                        className="mt-3 w-full"
                        onClick={() => addCombo(combo)}
                      >
                        <ShoppingCart aria-hidden />
                        Thêm combo
                      </Button>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}

            {category === "Combo" && visibleCombos.length === 0 ? (
              <p className="glass rounded-[1.4rem] px-4 py-8 text-center text-sm text-muted-foreground">
                Không tìm thấy combo phù hợp.
              </p>
            ) : null}

            {category !== "Combo" ? (
              <section className="space-y-3">
                <h2 className="text-base font-semibold">Sản phẩm</h2>
                {visibleProducts.length === 0 ? (
                  <p className="glass rounded-[1.4rem] px-4 py-8 text-center text-sm text-muted-foreground">
                    Không tìm thấy sản phẩm phù hợp.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                    {visibleProducts.map((product) => (
                      <article
                        key={product.id}
                        className="glass flex flex-col rounded-[1.4rem] p-2.5 [content-visibility:auto] [contain-intrinsic-size:auto_280px]"
                      >
                        <div className="relative h-38 overflow-hidden rounded-[1.1rem] bg-white/35">
                          <ProductImage
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            className="rounded-[1.1rem] border-0"
                          />
                        </div>
                        <h3 className="mt-2 min-w-0">
                          <TruncatedName
                            text={product.name}
                            className="text-sm font-medium"
                          />
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-cta">
                          {formatVnd(product.price)}
                          {product.unit ? (
                            <span className="font-normal text-muted-foreground">
                              {" "}
                              / {product.unit}
                            </span>
                          ) : null}
                        </p>
                        <div className="mt-auto pt-2">
                          <Button
                            type="button"
                            size="sm"
                            className="w-full"
                            onClick={() => addProduct(product)}
                          >
                            Thêm
                          </Button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ) : null}
          </div>

          <aside className="sticky top-3 hidden max-h-[calc(100dvh-10rem)] md:block">
            <CartPanel
              cart={cart}
              total={total}
              fillHeight
              onQty={updateQty}
              onRemove={(kind, id) =>
                setCart((prev) =>
                  prev.filter(
                    (item) => !(item.kind === kind && item.id === id),
                  ),
                )
              }
              onClear={() => setCart([])}
            />
          </aside>
        </div>

        {cartSlot
          ? createPortal(
              <div className="glass-strong mx-3 mb-2 rounded-[1.4rem] p-3">
                <div className="mx-auto flex max-w-6xl items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-xs text-muted-foreground"
                      role="status"
                      aria-atomic="true"
                    >
                      {count} món trong giỏ
                    </p>
                    <p className="font-semibold text-cta">{formatVnd(total)}</p>
                  </div>
                  <Button
                    type="button"
                    variant="cta"
                    className="shrink-0"
                    onClick={() => setCartOpen(true)}
                  >
                    <ShoppingCart aria-hidden />
                    Xem giỏ
                  </Button>
                </div>
              </div>,
              cartSlot,
            )
          : null}

        {cartOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              data-press="none"
              aria-label="Đóng giỏ hàng"
              onClick={() => setCartOpen(false)}
            />
            <div className="glass-strong absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-[1.8rem] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold">Giỏ hàng</h2>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setCartOpen(false)}
                >
                  Đóng
                </Button>
              </div>
              <CartPanel
                cart={cart}
                total={total}
                onQty={updateQty}
                onRemove={(kind, id) =>
                  setCart((prev) =>
                    prev.filter(
                      (item) => !(item.kind === kind && item.id === id),
                    ),
                  )
                }
                onClear={() => setCart([])}
              />
            </div>
          </div>
        ) : null}
      </div>
    </TooltipProvider>
  );
}

function CartPanel({
  cart,
  total,
  fillHeight = false,
  onQty,
  onRemove,
  onClear,
}: {
  cart: CartLine[];
  total: number;
  fillHeight?: boolean;
  onQty: (kind: CartLine["kind"], id: string, qty: number) => void;
  onRemove: (kind: CartLine["kind"], id: string) => void;
  onClear: () => void;
}) {
  return (
    <div
      className={`glass rounded-[1.4rem] p-3 ${
        fillHeight ? "flex max-h-[inherit] flex-col" : ""
      }`}
    >
      <div className="mb-3 flex shrink-0 items-center justify-between">
        <h2 className="text-base font-semibold">Giỏ hàng</h2>
        {cart.length > 0 ? (
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>
            <Trash2 aria-hidden />
            Xóa giỏ
          </Button>
        ) : null}
      </div>
      {cart.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Chưa có sản phẩm trong giỏ.
        </p>
      ) : (
        <div
          className={`space-y-3 ${
            fillHeight
              ? "min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              : ""
          }`}
        >
          {cart.map((item) => (
            <div
              key={lineKey(item.kind, item.id)}
              className="border-b border-white/50 pb-3 last:border-0"
            >
              <div className="flex items-start gap-2">
                <ProductImage src={item.imageUrl} alt={item.name} size={44} />
                <div className="min-w-0 flex-1">
                  <TruncatedName
                    text={item.name}
                    className="text-sm font-medium"
                  />
                  <p className="text-xs text-muted-foreground">
                    {formatVnd(item.price)}
                    {item.unit ? ` / ${item.unit}` : ""}
                  </p>
                  {item.comboItems?.length ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.comboItems
                        .map(
                          (comboItem) => `${comboItem.name} × ${comboItem.qty}`,
                        )
                        .join(", ")}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <QuantityStepper
                  value={item.qty}
                  onChange={(qty) => onQty(item.kind, item.id, qty)}
                />
                <span className="ml-auto text-sm font-semibold">
                  {formatVnd(item.price * item.qty)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => onRemove(item.kind, item.id)}
                >
                  Xóa
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 flex shrink-0 items-center justify-between border-t border-white/50 pt-3 text-sm font-semibold">
        <span>Tổng tiền</span>
        <span className="text-cta">{formatVnd(total)}</span>
      </div>
      {cart.length > 0 ? (
        <Button asChild variant="cta" className="mt-3 w-full shrink-0">
          <Link href="/dat-hang">Đặt hàng</Link>
        </Button>
      ) : null}
    </div>
  );
}
