import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  Building2,
  CreditCard,
  Info,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Smartphone,
} from "lucide-react";
import { AppShell } from "../components/layout/AppShell";
import { PriceBreakdown } from "../components/cart/PriceBreakdown";
import { AddressModal } from "../components/checkout/AddressModal";
import { BANKS } from "../data/banks";
import { COUPONS } from "../data/coupons";
import { PRODUCTS } from "../data/products";
import { STORAGE_KEYS, useShoppingStore } from "../store/shoppingStore";
import type { Address, OrderSnapshot, PaymentMethodType } from "../types/shopping";
import {
  formatCardNumber,
  formatExpiry,
  formatINR,
} from "../utils/formatting";
import { buildOrderSnapshot } from "../utils/order";
import { computePricing } from "../utils/pricing";
import {
  detectCardNetwork,
  validateCard,
  validateNetbanking,
  validateUpiId,
} from "../utils/validation";

const UPI_APPS = ["Google Pay", "PhonePe", "Paytm"] as const;
const DELIVERY_SLOTS = [
  { id: "express-60", label: "Express (60 min)", detail: "Mock quick drop" },
  { id: "evening", label: "Today, 7–9 PM", detail: "Mock slot" },
  { id: "tomorrow-am", label: "Tomorrow, 10 AM–12 PM", detail: "Mock slot" },
] as const;

function readLastPaymentMethod(): PaymentMethodType {
  if (typeof window === "undefined") return "upi";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.lastPaymentMethod);
    if (raw === "upi" || raw === "card" || raw === "netbanking" || raw === "cod") {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return "upi";
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useShoppingStore((s) => s.cart);
  const couponCode = useShoppingStore((s) => s.couponCode);
  const addresses = useShoppingStore((s) => s.addresses);
  const selectedAddressId = useShoppingStore((s) => s.selectedAddressId);
  const saveAddress = useShoppingStore((s) => s.saveAddress);
  const selectAddress = useShoppingStore((s) => s.selectAddress);
  const setLastOrder = useShoppingStore((s) => s.setLastOrder);

  const appliedCoupon = couponCode
    ? COUPONS.find((c) => c.code === couponCode) ?? null
    : null;
  const pricing = computePricing(cart, PRODUCTS, appliedCoupon);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const [method, setMethod] = useState<PaymentMethodType | null>(() => {
    const saved = readLastPaymentMethod();
    if (saved === "cod" && !pricing.codEligible) return "upi";
    return saved;
  });
  const [deliverySlot, setDeliverySlot] = useState<string>(DELIVERY_SLOTS[0].id);
  const [upiApp, setUpiApp] = useState<string>("Google Pay");
  const [upiId, setUpiId] = useState("");
  const [upiTouched, setUpiTouched] = useState(false);

  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardTouched, setCardTouched] = useState<Record<string, boolean>>({});

  const [bankQuery, setBankQuery] = useState("");
  const [selectedBankId, setSelectedBankId] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const processingRef = useRef(false);

  // Reset COD if cart edits push payable >= ₹5,000
  useEffect(() => {
    if (method === "cod" && !pricing.codEligible) {
      setMethod(null);
    }
  }, [method, pricing.codEligible]);

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ?? addresses[0] ?? null;

  const upiResult = useMemo(() => validateUpiId(upiId), [upiId]);
  const cardResult = useMemo(
    () =>
      validateCard({
        holderName: cardName,
        number: cardNumber,
        expiry: cardExpiry,
        cvv: cardCvv,
      }),
    [cardName, cardNumber, cardExpiry, cardCvv]
  );
  const detectedNetwork = detectCardNetwork(cardNumber);
  const bankResult = useMemo(
    () => validateNetbanking(selectedBankId),
    [selectedBankId]
  );

  const filteredBanks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    if (!q) return BANKS;
    return BANKS.filter((b) => b.name.toLowerCase().includes(q));
  }, [bankQuery]);

  if (cart.length === 0) {
    return <Navigate to="/bag" replace />;
  }

  let isMethodValid = false;
  let blockerHint = "";

  if (!selectedAddress) {
    blockerHint = "Add a delivery address to continue.";
  } else if (!method) {
    blockerHint = "Select a payment method to continue.";
  } else if (method === "upi") {
    isMethodValid = upiResult.valid;
    if (!isMethodValid) blockerHint = "Enter a valid UPI ID (e.g. name@okaxis).";
  } else if (method === "card") {
    isMethodValid = cardResult.valid;
    if (!isMethodValid)
      blockerHint = "Complete all card fields (starts with 4, 5 or 6).";
  } else if (method === "netbanking") {
    isMethodValid = bankResult.valid;
    if (!isMethodValid) blockerHint = "Select a bank to continue.";
  } else if (method === "cod") {
    isMethodValid = pricing.codEligible;
    if (!isMethodValid) blockerHint = "COD is available only below ₹5,000.";
  }

  const canPay = Boolean(selectedAddress) && isMethodValid && !isProcessing;

  const getPaymentLabel = (): OrderSnapshot["paymentLabel"] => {
    if (method === "upi") return "UPI";
    if (method === "netbanking") return "Netbanking";
    if (method === "cod") return "Cash on Delivery";
    if (cardResult.network === "Mastercard") return "Card (Mastercard)";
    if (cardResult.network === "RuPay") return "Card (RuPay)";
    return "Card (Visa)";
  };

  const handlePay = () => {
    if (!canPay || !selectedAddress || processingRef.current) return;
    processingRef.current = true;
    setPaymentError(null);
    setIsProcessing(true);

    window.setTimeout(() => {
      processingRef.current = false;
      setIsProcessing(false);

      if (method === "upi" && upiResult.willSimulateFailure) {
        setPaymentError("Payment failed. No worries, please try again.");
        return;
      }

      const snapshot = buildOrderSnapshot({
        lines: cart,
        products: PRODUCTS,
        pricing,
        paymentLabel: getPaymentLabel(),
        address: selectedAddress,
      });

      // Remember only the payment method type (never any card number, CVV, or UPI ID).
      if (method) {
        try {
          window.localStorage.setItem(STORAGE_KEYS.lastPaymentMethod, method);
        } catch {
          // ignore storage errors
        }
      }

      setLastOrder(snapshot);
      navigate("/success");
    }, 1800);
  };

  return (
    <AppShell bottomPaddingClass="pb-28 lg:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <Link
          to="/bag"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to bag
        </Link>

        <div className="mt-2 border-b border-[var(--border-subtle)] pb-4">
          <h1 className="font-display text-5xl leading-none tracking-tight sm:text-6xl lg:text-7xl">
            Checkout
          </h1>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-6">
            {/* Delivery Address */}
            <section
              aria-labelledby="delivery-address-heading"
              className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="delivery-address-heading"
                  className="flex items-center gap-2 text-base font-semibold"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  Delivery address
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddress(null);
                    setAddressModalOpen(true);
                  }}
                  className="inline-flex min-h-10 items-center gap-1 text-xs font-semibold text-[var(--text-primary)] underline underline-offset-2"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add new
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {addresses.map((addr) => {
                  const selected = selectedAddress?.id === addr.id;
                  return (
                    <div
                      key={addr.id}
                      className={`flex items-start justify-between gap-3 border p-3.5 ${
                        selected
                          ? "border-[var(--text-primary)] bg-[var(--bg-canvas)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                      }`}
                    >
                      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                        <input
                          id={`delivery-address-${addr.id}`}
                          type="radio"
                          name="delivery-address"
                          value={addr.id}
                          checked={selected}
                          onChange={() => selectAddress(addr.id)}
                          className="mt-1 h-4 w-4 accent-[#191919]"
                        />
                        <span className="min-w-0 text-sm">
                          <span className="flex items-center gap-2 font-semibold">
                            <span>{addr.name}</span>
                            <span className="bg-[var(--border-subtle)] px-1.5 py-0.5 text-[11px] font-medium">
                              {addr.label}
                            </span>
                          </span>
                          <span className="mt-0.5 block text-[var(--text-secondary)]">
                            {addr.addressLine}, {addr.city}, {addr.state} —{" "}
                            {addr.pincode}
                          </span>
                          <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
                            Mobile: {addr.phone}
                          </span>
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddress(addr);
                          setAddressModalOpen(true);
                        }}
                        aria-label={`Edit ${addr.label} address`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Mock Delivery Slot Picker */}
            <fieldset className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
              <legend className="px-1 text-base font-semibold">
                Delivery slot (mock)
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {DELIVERY_SLOTS.map((slot) => {
                  const active = deliverySlot === slot.id;
                  return (
                    <label
                      key={slot.id}
                      className={`flex min-h-14 cursor-pointer flex-col justify-center border p-3 text-xs transition-colors ${
                        active
                          ? "border-[var(--text-primary)] bg-[var(--accent-lime)] text-[var(--text-primary)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                      }`}
                    >
                      <input
                        id={`delivery-slot-${slot.id}`}
                        type="radio"
                        name="delivery-slot"
                        value={slot.id}
                        checked={active}
                        onChange={() => setDeliverySlot(slot.id)}
                        className="sr-only"
                      />
                      <span className="font-semibold">{slot.label}</span>
                      <span className="text-[11px] opacity-80">{slot.detail}</span>
                    </label>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Informational demo slot only — no impact on delivery fee or total.
              </p>
            </fieldset>

            {/* Payment Error Banner */}
            {paymentError && (
              <div
                role="alert"
                className="border border-[#FECDCA] bg-[var(--danger-bg)] p-4 text-sm text-[var(--danger)]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div className="space-y-3">
                    <p className="font-semibold">{paymentError}</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handlePay}
                        className="min-h-10 bg-[var(--danger)] px-4 text-xs font-semibold text-white"
                      >
                        Retry payment
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentError(null);
                          setMethod("card");
                        }}
                        className="min-h-10 border border-[var(--danger)] bg-white px-4 text-xs font-semibold text-[var(--danger)]"
                      >
                        Try another method
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method */}
            <fieldset className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
              <legend className="px-1 text-base font-semibold">
                Payment method
              </legend>

              <div className="mt-3 space-y-3">
                {/* UPI */}
                <div
                  className={`border p-3.5 ${
                    method === "upi"
                      ? "border-[var(--text-primary)]"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
                    <input
                      id="payment-method-upi"
                      type="radio"
                      name="payment-method"
                      value="upi"
                      checked={method === "upi"}
                      onChange={() => {
                        setMethod("upi");
                        setPaymentError(null);
                      }}
                      className="h-4 w-4 accent-[#191919]"
                    />
                    <Smartphone className="h-4 w-4" aria-hidden="true" />
                    <span>UPI</span>
                  </label>

                  {method === "upi" && (
                    <div className="mt-3 space-y-3 pl-7">
                      <div className="flex flex-wrap gap-2">
                        {UPI_APPS.map((app) => (
                          <button
                            key={app}
                            type="button"
                            aria-pressed={upiApp === app}
                            onClick={() => setUpiApp(app)}
                            className={`min-h-10 border px-3 text-xs font-medium ${
                              upiApp === app
                                ? "border-[var(--text-primary)] bg-[var(--accent-lime)] text-[var(--text-primary)]"
                                : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                      <div>
                        <label htmlFor="upi-id" className="block text-xs font-medium">
                          UPI ID ({upiApp})
                        </label>
                        <input
                          id="upi-id"
                          name="upiId"
                          type="text"
                          autoComplete="off"
                          value={upiId}
                          onBlur={() => setUpiTouched(true)}
                          onChange={(e) => {
                            setUpiId(e.target.value);
                            if (paymentError) setPaymentError(null);
                          }}
                          placeholder="name@okaxis"
                          autoCapitalize="none"
                          spellCheck={false}
                          aria-invalid={upiTouched && !upiResult.valid}
                          aria-describedby={
                            upiTouched && !upiResult.valid ? "upi-error" : undefined
                          }
                          className="mt-1 min-h-11 w-full max-w-sm border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm focus:border-[var(--text-primary)]"
                        />
                        {upiTouched && !upiResult.valid && (
                          <p
                            id="upi-error"
                            role="alert"
                            className="mt-1 text-xs text-[var(--danger)]"
                          >
                            {upiResult.error}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card */}
                <div
                  className={`border p-3.5 ${
                    method === "card"
                      ? "border-[var(--text-primary)]"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  <label className="flex cursor-pointer items-center justify-between gap-2 text-sm font-semibold">
                    <span className="flex items-center gap-3">
                      <input
                        id="payment-method-card"
                        type="radio"
                        name="payment-method"
                        value="card"
                        checked={method === "card"}
                        onChange={() => {
                          setMethod("card");
                          setPaymentError(null);
                        }}
                        className="h-4 w-4 accent-[#191919]"
                      />
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                      <span>Credit / Debit Card</span>
                    </span>
                    {method === "card" && detectedNetwork && (
                      <span className="bg-[var(--accent-lime)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                        {detectedNetwork}
                      </span>
                    )}
                  </label>

                  {method === "card" && (
                    <div className="mt-3 space-y-3 pl-7">
                      <div>
                        <label htmlFor="card-name" className="block text-xs font-medium">
                          Cardholder name
                        </label>
                        <input
                          id="card-name"
                          name="cardName"
                          type="text"
                          autoComplete="cc-name"
                          value={cardName}
                          onBlur={() => setCardTouched((t) => ({ ...t, name: true }))}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="Name on card"
                          aria-invalid={Boolean(cardTouched.name && cardResult.errors.holderName)}
                          aria-describedby={
                            cardTouched.name && cardResult.errors.holderName
                              ? "card-name-error"
                              : undefined
                          }
                          className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm focus:border-[var(--text-primary)]"
                        />
                        {cardTouched.name && cardResult.errors.holderName && (
                          <p id="card-name-error" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                            {cardResult.errors.holderName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="card-number" className="block text-xs font-medium">
                          Card number
                        </label>
                        <input
                          id="card-number"
                          name="cardNumber"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          maxLength={19}
                          value={cardNumber}
                          onBlur={() => setCardTouched((t) => ({ ...t, number: true }))}
                          onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                          placeholder="4000 1234 5678 9012"
                          aria-invalid={Boolean(cardTouched.number && cardResult.errors.number)}
                          aria-describedby={
                            cardTouched.number && cardResult.errors.number
                              ? "card-number-error"
                              : undefined
                          }
                          className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums focus:border-[var(--text-primary)]"
                        />
                        {cardTouched.number && cardResult.errors.number && (
                          <p id="card-number-error" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                            {cardResult.errors.number}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="card-expiry" className="block text-xs font-medium">
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="card-expiry"
                            name="cardExpiry"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            maxLength={5}
                            value={cardExpiry}
                            onBlur={() => setCardTouched((t) => ({ ...t, expiry: true }))}
                            onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                            placeholder="12/28"
                            aria-invalid={Boolean(cardTouched.expiry && cardResult.errors.expiry)}
                            aria-describedby={
                              cardTouched.expiry && cardResult.errors.expiry
                                ? "card-expiry-error"
                                : undefined
                            }
                            className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums focus:border-[var(--text-primary)]"
                          />
                          {cardTouched.expiry && cardResult.errors.expiry && (
                            <p id="card-expiry-error" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                              {cardResult.errors.expiry}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="card-cvv" className="block text-xs font-medium">
                            CVV
                          </label>
                          <input
                            id="card-cvv"
                            name="cardCvv"
                            type="password"
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            maxLength={3}
                            value={cardCvv}
                            onBlur={() => setCardTouched((t) => ({ ...t, cvv: true }))}
                            onChange={(e) =>
                              setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 3))
                            }
                            placeholder="123"
                            aria-invalid={Boolean(cardTouched.cvv && cardResult.errors.cvv)}
                            aria-describedby={
                              cardTouched.cvv && cardResult.errors.cvv
                                ? "card-cvv-error"
                                : undefined
                            }
                            className="mt-1 min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums focus:border-[var(--text-primary)]"
                          />
                          {cardTouched.cvv && cardResult.errors.cvv && (
                            <p id="card-cvv-error" role="alert" className="mt-1 text-xs text-[var(--danger)]">
                              {cardResult.errors.cvv}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Netbanking */}
                <div
                  className={`border p-3.5 ${
                    method === "netbanking"
                      ? "border-[var(--text-primary)]"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
                    <input
                      id="payment-method-netbanking"
                      type="radio"
                      name="payment-method"
                      value="netbanking"
                      checked={method === "netbanking"}
                      onChange={() => {
                        setMethod("netbanking");
                        setPaymentError(null);
                      }}
                      className="h-4 w-4 accent-[#191919]"
                    />
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                    <span>Netbanking</span>
                  </label>

                  {method === "netbanking" && (
                    <div className="mt-3 space-y-3 pl-7">
                      <div className="flex flex-wrap gap-2">
                        {BANKS.filter((b) => b.popular).map((bank) => (
                          <button
                            key={bank.id}
                            type="button"
                            aria-pressed={selectedBankId === bank.id}
                            onClick={() => setSelectedBankId(bank.id)}
                            className={`min-h-10 border px-3 text-xs font-medium ${
                              selectedBankId === bank.id
                                ? "border-[var(--text-primary)] bg-[var(--accent-lime)] text-[var(--text-primary)]"
                                : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                            }`}
                          >
                            {bank.name}
                          </button>
                        ))}
                      </div>

                      <div>
                        <label htmlFor="bank-search" className="sr-only">
                          Search banks
                        </label>
                        <input
                          id="bank-search"
                          name="bankSearch"
                          type="search"
                          autoComplete="off"
                          value={bankQuery}
                          onChange={(e) => setBankQuery(e.target.value)}
                          placeholder="Search all banks..."
                          className="min-h-10 w-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs focus:border-[var(--text-primary)]"
                        />
                        <div className="mt-2 max-h-40 overflow-y-auto border border-[var(--border-subtle)]">
                          {filteredBanks.map((bank) => (
                            <label
                              key={bank.id}
                              className="flex min-h-10 cursor-pointer items-center gap-2.5 border-b border-[var(--border-subtle)] px-3 text-xs last:border-b-0 hover:bg-[var(--bg-canvas)]"
                            >
                              <input
                                id={`bank-${bank.id}`}
                                type="radio"
                                name="netbanking-bank"
                                value={bank.id}
                                checked={selectedBankId === bank.id}
                                onChange={() => setSelectedBankId(bank.id)}
                                className="h-3.5 w-3.5 accent-[#191919]"
                              />
                              <span>{bank.name}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Cash on Delivery */}
                <div
                  className={`border p-3.5 ${
                    !pricing.codEligible
                      ? "border-[var(--border-subtle)] bg-[#F2F0EA] opacity-75"
                      : method === "cod"
                      ? "border-[var(--text-primary)]"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  <label
                    className={`flex items-start gap-3 text-sm font-semibold ${
                      pricing.codEligible ? "cursor-pointer" : "cursor-not-allowed"
                    }`}
                  >
                    <input
                      id="payment-method-cod"
                      type="radio"
                      name="payment-method"
                      value="cod"
                      disabled={!pricing.codEligible}
                      checked={method === "cod"}
                      onChange={() => {
                        setMethod("cod");
                        setPaymentError(null);
                      }}
                      className="mt-0.5 h-4 w-4 accent-[#191919]"
                    />
                    <Banknote className="mt-0.5 h-4 w-4" aria-hidden="true" />
                    <span>
                      Cash on Delivery
                      {!pricing.codEligible && (
                        <span className="mt-0.5 block text-xs font-normal text-[#9A3412]">
                          Not available on orders of ₹5,000 or more (payable{" "}
                          {formatINR(pricing.payable)}).
                        </span>
                      )}
                    </span>
                  </label>
                </div>
              </div>

              {/* Demo Hint */}
              <div className="mt-4 flex items-start gap-2 bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-secondary)]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <div>
                  <p>
                    <strong>Demo checkout (simulated payment):</strong> No real
                    payment data is sent or saved.
                  </p>
                  <p className="mt-0.5">
                    Cards: start with 4 (Visa), 5 (Mastercard), 6 (RuPay) — no Luhn
                    check. UPI: any valid ID succeeds; <code>fail@upi</code>{" "}
                    simulates a failure.
                  </p>
                </div>
              </div>
            </fieldset>
          </div>

          {/* Desktop Side Summary */}
          <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block">
            <PriceBreakdown pricing={pricing} heading="Order summary" />
            <button
              type="button"
              disabled={!canPay}
              onClick={handlePay}
              className="flex min-h-12 w-full items-center justify-center gap-2 bg-[var(--text-primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Processing payment...
                </>
              ) : (
                `Pay ${formatINR(pricing.payable)}`
              )}
            </button>
            {isProcessing ? (
              <p aria-live="polite" className="text-center text-xs text-[var(--text-secondary)]">
                Processing your payment. Just a moment.
              </p>
            ) : !canPay && blockerHint ? (
              <p aria-live="polite" className="text-center text-xs text-[var(--text-secondary)]">
                {blockerHint}
              </p>
            ) : null}
          </aside>
        </div>

        {/* Mobile inline breakdown */}
        <div className="mt-6 lg:hidden">
          <PriceBreakdown pricing={pricing} heading="Order summary" />
        </div>
      </div>

      {/* Sticky Mobile Pay Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--text-secondary)]">Payable</p>
            <p className="text-base font-semibold tabular-nums">
              {formatINR(pricing.payable)}
            </p>
          </div>
          <button
            type="button"
            disabled={!canPay}
            onClick={handlePay}
            className="flex min-h-12 flex-1 max-w-[230px] items-center justify-center gap-2 bg-[var(--text-primary)] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Processing...
              </>
            ) : (
              `Pay ${formatINR(pricing.payable)}`
            )}
          </button>
        </div>
        {!canPay && blockerHint && !isProcessing && (
          <p className="mt-1 text-center text-[11px] text-[var(--text-secondary)]">
            {blockerHint}
          </p>
        )}
      </div>

      <AddressModal
        open={addressModalOpen}
        initial={editingAddress}
        onClose={() => setAddressModalOpen(false)}
        onSave={saveAddress}
      />
    </AppShell>
  );
}
