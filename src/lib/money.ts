export function formatVnd(price: number) {
  try {
    return new Intl.NumberFormat("vi-VN").format(price) + " ₫";
  } catch {
    return `${price} ₫`;
  }
}

export function lineTotal(unitPrice: number, qty: number) {
  return unitPrice * qty;
}
