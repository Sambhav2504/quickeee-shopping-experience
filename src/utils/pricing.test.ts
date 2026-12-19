import { describe, expect, it } from "vitest";
import { COUPONS } from "../data/coupons";
import { PRODUCTS } from "../data/products";
import type { CartLine, Coupon, Product } from "../types/shopping";
import {
  computeCouponDiscount,
  computePricing,
  evaluateCoupon,
  findBestCoupon,
  getDiscountPercent,
  getFreeDeliveryMessage,
  makeCartLineId,
  mergeVariantChange,
  restoreCartLine,
} from "./pricing";

const NOW = new Date("2026-12-19T14:00:00Z");

const customProduct = (id: string, price: number, mrp: number): Product => ({
  id,
  brand: "Test Brand",
  name: `Test ${id}`,
  category: "tees",
  price,
  mrp,
  sizes: ["S", "M", "L"],
  images: { primary: "/test.webp", alt: "test" },
});

const FIXTURE_FLAT_200: Coupon = {
  code: "FIXTURE200",
  title: "₹200 OFF",
  description: "Test fixture coupon (min 0) for delivery-before-coupon check",
  type: "flat",
  value: 200,
  minOrder: 0,
  expiresAt: "2027-12-31",
};

describe("pricing engine", () => {
  it("handles an empty bag cleanly", () => {
    const result = computePricing([], PRODUCTS, null, NOW);
    expect(result.itemCount).toBe(0);
    expect(result.subtotal).toBe(0);
    expect(result.deliveryFee).toBe(0);
    expect(result.payable).toBe(0);
    expect(result.codEligible).toBe(false);
  });

  it("charges ₹49 delivery below ₹999 (subtotal ₹760 → Add ₹240 more)", () => {
    const products = [customProduct("p1", 760, 1000)];
    const lines: CartLine[] = [{ id: "p1__M", productId: "p1", size: "M", qty: 1 }];
    const result = computePricing(lines, products, null, NOW);

    expect(result.subtotal).toBe(760);
    expect(result.productDiscount).toBe(240);
    expect(result.deliveryFee).toBe(49);
    expect(result.isFreeDelivery).toBe(false);
    expect(result.remainingForFreeDelivery).toBe(240);
    expect(result.payable).toBe(809);
    expect(getFreeDeliveryMessage(760)).toBe("Add ₹240 more for free delivery");
  });

  it("charges ₹49 delivery when subtotal is exactly ₹999 (Add ₹1 more)", () => {
    const products = [PRODUCTS.find((p) => p.id === "tee-stone-boxy")!];
    const lines: CartLine[] = [
      { id: "tee-stone-boxy__M", productId: "tee-stone-boxy", size: "M", qty: 1 },
    ];
    const result = computePricing(lines, products, null, NOW);

    expect(result.subtotal).toBe(999);
    expect(result.deliveryFee).toBe(49);
    expect(result.isFreeDelivery).toBe(false);
    expect(result.remainingForFreeDelivery).toBe(1);
    expect(result.payable).toBe(1048);
    expect(getFreeDeliveryMessage(999)).toBe("Add ₹1 more for free delivery");
  });

  it("unlocks free delivery at exactly ₹1,000", () => {
    const products = [customProduct("p1", 1000, 1500)];
    const lines: CartLine[] = [{ id: "p1__M", productId: "p1", size: "M", qty: 1 }];
    const result = computePricing(lines, products, null, NOW);

    expect(result.subtotal).toBe(1000);
    expect(result.deliveryFee).toBe(0);
    expect(result.isFreeDelivery).toBe(true);
    expect(result.remainingForFreeDelivery).toBe(0);
    expect(result.payable).toBe(1000);
    expect(getFreeDeliveryMessage(1000)).toBe(
      "Free delivery unlocked."
    );
  });

  it("rejects coupon when minimum order is not met and reports shortfall", () => {
    const quick100 = COUPONS.find((c) => c.code === "QUICK100")!;
    const evalResult = evaluateCoupon(quick100, 459, NOW);

    expect(evalResult.eligible).toBe(false);
    expect(evalResult.reason).toBe("min_order_not_met");
    expect(evalResult.shortfall).toBe(240);
    expect(evalResult.message).toBe("Add ₹240 more to unlock.");
  });

  it("applies flat coupon correctly (WELCOME200 on ₹1,500)", () => {
    const welcome = COUPONS.find((c) => c.code === "WELCOME200")!;
    const products = [customProduct("p1", 1500, 2000)];
    const lines: CartLine[] = [{ id: "p1__L", productId: "p1", size: "L", qty: 1 }];
    const result = computePricing(lines, products, welcome, NOW);

    expect(result.couponCode).toBe("WELCOME200");
    expect(result.couponDiscount).toBe(200);
    expect(result.deliveryFee).toBe(0);
    expect(result.payable).toBe(1300);
  });

  it("applies percentage coupon with floor rounding and respects maxDiscount cap", () => {
    const first10 = COUPONS.find((c) => c.code === "FIRST10")!; // 10% up to ₹150, min ₹499
    // Floor rounding: 10% of 555 = 55.5 → 55
    expect(computeCouponDiscount(first10, 555)).toBe(55);
    // Below cap: 10% of 1000 = 100
    expect(computeCouponDiscount(first10, 1000)).toBe(100);
    // Hitting cap: 10% of 2000 = 200 → capped at 150
    expect(computeCouponDiscount(first10, 2000)).toBe(150);

    const drop20 = COUPONS.find((c) => c.code === "DROP20")!; // 20% up to ₹500, min ₹2,499
    expect(computeCouponDiscount(drop20, 2499)).toBe(499); // floor(499.8) = 499
    expect(computeCouponDiscount(drop20, 3000)).toBe(500); // capped at 500
  });

  it("marks FESTIVE300 as expired", () => {
    const festive = COUPONS.find((c) => c.code === "FESTIVE300")!;
    const evalResult = evaluateCoupon(festive, 2500, NOW);

    expect(evalResult.eligible).toBe(false);
    expect(evalResult.reason).toBe("expired");
    expect(evalResult.discount).toBe(0);
  });

  it("drops an ineligible coupon automatically when cart subtotal drops", () => {
    const welcome = COUPONS.find((c) => c.code === "WELCOME200")!; // min ₹1,499
    const products = [customProduct("p1", 750, 1000)];

    // Qty 2 → subtotal ₹1,500 (eligible)
    const eligibleResult = computePricing(
      [{ id: "p1__M", productId: "p1", size: "M", qty: 2 }],
      products,
      welcome,
      NOW
    );
    expect(eligibleResult.couponCode).toBe("WELCOME200");
    expect(eligibleResult.couponDiscount).toBe(200);

    // Qty reduced to 1 → subtotal ₹750 (ineligible)
    const reducedResult = computePricing(
      [{ id: "p1__M", productId: "p1", size: "M", qty: 1 }],
      products,
      welcome,
      NOW
    );
    expect(reducedResult.couponCode).toBeUndefined();
    expect(reducedResult.couponDiscount).toBe(0);
    expect(reducedResult.deliveryFee).toBe(49);
    expect(reducedResult.payable).toBe(799);
  });

  it("decides delivery before coupon using fixture flat ₹200 coupon (₹1,100 → payable ₹900)", () => {
    const products = [customProduct("p1", 1100, 1600)];
    const lines: CartLine[] = [{ id: "p1__M", productId: "p1", size: "M", qty: 1 }];
    const result = computePricing(lines, products, FIXTURE_FLAT_200, NOW);

    expect(result.subtotal).toBe(1100);
    expect(result.deliveryFee).toBe(0);
    expect(result.couponDiscount).toBe(200);
    expect(result.payable).toBe(900);
  });

  it("never produces a negative final payable amount", () => {
    const hugeCoupon: Coupon = {
      code: "MEGA999",
      title: "₹999 OFF",
      description: "Test clamp",
      type: "flat",
      value: 999,
      minOrder: 0,
      expiresAt: "2027-12-31",
    };
    const products = [customProduct("p1", 300, 500)];
    const lines: CartLine[] = [{ id: "p1__S", productId: "p1", size: "S", qty: 1 }];
    const result = computePricing(lines, products, hugeCoupon, NOW);

    expect(result.couponDiscount).toBe(300);
    expect(result.deliveryFee).toBe(49);
    expect(result.payable).toBe(49);
  });

  it("merges lines on variant edit and clamps merged quantity to 10", () => {
    const lines: CartLine[] = [
      { id: makeCartLineId("tee-noir-oversized", "M"), productId: "tee-noir-oversized", size: "M", qty: 6 },
      { id: makeCartLineId("tee-noir-oversized", "L"), productId: "tee-noir-oversized", size: "L", qty: 7 },
    ];

    const merged = mergeVariantChange(lines, "tee-noir-oversized__M", "L");
    expect(merged).toHaveLength(1);
    expect(merged[0].id).toBe("tee-noir-oversized__L");
    expect(merged[0].qty).toBe(10);

    const renamed = mergeVariantChange(lines, "tee-noir-oversized__M", "S");
    expect(renamed).toHaveLength(2);
    expect(renamed.find((l) => l.id === "tee-noir-oversized__S")?.qty).toBe(6);
  });

  it("enforces COD eligibility strictly below ₹5,000 on final payable", () => {
    const p4999 = [customProduct("p1", 4999, 6000)];
    expect(
      computePricing([{ id: "p1__M", productId: "p1", size: "M", qty: 1 }], p4999, null, NOW)
        .codEligible
    ).toBe(true);

    const p5000 = [customProduct("p1", 5000, 6000)];
    expect(
      computePricing([{ id: "p1__M", productId: "p1", size: "M", qty: 1 }], p5000, null, NOW)
        .codEligible
    ).toBe(false);

    const runner = PRODUCTS.find((p) => p.id === "snk-cloud-leather")!;
    expect(
      computePricing(
        [{ id: "snk-cloud-leather__UK 8", productId: runner.id, size: "UK 8", qty: 1 }],
        PRODUCTS,
        null,
        NOW
      ).codEligible
    ).toBe(false);
  });

  it("selects the best eligible coupon by highest computed discount", () => {
    const best = findBestCoupon(COUPONS, 1500, NOW);
    // At ₹1,500: FIRST10 = ₹150, QUICK100 = ₹100, FIT15 = ₹225, WELCOME200 = ₹200
    expect(best?.coupon.code).toBe("FIT15");
    expect(best?.discount).toBe(225);
  });

  it("derives discount percentage accurately and keeps seed catalog invariants valid", () => {
    expect(getDiscountPercent(699, 1199)).toBe(42);
    expect(getDiscountPercent(1000, 1000)).toBe(0);
    expect(getDiscountPercent(1200, 1000)).toBe(0);

    for (const product of PRODUCTS) {
      expect(product.mrp).toBeGreaterThan(0);
      expect(product.mrp).toBeGreaterThanOrEqual(product.price);
      expect(product.sizes.length).toBeGreaterThan(0);
    }
  });

  it("restores a removed line and clamps merged quantity to 10 on Undo", () => {
    const removed: CartLine = {
      id: makeCartLineId("tee-noir-oversized", "M"),
      productId: "tee-noir-oversized",
      size: "M",
      qty: 4,
    };
    expect(restoreCartLine([], removed)).toEqual([removed]);

    const existing: CartLine[] = [{ ...removed, qty: 8 }];
    const merged = restoreCartLine(existing, removed);
    expect(merged).toEqual([{ ...removed, qty: 10 }]);
  });

  it("keeps pricing, quantity, coupon eligibility, and delivery unchanged with trySize set", () => {
    const product = PRODUCTS.find((p) => p.id === "tee-stone-boxy")!; // ₹999
    const fit15 = COUPONS.find((c) => c.code === "FIT15")!;
    const baseLine: CartLine = {
      id: makeCartLineId(product.id, "M"),
      productId: product.id,
      size: "M",
      qty: 1,
    };
    const withTrySize: CartLine = {
      ...baseLine,
      trySize: "L",
    };

    const basePricing = computePricing([baseLine], PRODUCTS, fit15, NOW);
    const tryPricing = computePricing([withTrySize], PRODUCTS, fit15, NOW);
    expect(tryPricing).toEqual(basePricing);
  });
});
