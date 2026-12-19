export type ProductCategory =
  | "tees"
  | "sneakers"
  | "caps"
  | "bottoms"
  | "outerwear";

export type ProductBadge = "trending" | "bestseller" | "new";
export type ProductVibe = "street" | "minimal" | "party" | "everyday";

export type Product = {
  id: string;
  brand: string;
  name: string;
  category: ProductCategory;
  price: number; // integer rupees
  mrp: number; // integer rupees. Discount is derived, never stored.
  sizes: string[]; // ["One size"] for caps
  stock?: Record<string, number>; // optional low-stock info
  images: {
    primary: string;
    lifestyle?: string;
    alt: string;
  };
  badges?: ProductBadge[];
  vibes?: ProductVibe[];
  tryAndBuy?: boolean;
};

export type CartLine = {
  id: string; // `${productId}__${size}`
  productId: string;
  size: string;
  qty: number;
  trySize?: string; // informational P1 preference, zero pricing impact
};

export type Coupon = {
  code: string;
  title: string;
  description: string;
  type: "flat" | "percent";
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiresAt: string; // ISO date YYYY-MM-DD
};

export type Address = {
  id: string;
  label: string;
  name: string;
  phone: string;
  pincode: string;
  addressLine: string;
  city: string;
  state: string;
};

export type CardNetwork = "Visa" | "Mastercard" | "RuPay";

export type PaymentMethodType = "upi" | "card" | "netbanking" | "cod";

export type OrderSnapshotLine = {
  name: string;
  brand: string;
  size: string;
  qty: number;
  price: number;
  image: string;
};

export type OrderSnapshotBreakdown = {
  totalMrp: number;
  productDiscount: number;
  couponCode?: string;
  couponDiscount: number;
  deliveryFee: number;
  payable: number;
};

export type OrderSnapshot = {
  orderId: string;
  placedAt: string; // ISO timestamp
  lines: OrderSnapshotLine[];
  breakdown: OrderSnapshotBreakdown;
  paymentLabel:
    | "UPI"
    | "Card (Visa)"
    | "Card (Mastercard)"
    | "Card (RuPay)"
    | "Netbanking"
    | "Cash on Delivery";
  address: {
    name: string;
    city: string;
    pincode: string;
  };
};

export type CouponEvaluationReason =
  | "eligible"
  | "expired"
  | "min_order_not_met"
  | "empty_cart"
  | "not_found";

export type CouponEvaluation = {
  coupon: Coupon;
  eligible: boolean;
  reason: CouponEvaluationReason;
  discount: number;
  shortfall: number;
  message: string;
};

export type PricingBreakdown = {
  itemCount: number;
  totalMrp: number;
  subtotal: number;
  productDiscount: number;
  couponCode?: string;
  couponDiscount: number;
  deliveryFee: number;
  remainingForFreeDelivery: number;
  isFreeDelivery: boolean;
  payable: number;
  codEligible: boolean;
};

export type SortOption = "featured" | "price-asc" | "price-desc" | "discount-desc";
