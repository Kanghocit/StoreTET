export type ShopProduct = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  unit: string;
  categoryName?: string;
};

export type ShopComboItem = {
  productId: string;
  name: string;
  qty: number;
  unit: string;
};

export type ShopCombo = {
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  items: ShopComboItem[];
  componentTotal: number;
};

export type CartLine = {
  kind: "product" | "combo";
  id: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  unit?: string;
  qty: number;
  comboItems?: ShopComboItem[];
};

export const CART_STORAGE_KEY = "khangstore-cart";
