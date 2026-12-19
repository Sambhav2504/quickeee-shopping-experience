import type {
  Address,
  CartLine,
  OrderSnapshot,
  PricingBreakdown,
  Product,
} from "../types/shopping";

const ORDER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function generateOrderId(): string {
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += ORDER_CHARS.charAt(Math.floor(Math.random() * ORDER_CHARS.length));
  }
  return `QKE${suffix}`;
}

export function buildOrderSnapshot(params: {
  lines: CartLine[];
  products: Product[];
  pricing: PricingBreakdown;
  paymentLabel: OrderSnapshot["paymentLabel"];
  address: Address;
  placedAt?: string;
}): OrderSnapshot {
  const productMap = new Map(params.products.map((p) => [p.id, p]));
  const snapshotLines = params.lines
    .map((line) => {
      const product = productMap.get(line.productId);
      if (!product) return null;
      return {
        name: product.name,
        brand: product.brand,
        size: line.size,
        qty: line.qty,
        price: product.price,
        image: product.images.primary,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Never include card number, CVV, UPI ID, or full street address/phone.
  return {
    orderId: generateOrderId(),
    placedAt: params.placedAt ?? new Date().toISOString(),
    lines: snapshotLines,
    breakdown: {
      totalMrp: params.pricing.totalMrp,
      productDiscount: params.pricing.productDiscount,
      couponCode: params.pricing.couponCode,
      couponDiscount: params.pricing.couponDiscount,
      deliveryFee: params.pricing.deliveryFee,
      payable: params.pricing.payable,
    },
    paymentLabel: params.paymentLabel,
    address: {
      name: params.address.name,
      city: params.address.city,
      pincode: params.address.pincode,
    },
  };
}
