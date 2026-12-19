import { DEFAULT_ADDRESSES } from "../data/addresses";
import { COUPONS } from "../data/coupons";
import { PRODUCTS } from "../data/products";
import type {
  Address,
  CartLine,
  Coupon,
  OrderSnapshot,
  Product,
} from "../types/shopping";
import { clampQty, makeCartLineId, normalizeCouponCode } from "./pricing";

export function parseStoredJSON<T>(raw: string | null | undefined): T | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function sanitizeCart(
  raw: unknown,
  products: Product[] = PRODUCTS
): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const productMap = new Map(products.map((p) => [p.id, p]));
  const merged = new Map<string, CartLine>();

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const candidate = item as Record<string, unknown>;
    const productId =
      typeof candidate.productId === "string" ? candidate.productId : null;
    const size = typeof candidate.size === "string" ? candidate.size : null;
    const qty = typeof candidate.qty === "number" ? candidate.qty : NaN;
    if (!productId || !size || !Number.isFinite(qty)) continue;

    const product = productMap.get(productId);
    if (!product || !product.sizes.includes(size)) continue;

    const id = makeCartLineId(productId, size);
    const existing = merged.get(id);
    const trySize =
      typeof candidate.trySize === "string" &&
      product.sizes.includes(candidate.trySize)
        ? candidate.trySize
        : undefined;

    if (existing) {
      existing.qty = clampQty(existing.qty + qty);
    } else {
      merged.set(id, {
        id,
        productId,
        size,
        qty: clampQty(qty),
        ...(trySize ? { trySize } : {}),
      });
    }
  }

  return Array.from(merged.values());
}

export function sanitizeCouponCode(
  raw: unknown,
  coupons: Coupon[] = COUPONS
): string | null {
  if (typeof raw !== "string") return null;
  const normalized = normalizeCouponCode(raw);
  if (!normalized) return null;
  return coupons.some((c) => c.code === normalized) ? normalized : null;
}

export function sanitizeAddresses(
  raw: unknown,
  fallback: Address[] = DEFAULT_ADDRESSES
): {
  addresses: Address[];
  selectedAddressId: string | null;
} {
  if (!raw || typeof raw !== "object") {
    return {
      addresses: fallback,
      selectedAddressId: fallback[0]?.id ?? null,
    };
  }
  const obj = raw as Record<string, unknown>;
  const rawList = Array.isArray(obj.addresses) ? obj.addresses : [];
  const addresses: Address[] = rawList.filter((item): item is Address => {
    if (!item || typeof item !== "object") return false;
    const a = item as Record<string, unknown>;
    return (
      typeof a.id === "string" &&
      typeof a.name === "string" &&
      typeof a.phone === "string" &&
      typeof a.pincode === "string" &&
      typeof a.addressLine === "string" &&
      typeof a.city === "string" &&
      typeof a.state === "string"
    );
  });

  if (addresses.length === 0) {
    return {
      addresses: fallback,
      selectedAddressId: fallback[0]?.id ?? null,
    };
  }

  const selectedId =
    typeof obj.selectedAddressId === "string" &&
    addresses.some((a) => a.id === obj.selectedAddressId)
      ? obj.selectedAddressId
      : addresses[0].id;

  return { addresses, selectedAddressId: selectedId };
}

export function sanitizeOrderSnapshot(raw: unknown): OrderSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (
    typeof o.orderId !== "string" ||
    !o.orderId.trim() ||
    typeof o.placedAt !== "string" ||
    !o.placedAt.trim() ||
    !Array.isArray(o.lines) ||
    o.lines.length === 0 ||
    !o.breakdown ||
    typeof o.breakdown !== "object" ||
    typeof o.paymentLabel !== "string" ||
    !o.address ||
    typeof o.address !== "object"
  ) {
    return null;
  }

  const breakdown = o.breakdown as Record<string, unknown>;
  if (
    typeof breakdown.payable !== "number" ||
    !Number.isFinite(breakdown.payable) ||
    typeof breakdown.totalMrp !== "number" ||
    !Number.isFinite(breakdown.totalMrp)
  ) {
    return null;
  }

  return o as unknown as OrderSnapshot;
}

export function sanitizeWishlist(
  raw: unknown,
  products: Product[] = PRODUCTS
): string[] {
  if (!Array.isArray(raw)) return [];
  const validIds = new Set(products.map((p) => p.id));
  const unique = new Set<string>();
  for (const item of raw) {
    if (typeof item === "string" && validIds.has(item)) {
      unique.add(item);
    }
  }
  return Array.from(unique);
}

export function toggleWishlistId(wishlist: string[], productId: string): string[] {
  if (wishlist.includes(productId)) {
    return wishlist.filter((id) => id !== productId);
  }
  return [...wishlist, productId];
}
