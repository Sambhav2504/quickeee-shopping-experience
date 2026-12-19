import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, ChevronDown, Copy, Sparkles, Tag } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "../components/layout/AppShell";
import { COUPONS } from "../data/coupons";
import { PRODUCTS } from "../data/products";
import { useShoppingStore } from "../store/shoppingStore";
import { formatINR } from "../utils/formatting";
import {
  computePricing,
  evaluateCoupon,
  findBestCoupon,
} from "../utils/pricing";

export function CouponsPage() {
  const navigate = useNavigate();
  const cart = useShoppingStore((s) => s.cart);
  const activeCouponCode = useShoppingStore((s) => s.couponCode);
  const applyCoupon = useShoppingStore((s) => s.applyCoupon);
  const removeCoupon = useShoppingStore((s) => s.removeCoupon);

  const [manualCode, setManualCode] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [expandedTerms, setExpandedTerms] = useState<Record<string, boolean>>({});

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Copied ${code}.`);
      window.setTimeout(() => {
        setCopiedCode((curr) => (curr === code ? null : curr));
      }, 1800);
    } catch {
      toast(`Code: ${code}`);
    }
  };

  const toggleTerms = (code: string) => {
    setExpandedTerms((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const { subtotal } = computePricing(cart, PRODUCTS, null);
  const evaluations = COUPONS.map((c) => evaluateCoupon(c, subtotal));
  const available = evaluations.filter((e) => e.eligible);
  const unavailable = evaluations.filter((e) => !e.eligible);
  const best = findBestCoupon(COUPONS, subtotal);

  const handleApply = (code: string) => {
    const result = applyCoupon(code);
    if (result.ok) {
      toast.success(result.message);
      navigate("/bag");
    } else {
      setManualError(result.message);
    }
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    setManualError(null);
    if (!manualCode.trim()) {
      setManualError("Enter a coupon code to apply.");
      return;
    }
    handleApply(manualCode);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <Link
          to="/bag"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to bag
        </Link>

        <div className="mt-2 border-b border-[var(--border-subtle)] pb-4">
          <h1 className="font-display text-5xl leading-none tracking-tight sm:text-6xl lg:text-7xl">
            Coupons
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {subtotal > 0
              ? `Eligible offers for your current bag (${formatINR(subtotal)} subtotal).`
              : "Add items to your bag to unlock these offers."}
          </p>
        </div>

        <form onSubmit={handleManualSubmit} className="mt-6" noValidate>
          <label
            htmlFor="manual-coupon"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Enter coupon code
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="manual-coupon"
              name="couponCode"
              type="text"
              autoComplete="off"
              value={manualCode}
              onChange={(e) => {
                setManualCode(e.target.value);
                if (manualError) setManualError(null);
              }}
              placeholder="e.g. FIT15"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={manualError ? "true" : "false"}
              aria-describedby={manualError ? "manual-coupon-error" : undefined}
              className="min-h-12 flex-1 border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm uppercase tracking-wider text-[var(--text-primary)] placeholder:normal-case placeholder:tracking-normal focus:border-[var(--text-primary)]"
            />
            <button
              type="submit"
              className="min-h-12 bg-[var(--text-primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-black"
            >
              Apply
            </button>
          </div>
          {manualError && (
            <p
              id="manual-coupon-error"
              role="alert"
              className="mt-2 text-xs font-medium text-[var(--danger)]"
            >
              {manualError}
            </p>
          )}
        </form>

        <section className="mt-8" aria-labelledby="available-coupons-heading">
          <h2
            id="available-coupons-heading"
            className="text-sm font-semibold text-[var(--text-primary)]"
          >
            Available ({available.length})
          </h2>

          {available.length === 0 ? (
            <p className="mt-3 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-secondary)]">
              No coupons unlocked yet. Check minimum order amounts below.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {available.map((item) => {
                const isBest = best?.coupon.code === item.coupon.code;
                const isApplied = activeCouponCode === item.coupon.code;
                return (
                  <article
                    key={item.coupon.code}
                    className={`border bg-[var(--bg-surface)] p-4 ${
                      isApplied
                        ? "border-[var(--text-primary)]"
                        : "border-[var(--border-subtle)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 border border-dashed border-[var(--text-primary)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold tracking-wider">
                            <Tag className="h-3 w-3" aria-hidden="true" />
                            {item.coupon.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(item.coupon.code)}
                            aria-label={`Copy coupon code ${item.coupon.code}`}
                            className="inline-flex min-h-8 items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                          >
                            {copiedCode === item.coupon.code ? (
                              <>
                                <Check className="h-3 w-3 text-[#067647]" aria-hidden="true" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                Copy
                              </>
                            )}
                          </button>
                          {isBest && (
                            <span className="inline-flex items-center gap-1 bg-[var(--accent-lime)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              Best offer
                            </span>
                          )}
                          {isApplied && (
                            <span className="inline-flex items-center gap-1 bg-[#ECFDF3] px-2 py-0.5 text-xs font-semibold text-[#067647]">
                              <Check className="h-3 w-3" aria-hidden="true" />
                              Applied
                            </span>
                          )}
                        </div>
                        <p className="pt-1 text-base font-semibold">
                          {item.coupon.title} — save {formatINR(item.discount)}
                        </p>
                        <p className="text-sm text-[var(--text-secondary)]">
                          {item.coupon.description}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Min order {formatINR(item.coupon.minOrder)} • Valid till{" "}
                          {item.coupon.expiresAt}
                        </p>
                        <button
                          type="button"
                          aria-expanded={Boolean(expandedTerms[item.coupon.code])}
                          onClick={() => toggleTerms(item.coupon.code)}
                          className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
                        >
                          Terms &amp; conditions
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform ${
                              expandedTerms[item.coupon.code] ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {expandedTerms[item.coupon.code] && (
                          <ul className="mt-1 list-disc space-y-1 bg-[var(--bg-canvas)] py-2 pl-6 pr-3 text-xs text-[var(--text-secondary)]">
                            <li>
                              Minimum merchandise subtotal:{" "}
                              {formatINR(item.coupon.minOrder)} (after product
                              discounts, before delivery fee).
                            </li>
                            <li>
                              {item.coupon.type === "flat"
                                ? `Flat ${formatINR(item.coupon.value)} off.`
                                : `${item.coupon.value}% off, floored to the nearest rupee${
                                    item.coupon.maxDiscount
                                      ? ` and capped at ${formatINR(item.coupon.maxDiscount)}`
                                      : ""
                                  }.`}
                            </li>
                            <li>
                              Only one coupon can be applied per order. Valid
                              through {item.coupon.expiresAt}.
                            </li>
                          </ul>
                        )}
                      </div>

                      {isApplied ? (
                        <button
                          type="button"
                          onClick={() => {
                            removeCoupon();
                            toast("Coupon removed");
                          }}
                          className="min-h-11 border border-[var(--border-subtle)] px-4 text-xs font-semibold text-[var(--danger)] hover:border-[var(--danger)]"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApply(item.coupon.code)}
                          className="min-h-11 bg-[var(--text-primary)] px-5 text-xs font-semibold text-white transition-colors hover:bg-black"
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-8" aria-labelledby="unavailable-coupons-heading">
          <h2
            id="unavailable-coupons-heading"
            className="text-sm font-semibold text-[var(--text-secondary)]"
          >
            Unavailable ({unavailable.length})
          </h2>

          <div className="mt-3 space-y-3">
            {unavailable.map((item) => (
              <article
                key={item.coupon.code}
                className="border border-[var(--border-subtle)] bg-[#F2F0EA] p-4 opacity-85"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-dashed border-[var(--text-secondary)] px-2.5 py-1 text-xs font-semibold tracking-wider text-[var(--text-secondary)]">
                        {item.coupon.code}
                      </span>
                      <span className="text-xs font-semibold text-[#9A3412]">
                        {item.reason === "expired"
                          ? "Expired"
                          : item.message}
                      </span>
                    </div>
                    <p className="pt-1 text-sm font-semibold text-[var(--text-primary)]">
                      {item.coupon.title}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {item.coupon.description} • Min order{" "}
                      {formatINR(item.coupon.minOrder)} •{" "}
                      {item.reason === "expired"
                        ? `Expired on ${item.coupon.expiresAt}`
                        : `Valid till ${item.coupon.expiresAt}`}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
