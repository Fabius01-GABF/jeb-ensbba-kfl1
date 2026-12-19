export interface CartItem {
  sku: "PACK-JEB" | "PASS-JEB" | "TSHIRT-JEB";
  name: string;
  unitPriceFcfa: number;
  size: string;
  qty: number;
  variantId?: string;
  tbc?: boolean;
}

export const CART_STORAGE_KEY = "jeb2027_cart_v1";
export const MAX_QTY_PER_ORDER = 10;

export function totalCartUnits(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

export function computeCartTotalFcfa(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + Math.round(item.unitPriceFcfa) * item.qty, 0);
}

export function addCartItem(items: CartItem[], incoming: CartItem): CartItem[] {
  const currentUnits = totalCartUnits(items);
  const allowedToAdd = Math.max(0, Math.min(incoming.qty, MAX_QTY_PER_ORDER - currentUnits));
  if (allowedToAdd <= 0) return items;

  const existingIndex = items.findIndex(
    (item) => item.sku === incoming.sku && item.size === incoming.size,
  );
  if (existingIndex === -1) {
    return [...items, { ...incoming, qty: allowedToAdd }];
  }

  return items.map((item, idx) =>
    idx === existingIndex ? { ...item, qty: item.qty + allowedToAdd } : item,
  );
}

export function updateCartItemQty(
  items: CartItem[],
  sku: string,
  size: string,
  nextQty: number,
): CartItem[] {
  if (nextQty <= 0) {
    return items.filter((item) => !(item.sku === sku && item.size === size));
  }

  const otherUnits = totalCartUnits(
    items.filter((item) => !(item.sku === sku && item.size === size)),
  );
  const clampedQty = Math.min(nextQty, Math.max(1, MAX_QTY_PER_ORDER - otherUnits));

  return items.map((item) =>
    item.sku === sku && item.size === size ? { ...item, qty: clampedQty } : item,
  );
}

export function removeCartItem(items: CartItem[], sku: string, size: string): CartItem[] {
  return items.filter((item) => !(item.sku === sku && item.size === size));
}

export function loadCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.sku === "string" &&
        typeof item.name === "string" &&
        typeof item.unitPriceFcfa === "number" &&
        typeof item.size === "string" &&
        typeof item.qty === "number" &&
        item.qty > 0,
    );
  } catch {
    return [];
  }
}

export function saveCartToStorage(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignorer si storage bloqué
  }
}
