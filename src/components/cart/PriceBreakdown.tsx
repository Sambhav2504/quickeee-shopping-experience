import type { PricingBreakdown } from "../../types/shopping";
import { formatINR } from "../../utils/formatting";

type PriceBreakdownProps = {
  pricing: PricingBreakdown;
  heading?: string;
};

export function PriceBreakdown({
  pricing,
  heading = "Price breakdown",
}: PriceBreakdownProps) {
  const totalSavings = pricing.productDiscount + pricing.couponDiscount;

  return (
    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">
        {heading}
      </h2>

      {totalSavings > 0 && (
        <p className="mt-3 bg-[var(--accent-lime)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]">
          You&apos;re saving {formatINR(totalSavings)} on this order.
        </p>
      )}

      <dl className="mt-3 space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">Total MRP</dt>
          <dd className="tabular-nums text-[var(--text-primary)]">
            {formatINR(pricing.totalMrp)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">Product discount</dt>
          <dd className="tabular-nums font-medium text-[#067647]">
            −{formatINR(pricing.productDiscount)}
          </dd>
        </div>

        {pricing.couponCode && pricing.couponDiscount > 0 && (
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--text-secondary)]">
              Coupon ({pricing.couponCode})
            </dt>
            <dd className="tabular-nums font-medium text-[#067647]">
              −{formatINR(pricing.couponDiscount)}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <dt className="text-[var(--text-secondary)]">Delivery fee</dt>
          <dd className="tabular-nums font-medium">
            {pricing.deliveryFee === 0 ? (
              <span className="bg-[var(--accent-lime)] px-1.5 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                FREE
              </span>
            ) : (
              formatINR(pricing.deliveryFee)
            )}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-base font-semibold">
          <dt>Payable amount</dt>
          <dd className="tabular-nums">{formatINR(pricing.payable)}</dd>
        </div>
      </dl>
    </div>
  );
}
