import type {
  CartLine,
  Coupon,
  CouponEvaluation,
  PricingBreakdown,
  Product,
} from "../types/shopping";
import { formatINR } from "./formatting";

export const FREE_DELIVERY_MIN_EXCLUSIVE = 999; // strictly subtotal > 999
export const FREE_DELIVERY_TARGET = 1000; // remaining = 1000 - subtotal
export const DELIVERY_FEE = 49;
export const MAX_QTY_PER_LINE = 10;
export const MIN_QTY_PER_LINE = 1;
export const COD_MAX_EXCLUSIVE = 5000; // strictly payable < 5000

export function makeCartLineId(productId: string, size: string): string {
  return `${productId}__${size}`;
}

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return MIN_QTY_PER_LINE;
  return Math.min(MAX_QTY_PER_LINE, Math.max(MIN_QTY_PER_LINE, Math.trunc(qty)));
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (!Number.isFinite(price) || !Number.isFinite(mrp) || mrp <= 0 || mrp < price) {
    return 0;
  }
  return Math.round(((mrp - price) / mrp) * 100);
}

export function isCouponExpired(coupon: Coupon, now: Date = new Date()): boolean {
  // Compare end-of-day UTC for ISO date string YYYY-MM-DD so expiry date stays valid through that calendar day.
  const expiryEnd = new Date(`${coupon.expiresAt}T23:59:59.999Z`);
  return now.getTime() > expiryEnd.getTime();
}

export function computeCouponDiscount(coupon: Coupon, subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (coupon.type === "flat") {
    return Math.min(coupon.value, subtotal);
  }
  const rawPercentDiscount = Math.floor((subtotal * coupon.value) / 100);
  const capped =
    coupon.maxDiscount !== undefined
      ? Math.min(rawPercentDiscount, coupon.maxDiscount)
      : rawPercentDiscount;
  return Math.min(capped, subtotal);
}

export function evaluateCoupon(
  coupon: Coupon,
  subtotal: number,
  now: Date = new Date()
): CouponEvaluation {
  if (isCouponExpired(coupon, now)) {
    return {
      coupon,
      eligible: false,
      reason: "expired",
      discount: 0,
      shortfall: 0,
      message: "This coupon has expired.",
    };
  }

  if (subtotal <= 0) {
    return {
      coupon,
      eligible: false,
      reason: "empty_cart",
      discount: 0,
      shortfall: coupon.minOrder,
      message: `Add items worth ${formatINR(coupon.minOrder)} to unlock.`,
    };
  }

  if (subtotal < coupon.minOrder) {
    const shortfall = coupon.minOrder - subtotal;
    return {
      coupon,
      eligible: false,
      reason: "min_order_not_met",
      discount: 0,
      shortfall,
      message: `Add ${formatINR(shortfall)} more to unlock.`,
    };
  }

  const discount = computeCouponDiscount(coupon, subtotal);
  return {
    coupon,
    eligible: true,
    reason: "eligible",
    discount,
    shortfall: 0,
    message: `Save ${formatINR(discount)} on this order.`,
  };
}

export function findBestCoupon(
  coupons: Coupon[],
  subtotal: number,
  now: Date = new Date()
): CouponEvaluation | null {
  let best: CouponEvaluation | null = null;
  for (const coupon of coupons) {
    const evaluation = evaluateCoupon(coupon, subtotal, now);
    if (!evaluation.eligible) continue;
    if (!best || evaluation.discount > best.discount) {
      best = evaluation;
    }
  }
  return best;
}

export function normalizeCouponCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function getFreeDeliveryMessage(subtotal: number): string {
  if (subtotal > FREE_DELIVERY_MIN_EXCLUSIVE) {
    return "Free delivery unlocked.";
  }
  const remaining = Math.max(0, FREE_DELIVERY_TARGET - subtotal);
  return `Add ${formatINR(remaining)} more for free delivery`;
}

export function computePricing(
  lines: CartLine[],
  products: Product[],
  appliedCoupon: Coupon | null = null,
  now: Date = new Date()
): PricingBreakdown {
  const productMap = new Map(products.map((p) => [p.id, p]));

  let itemCount = 0;
  let totalMrp = 0;
  let subtotal = 0;

  for (const line of lines) {
    const product = productMap.get(line.productId);
    if (!product) continue;
    const qty = clampQty(line.qty);
    itemCount += qty;
    totalMrp += product.mrp * qty;
    subtotal += product.price * qty;
  }

  const productDiscount = Math.max(0, totalMrp - subtotal);

  // Delivery is decided on merchandise selling subtotal BEFORE coupon discount.
  const isFreeDelivery = subtotal > FREE_DELIVERY_MIN_EXCLUSIVE;
  const deliveryFee =
    subtotal === 0 ? 0 : isFreeDelivery ? 0 : DELIVERY_FEE;
  const remainingForFreeDelivery =
    subtotal === 0
      ? FREE_DELIVERY_TARGET
      : isFreeDelivery
      ? 0
      : Math.max(0, FREE_DELIVERY_TARGET - subtotal);

  let couponCode: string | undefined;
  let couponDiscount = 0;

  if (appliedCoupon && subtotal > 0) {
    const evaluation = evaluateCoupon(appliedCoupon, subtotal, now);
    if (evaluation.eligible) {
      couponCode = appliedCoupon.code;
      couponDiscount = evaluation.discount;
    }
  }

  const payable = Math.max(0, subtotal - couponDiscount + deliveryFee);
  const codEligible = payable > 0 && payable < COD_MAX_EXCLUSIVE;

  return {
    itemCount,
    totalMrp,
    subtotal,
    productDiscount,
    couponCode,
    couponDiscount,
    deliveryFee,
    remainingForFreeDelivery,
    isFreeDelivery,
    payable,
    codEligible,
  };
}

/**
 * Pure helper for merging a variant change inside a cart line array.
 * If the target `productId__newSize` line already exists, merges quantities
 * and clamps to MAX_QTY_PER_LINE (10).
 */
export function mergeVariantChange(
  lines: CartLine[],
  lineId: string,
  newSize: string
): CartLine[] {
  const sourceIndex = lines.findIndex((l) => l.id === lineId);
  if (sourceIndex === -1) return lines;

  const source = lines[sourceIndex];
  if (source.size === newSize) return lines;

  const targetId = makeCartLineId(source.productId, newSize);
  const targetIndex = lines.findIndex((l) => l.id === targetId);

  if (targetIndex === -1) {
    return lines.map((line, idx) =>
      idx === sourceIndex ? { ...line, id: targetId, size: newSize } : line
    );
  }

  const mergedQty = clampQty(lines[targetIndex].qty + source.qty);
  return lines
    .filter((_, idx) => idx !== sourceIndex)
    .map((line) =>
      line.id === targetId
        ? { ...line, qty: mergedQty, trySize: line.trySize ?? source.trySize }
        : line
    );
}

/**
 * Pure helper to restore a previously removed cart line (used for Undo toast).
 * If a matching `productId__size` line was re-added meanwhile, merges quantities clamped to 10.
 */
export function restoreCartLine(lines: CartLine[], removed: CartLine): CartLine[] {
  const existing = lines.find((l) => l.id === removed.id);
  if (existing) {
    return lines.map((l) =>
      l.id === removed.id ? { ...l, qty: clampQty(l.qty + removed.qty) } : l
    );
  }
  return [...lines, { ...removed, qty: clampQty(removed.qty) }];
}
