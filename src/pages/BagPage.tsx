import { Link } from "react-router-dom";
import { AlertCircle, ChevronRight, ShoppingBag, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "../components/layout/AppShell";
import { BagLineItem } from "../components/cart/BagLineItem";
import { DeliveryProgress } from "../components/cart/DeliveryProgress";
import { PriceBreakdown } from "../components/cart/PriceBreakdown";
import { CompleteTheFit } from "../components/cart/CompleteTheFit";
import { COUPONS } from "../data/coupons";
import { PRODUCTS } from "../data/products";
import { useShoppingStore } from "../store/shoppingStore";
import { computePricing } from "../utils/pricing";
import { formatINR } from "../utils/formatting";

export function BagPage() {
  const cart = useShoppingStore((s) => s.cart);
  const couponCode = useShoppingStore((s) => s.couponCode);
  const couponRemovalNotice = useShoppingStore((s) => s.couponRemovalNotice);
  const updateQty = useShoppingStore((s) => s.updateQty);
  const changeVariant = useShoppingStore((s) => s.changeVariant);
  const removeLine = useShoppingStore((s) => s.removeLine);
  const restoreLine = useShoppingStore((s) => s.restoreLine);
  const addToBag = useShoppingStore((s) => s.addToBag);
  const setTrySize = useShoppingStore((s) => s.setTrySize);
  const wishlist = useShoppingStore((s) => s.wishlist);
  const toggleWishlist = useShoppingStore((s) => s.toggleWishlist);
  const removeCoupon = useShoppingStore((s) => s.removeCoupon);
  const clearCouponRemovalNotice = useShoppingStore(
    (s) => s.clearCouponRemovalNotice
  );

  const appliedCoupon = couponCode
    ? COUPONS.find((c) => c.code === couponCode) ?? null
    : null;
  const pricing = computePricing(cart, PRODUCTS, appliedCoupon);
  const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
  const cartProductIds = new Set(cart.map((l) => l.productId));

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="font-display text-5xl leading-none tracking-tight sm:text-6xl lg:text-7xl">
            Your Bag{" "}
            {pricing.itemCount > 0 && (
              <span className="font-sans text-lg font-normal text-[var(--text-secondary)]">
                ({pricing.itemCount} item{pricing.itemCount === 1 ? "" : "s"})
              </span>
            )}
          </h1>
        </div>

        {couponRemovalNotice && (
          <div
            role="status"
            className="mt-4 flex items-start justify-between gap-3 border border-[#FECDCA] bg-[var(--danger-bg)] p-3 text-sm text-[var(--danger)]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{couponRemovalNotice}</span>
            </div>
            <button
              type="button"
              onClick={clearCouponRemovalNotice}
              aria-label="Dismiss coupon notice"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="mt-10 border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-16 text-center">
            <ShoppingBag
              className="mx-auto h-10 w-10 text-[var(--text-secondary)] opacity-60"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-display text-3xl text-[var(--text-primary)]">
              Your bag is empty
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Your bag is empty. Let's find something you'll love.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex min-h-12 items-center justify-center bg-[var(--text-primary)] px-7 text-sm font-semibold text-white transition-colors hover:bg-black"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
            <div className="space-y-4">
              <DeliveryProgress subtotal={pricing.subtotal} />

              <div className="space-y-3">
                {cart.map((line) => {
                  const product = productMap.get(line.productId);
                  if (!product) return null;
                  return (
                    <BagLineItem
                      key={line.id}
                      line={line}
                      product={product}
                      onUpdateQty={updateQty}
                      onChangeVariant={changeVariant}
                      onSetTrySize={setTrySize}
                      onRemove={(id) => {
                        const removed = cart.find((l) => l.id === id);
                        removeLine(id);
                        if (removed) {
                          toast("Removed from bag.", {
                            duration: 5000,
                            action: {
                              label: "Undo",
                              onClick: () => {
                                restoreLine(removed);
                                toast.success("Item restored to bag.");
                              },
                            },
                          });
                        }
                      }}
                      onMoveToWishlist={(lineId, productId) => {
                        const removed = cart.find((l) => l.id === lineId);
                        if (!wishlist.includes(productId)) {
                          toggleWishlist(productId);
                        }
                        removeLine(lineId);
                        if (removed) {
                          toast.success("Moved to wishlist.", {
                            duration: 5000,
                            action: {
                              label: "Undo",
                              onClick: () => restoreLine(removed),
                            },
                          });
                        }
                      }}
                    />
                  );
                })}
              </div>

              {pricing.subtotal > 0 && !pricing.isFreeDelivery && (
                <CompleteTheFit
                  products={PRODUCTS}
                  cartProductIds={cartProductIds}
                  remaining={pricing.remainingForFreeDelivery}
                  onQuickAdd={(product) => {
                    const size = product.sizes[0];
                    const res = addToBag(product.id, size, 1);
                    if (res.ok) {
                      toast.success("Added to bag.", {
                        description: `${product.name} (${size})`,
                      });
                    }
                  }}
                />
              )}
            </div>

            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Tag className="h-4 w-4" aria-hidden="true" />
                    {pricing.couponCode ? (
                      <span>
                        <strong>{pricing.couponCode}</strong> applied (−
                        {formatINR(pricing.couponDiscount)})
                      </span>
                    ) : (
                      <span>Apply a coupon</span>
                    )}
                  </div>
                  {pricing.couponCode ? (
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        toast("Coupon removed");
                      }}
                      className="min-h-11 px-2 text-xs font-semibold text-[var(--danger)] underline underline-offset-2"
                    >
                      Remove
                    </button>
                  ) : (
                    <Link
                      to="/coupons"
                      className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[var(--text-primary)] underline underline-offset-2"
                    >
                      View all
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
                {pricing.couponCode && (
                  <Link
                    to="/coupons"
                    className="mt-1 inline-block text-xs text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
                  >
                    Change coupon
                  </Link>
                )}
              </div>

              <PriceBreakdown pricing={pricing} />

              <Link
                to="/checkout"
                className="flex min-h-12 w-full items-center justify-center bg-[var(--text-primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-black"
              >
                Proceed to checkout — {formatINR(pricing.payable)}
              </Link>
            </aside>
          </div>
        )}
      </div>
    </AppShell>
  );
}
