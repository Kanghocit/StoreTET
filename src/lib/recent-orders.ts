export const RECENT_ORDERS_STORAGE_KEY = "KStore-recent-orders";
export const RECENT_ORDER_TTL_MS = 60 * 60 * 1000;

export type RecentOrder = {
  code: string;
  phone: string;
  checkoutKey: string | null;
  total: number | null;
  fulfillmentType: "PICKUP" | "DELIVERY" | null;
  savedAt: number;
};

function isRecentOrder(value: unknown): value is RecentOrder {
  if (!value || typeof value !== "object") return false;
  const order = value as RecentOrder;
  return (
    typeof order.code === "string" &&
    typeof order.phone === "string" &&
    (order.checkoutKey == null || typeof order.checkoutKey === "string") &&
    (order.total == null || typeof order.total === "number") &&
    (order.fulfillmentType == null ||
      order.fulfillmentType === "PICKUP" ||
      order.fulfillmentType === "DELIVERY") &&
    typeof order.savedAt === "number"
  );
}

function writeRecentOrders(orders: RecentOrder[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(RECENT_ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

export function readRecentOrders(now = Date.now()): RecentOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      writeRecentOrders([]);
      return [];
    }
    const fresh = parsed
      .filter(isRecentOrder)
      .filter((order) => now - order.savedAt < RECENT_ORDER_TTL_MS)
      .sort((a, b) => b.savedAt - a.savedAt);
    if (fresh.length !== parsed.length) writeRecentOrders(fresh);
    return fresh;
  } catch {
    writeRecentOrders([]);
    return [];
  }
}

export function saveRecentOrder(
  order: Omit<RecentOrder, "savedAt"> & { savedAt?: number },
) {
  if (typeof window === "undefined") return;
  const next: RecentOrder = {
    ...order,
    savedAt: order.savedAt ?? Date.now(),
  };
  const current = readRecentOrders().filter((item) => item.code !== next.code);
  writeRecentOrders([next, ...current]);
}

export function recentOrderHref(order: RecentOrder) {
  const params = new URLSearchParams();
  if (order.phone) params.set("phone", order.phone);
  else if (order.checkoutKey) params.set("k", order.checkoutKey);
  const query = params.toString();
  return `/don-hang/${encodeURIComponent(order.code)}${query ? `?${query}` : ""}`;
}

export function remainingRecentOrderMs(order: RecentOrder, now = Date.now()) {
  return Math.max(0, order.savedAt + RECENT_ORDER_TTL_MS - now);
}
