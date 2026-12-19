import { create } from "zustand";
import { COUPONS } from "../data/coupons";
import { PRODUCTS } from "../data/products";
import type {
  Address,
  CartLine,
  Coupon,
  OrderSnapshot,
} from "../types/shopping";
import { formatINR } from "../utils/formatting";
import {
  clampQty,
  computePricing,
  evaluateCoupon,
  makeCartLineId,
  mergeVariantChange,
  normalizeCouponCode,
  restoreCartLine,
} from "../utils/pricing";
import {
  parseStoredJSON,
  sanitizeAddresses,
  sanitizeCart,
  sanitizeCouponCode,
  sanitizeOrderSnapshot,
  sanitizeWishlist,
  toggleWishlistId,
} from "../utils/storage";

export const STORAGE_KEYS = {
  cart: "quickeee:v1:cart",
  coupon: "quickeee:v1:coupon",
  address: "quickeee:v1:address",
  lastOrder: "quickeee:v1:lastOrder",
  wishlist: "quickeee:v1:wishlist",
  lastPaymentMethod: "quickeee:v1:lastPaymentMethod",
} as const;

function safeReadJSON<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = parseStoredJSON<T>(raw);
    if (parsed === null) {
      window.localStorage.removeItem(key);
    }
    return parsed;
  } catch {
    return null;
  }
}

function safeWriteJSON(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore quota/storage errors in restricted browsing modes.
  }
}

function findCouponByCode(code: string | null): Coupon | null {
  if (!code) return null;
  const normalized = normalizeCouponCode(code);
  return COUPONS.find((c) => c.code === normalized) ?? null;
}

function revalidateCouponForCart(
  cart: CartLine[],
  currentCode: string | null
): { couponCode: string | null; removalNotice: string | null } {
  const sanitized = sanitizeCouponCode(currentCode);
  if (!sanitized) return { couponCode: null, removalNotice: null };
  const coupon = findCouponByCode(sanitized);
  if (!coupon) return { couponCode: null, removalNotice: null };

  const { subtotal } = computePricing(cart, PRODUCTS, null);
  const evaluation = evaluateCoupon(coupon, subtotal);
  if (evaluation.eligible) {
    return { couponCode: coupon.code, removalNotice: null };
  }

  return {
    couponCode: null,
    removalNotice: `${coupon.code} was removed. ${evaluation.message}`,
  };
}

export type ShoppingStoreState = {
  cart: CartLine[];
  couponCode: string | null;
  addresses: Address[];
  selectedAddressId: string | null;
  lastOrder: OrderSnapshot | null;
  wishlist: string[];
  couponRemovalNotice: string | null;

  addToBag: (productId: string, size: string, qty?: number) => { ok: boolean; merged: boolean };
  updateQty: (lineId: string, qty: number) => void;
  changeVariant: (lineId: string, newSize: string) => void;
  removeLine: (lineId: string) => void;
  restoreLine: (line: CartLine) => void;
  setTrySize: (lineId: string, trySize?: string) => void;

  applyCoupon: (rawCode: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  clearCouponRemovalNotice: () => void;

  saveAddress: (address: Address) => void;
  selectAddress: (addressId: string) => void;

  setLastOrder: (snapshot: OrderSnapshot) => void;
  completeContinueShopping: () => void;

  toggleWishlist: (productId: string) => boolean;
};

function getInitialState() {
  const cart = sanitizeCart(safeReadJSON<unknown>(STORAGE_KEYS.cart));
  const rawCoupon = safeReadJSON<unknown>(STORAGE_KEYS.coupon);
  const initialCoupon = typeof rawCoupon === "string" ? rawCoupon : null;
  const { couponCode, removalNotice } = revalidateCouponForCart(cart, initialCoupon);
  const { addresses, selectedAddressId } = sanitizeAddresses(
    safeReadJSON<unknown>(STORAGE_KEYS.address)
  );
  const lastOrder = sanitizeOrderSnapshot(safeReadJSON<unknown>(STORAGE_KEYS.lastOrder));
  const wishlist = sanitizeWishlist(safeReadJSON<unknown>(STORAGE_KEYS.wishlist));

  return {
    cart,
    couponCode,
    addresses,
    selectedAddressId,
    lastOrder,
    wishlist,
    couponRemovalNotice: removalNotice,
  };
}

const initial = getInitialState();

export const useShoppingStore = create<ShoppingStoreState>((set, get) => ({
  ...initial,

  addToBag: (productId, size, qty = 1) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || !product.sizes.includes(size)) {
      return { ok: false, merged: false };
    }

    const lineId = makeCartLineId(productId, size);
    const current = get().cart;
    const existing = current.find((l) => l.id === lineId);
    const nextCart = existing
      ? current.map((l) =>
          l.id === lineId ? { ...l, qty: clampQty(l.qty + qty) } : l
        )
      : [...current, { id: lineId, productId, size, qty: clampQty(qty) }];

    const { couponCode, removalNotice } = revalidateCouponForCart(
      nextCart,
      get().couponCode
    );
    safeWriteJSON(STORAGE_KEYS.cart, nextCart);
    safeWriteJSON(STORAGE_KEYS.coupon, couponCode);
    set({
      cart: nextCart,
      couponCode,
      couponRemovalNotice: removalNotice ?? get().couponRemovalNotice,
    });
    return { ok: true, merged: Boolean(existing) };
  },

  updateQty: (lineId, qty) => {
    const nextCart = get().cart.map((l) =>
      l.id === lineId ? { ...l, qty: clampQty(qty) } : l
    );
    const { couponCode, removalNotice } = revalidateCouponForCart(
      nextCart,
      get().couponCode
    );
    safeWriteJSON(STORAGE_KEYS.cart, nextCart);
    safeWriteJSON(STORAGE_KEYS.coupon, couponCode);
    set({
      cart: nextCart,
      couponCode,
      couponRemovalNotice: removalNotice,
    });
  },

  changeVariant: (lineId, newSize) => {
    const targetLine = get().cart.find((l) => l.id === lineId);
    if (!targetLine) return;
    const product = PRODUCTS.find((p) => p.id === targetLine.productId);
    if (!product || !product.sizes.includes(newSize)) return;

    const nextCart = mergeVariantChange(get().cart, lineId, newSize);
    const { couponCode, removalNotice } = revalidateCouponForCart(
      nextCart,
      get().couponCode
    );
    safeWriteJSON(STORAGE_KEYS.cart, nextCart);
    safeWriteJSON(STORAGE_KEYS.coupon, couponCode);
    set({
      cart: nextCart,
      couponCode,
      couponRemovalNotice: removalNotice,
    });
  },

  removeLine: (lineId) => {
    const nextCart = get().cart.filter((l) => l.id !== lineId);
    const { couponCode, removalNotice } = revalidateCouponForCart(
      nextCart,
      get().couponCode
    );
    safeWriteJSON(STORAGE_KEYS.cart, nextCart);
    safeWriteJSON(STORAGE_KEYS.coupon, couponCode);
    set({
      cart: nextCart,
      couponCode,
      couponRemovalNotice: removalNotice,
    });
  },

  restoreLine: (line) => {
    const nextCart = restoreCartLine(get().cart, line);
    const { couponCode, removalNotice } = revalidateCouponForCart(
      nextCart,
      get().couponCode
    );
    safeWriteJSON(STORAGE_KEYS.cart, nextCart);
    safeWriteJSON(STORAGE_KEYS.coupon, couponCode);
    set({
      cart: nextCart,
      couponCode,
      couponRemovalNotice: removalNotice,
    });
  },

  setTrySize: (lineId, trySize) => {
    const nextCart = get().cart.map((l) =>
      l.id === lineId ? { ...l, trySize } : l
    );
    safeWriteJSON(STORAGE_KEYS.cart, nextCart);
    set({ cart: nextCart });
  },

  applyCoupon: (rawCode) => {
    const normalized = normalizeCouponCode(rawCode);
    const coupon = findCouponByCode(normalized);
    if (!coupon) {
      return {
        ok: false,
        message: "This code isn't valid. Please check it and try again.",
      };
    }

    const { subtotal } = computePricing(get().cart, PRODUCTS, null);
    const evaluation = evaluateCoupon(coupon, subtotal);
    if (!evaluation.eligible) {
      return {
        ok: false,
        message:
          evaluation.reason === "expired"
            ? "This code has expired."
            : evaluation.message,
      };
    }

    safeWriteJSON(STORAGE_KEYS.coupon, coupon.code);
    set({ couponCode: coupon.code, couponRemovalNotice: null });
    return {
      ok: true,
      message: `Code applied. You saved ${formatINR(evaluation.discount)}.`,
    };
  },

  removeCoupon: () => {
    safeWriteJSON(STORAGE_KEYS.coupon, null);
    set({ couponCode: null, couponRemovalNotice: null });
  },

  clearCouponRemovalNotice: () => set({ couponRemovalNotice: null }),

  saveAddress: (address) => {
    const current = get().addresses;
    const exists = current.some((a) => a.id === address.id);
    const nextAddresses = exists
      ? current.map((a) => (a.id === address.id ? address : a))
      : [...current, address];
    const nextState = {
      addresses: nextAddresses,
      selectedAddressId: address.id,
    };
    safeWriteJSON(STORAGE_KEYS.address, nextState);
    set(nextState);
  },

  selectAddress: (addressId) => {
    if (!get().addresses.some((a) => a.id === addressId)) return;
    const nextState = {
      addresses: get().addresses,
      selectedAddressId: addressId,
    };
    safeWriteJSON(STORAGE_KEYS.address, nextState);
    set({ selectedAddressId: addressId });
  },

  setLastOrder: (snapshot) => {
    safeWriteJSON(STORAGE_KEYS.lastOrder, snapshot);
    set({ lastOrder: snapshot });
  },

  completeContinueShopping: () => {
    safeWriteJSON(STORAGE_KEYS.cart, null);
    safeWriteJSON(STORAGE_KEYS.coupon, null);
    safeWriteJSON(STORAGE_KEYS.lastOrder, null);
    set({
      cart: [],
      couponCode: null,
      lastOrder: null,
      couponRemovalNotice: null,
    });
  },

  toggleWishlist: (productId) => {
    const productExists = PRODUCTS.some((p) => p.id === productId);
    if (!productExists) return false;
    const nextWishlist = toggleWishlistId(get().wishlist, productId);
    safeWriteJSON(STORAGE_KEYS.wishlist, nextWishlist);
    set({ wishlist: nextWishlist });
    return nextWishlist.includes(productId);
  },
}));
