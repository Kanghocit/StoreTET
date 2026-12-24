import { CART_STORAGE_KEY, type CartLine } from "@/lib/shop-types";

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        (item.kind === "product" || item.kind === "combo") &&
        typeof item.id === "string" &&
        typeof item.qty === "number",
    );
  } catch {
    return [];
  }
}

export function writeCart(items: CartLine[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function cartCount(items: CartLine[]) {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

export function cartTotal(items: CartLine[]) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}
