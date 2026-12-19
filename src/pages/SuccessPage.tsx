import { Navigate, useNavigate } from "react-router-dom";
import { CheckCircle2, Download, Printer } from "lucide-react";
import { AppShell } from "../components/layout/AppShell";
import { ProductImage } from "../components/products/ProductImage";
import { useShoppingStore } from "../store/shoppingStore";
import {
  formatINR,
  formatISTDateTime,
  getEstimatedDeliveryIST,
} from "../utils/formatting";

export function SuccessPage() {
  const navigate = useNavigate();
  const lastOrder = useShoppingStore((s) => s.lastOrder);
  const completeContinueShopping = useShoppingStore(
    (s) => s.completeContinueShopping
  );

  // Strictly render from order snapshot; redirect home if none exists.
  if (!lastOrder) {
    return <Navigate to="/" replace />;
  }

  const handleDownloadReceipt = () => {
    const lines = [
      "QUICKEEE — ORDER RECEIPT (MOCK DEMO)",
      `Order ID: ${lastOrder.orderId}`,
      `Placed at: ${formatISTDateTime(lastOrder.placedAt)} IST`,
      `Estimated delivery (mock): ${getEstimatedDeliveryIST(lastOrder.placedAt, 60)}`,
      `Payment method: ${lastOrder.paymentLabel}`,
      `Deliver to: ${lastOrder.address.name}, ${lastOrder.address.city} - ${lastOrder.address.pincode}`,
      "",
      "ITEMS:",
      ...lastOrder.lines.map(
        (l) =>
          `- ${l.brand} ${l.name} (${l.size}) x${l.qty} — ${formatINR(l.price * l.qty)}`
      ),
      "",
      `Total MRP: ${formatINR(lastOrder.breakdown.totalMrp)}`,
      `Product discount: -${formatINR(lastOrder.breakdown.productDiscount)}`,
      ...(lastOrder.breakdown.couponCode
        ? [
            `Coupon (${lastOrder.breakdown.couponCode}): -${formatINR(
              lastOrder.breakdown.couponDiscount
            )}`,
          ]
        : []),
      `Delivery fee: ${
        lastOrder.breakdown.deliveryFee === 0
          ? "FREE"
          : formatINR(lastOrder.breakdown.deliveryFee)
      }`,
      `Amount paid: ${formatINR(lastOrder.breakdown.payable)}`,
      "",
      "Made with ❤ by Sambhav Kumath",
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lastOrder.orderId}-receipt.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleContinue = () => {
    completeContinueShopping();
    navigate("/shop", { replace: true });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center sm:p-8">
          <div className="animate-pop-in mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent-lime)] text-[var(--text-primary)]">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-5xl leading-none tracking-tight sm:text-6xl">
            Order Confirmed
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Order confirmed.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 border border-dashed border-[var(--text-primary)] bg-[var(--bg-canvas)] px-4 py-2 text-sm">
            <span className="text-[var(--text-secondary)]">Order ID</span>
            <strong className="tracking-wider tabular-nums">
              {lastOrder.orderId}
            </strong>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-5 text-left text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">Amount paid</dt>
              <dd className="font-semibold tabular-nums">
                {formatINR(lastOrder.breakdown.payable)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">Payment method</dt>
              <dd className="font-semibold">{lastOrder.paymentLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">Placed at (IST)</dt>
              <dd className="font-medium">
                {formatISTDateTime(lastOrder.placedAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--text-secondary)]">
                Estimated delivery (mock)
              </dt>
              <dd className="font-medium text-[#067647]">
                {getEstimatedDeliveryIST(lastOrder.placedAt, 60)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[var(--text-secondary)]">Delivering to</dt>
              <dd className="font-medium">
                {lastOrder.address.name} • {lastOrder.address.city} —{" "}
                {lastOrder.address.pincode}
              </dd>
            </div>
          </dl>
        </div>

        <section
          aria-labelledby="ordered-items-heading"
          className="mt-6 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
        >
          <h2 id="ordered-items-heading" className="text-sm font-semibold">
            Items ({lastOrder.lines.reduce((acc, l) => acc + l.qty, 0)})
          </h2>
          <ul className="mt-3 divide-y divide-[var(--border-subtle)]">
            {lastOrder.lines.map((line, idx) => (
              <li
                key={`${line.name}-${line.size}-${idx}`}
                className="flex items-center gap-3 py-3"
              >
                <div className="h-16 w-12 shrink-0 overflow-hidden bg-[#ECEAE3]">
                  <ProductImage
                    src={line.image}
                    alt={line.name}
                    brand={line.brand}
                    eager
                  />
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="text-xs text-[var(--text-secondary)]">
                    {line.brand}
                  </p>
                  <p className="truncate font-medium">{line.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Size: {line.size} • Qty: {line.qty}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums">
                  {formatINR(line.price * line.qty)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)] pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Total MRP</dt>
              <dd className="tabular-nums">
                {formatINR(lastOrder.breakdown.totalMrp)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Product discount</dt>
              <dd className="tabular-nums text-[#067647]">
                −{formatINR(lastOrder.breakdown.productDiscount)}
              </dd>
            </div>
            {lastOrder.breakdown.couponCode && (
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">
                  Coupon ({lastOrder.breakdown.couponCode})
                </dt>
                <dd className="tabular-nums text-[#067647]">
                  −{formatINR(lastOrder.breakdown.couponDiscount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[var(--text-secondary)]">Delivery fee</dt>
              <dd className="tabular-nums">
                {lastOrder.breakdown.deliveryFee === 0
                  ? "FREE"
                  : formatINR(lastOrder.breakdown.deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 font-semibold">
              <dt>Total paid</dt>
              <dd className="tabular-nums">
                {formatINR(lastOrder.breakdown.payable)}
              </dd>
            </div>
          </dl>
        </section>

        <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleDownloadReceipt}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 border border-[var(--text-primary)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download receipt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex min-h-12 items-center justify-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--text-primary)]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print
          </button>
        </div>

        <button
          type="button"
          onClick={handleContinue}
          className="no-print mt-3 flex min-h-12 w-full items-center justify-center bg-[var(--text-primary)] px-6 text-sm font-semibold text-white hover:bg-black"
        >
          Continue shopping
        </button>
      </div>
    </AppShell>
  );
}
