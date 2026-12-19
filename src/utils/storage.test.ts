import { describe, expect, it } from "vitest";
import { PRODUCTS } from "../data/products";
import {
  parseStoredJSON,
  sanitizeCart,
  sanitizeCouponCode,
  sanitizeOrderSnapshot,
  sanitizeWishlist,
  toggleWishlistId,
} from "./storage";

describe("storage sanitizers", () => {
  it("returns null on malformed or empty JSON", () => {
    expect(parseStoredJSON("{not-valid-json")).toBeNull();
    expect(parseStoredJSON("")).toBeNull();
    expect(parseStoredJSON(null)).toBeNull();
    expect(parseStoredJSON('{"ok":true}')).toEqual({ ok: true });
  });

  it("drops unknown productId and invalid size entries while preserving valid ones", () => {
    const raw = [
      { id: "bad-prod__M", productId: "does-not-exist", size: "M", qty: 1 },
      { id: "tee-noir-oversized__XXXL", productId: "tee-noir-oversized", size: "XXXL", qty: 2 },
      { id: "tee-noir-oversized__M", productId: "tee-noir-oversized", size: "M", qty: 2 },
      null,
      "junk",
    ];
    const clean = sanitizeCart(raw, PRODUCTS);
    expect(clean).toEqual([
      { id: "tee-noir-oversized__M", productId: "tee-noir-oversized", size: "M", qty: 2 },
    ]);
  });

  it("clamps quantities to 1..10 and merges duplicate productId+size entries", () => {
    const raw = [
      { productId: "cap-matte-black", size: "One size", qty: 0 },
      { productId: "tee-noir-oversized", size: "L", qty: 8 },
      { productId: "tee-noir-oversized", size: "L", qty: 7 },
    ];
    const clean = sanitizeCart(raw, PRODUCTS);
    expect(clean).toEqual([
      { id: "cap-matte-black__One size", productId: "cap-matte-black", size: "One size", qty: 1 },
      { id: "tee-noir-oversized__L", productId: "tee-noir-oversized", size: "L", qty: 10 },
    ]);
  });

  it("normalizes known coupon codes and drops unknown or non-string values", () => {
    expect(sanitizeCouponCode("  fit15 ")).toBe("FIT15");
    expect(sanitizeCouponCode("NOPE999")).toBeNull();
    expect(sanitizeCouponCode(123)).toBeNull();
    expect(sanitizeCouponCode(null)).toBeNull();
  });

  it("accepts a valid order snapshot and rejects malformed snapshots", () => {
    const valid = {
      orderId: "QKE123ABC",
      placedAt: "2026-12-19T14:00:00.000Z",
      lines: [
        {
          name: "Boxy Heavyweight Tee",
          brand: "Kora Studio",
          size: "M",
          qty: 1,
          price: 699,
          image: "/images/products/tee-boxy-heavy.webp",
        },
      ],
      breakdown: {
        totalMrp: 1199,
        productDiscount: 500,
        couponDiscount: 0,
        deliveryFee: 49,
        payable: 748,
      },
      paymentLabel: "UPI",
      address: { name: "Aarav Mehta", city: "Mumbai", pincode: "400050" },
    };

    expect(sanitizeOrderSnapshot(valid)).toEqual(valid);
    expect(sanitizeOrderSnapshot({ ...valid, lines: [] })).toBeNull();
    expect(sanitizeOrderSnapshot({ ...valid, breakdown: { payable: "bad" } })).toBeNull();
    expect(sanitizeOrderSnapshot("corrupted")).toBeNull();
  });

  it("sanitizes wishlist IDs and toggles items cleanly", () => {
    const clean = sanitizeWishlist(
      ["tee-noir-oversized", "unknown-id", 42, "tee-noir-oversized", "cap-matte-black"],
      PRODUCTS
    );
    expect(clean).toEqual(["tee-noir-oversized", "cap-matte-black"]);
    expect(sanitizeWishlist("not-an-array", PRODUCTS)).toEqual([]);

    expect(toggleWishlistId(clean, "snk-cream-chunky")).toEqual([
      "tee-noir-oversized",
      "cap-matte-black",
      "snk-cream-chunky",
    ]);
    expect(toggleWishlistId(clean, "tee-noir-oversized")).toEqual(["cap-matte-black"]);
  });
});
