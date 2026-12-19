import { Truck, CheckCircle2 } from "lucide-react";
import { FREE_DELIVERY_TARGET, getFreeDeliveryMessage } from "../../utils/pricing";

type DeliveryProgressProps = {
  subtotal: number;
};

export function DeliveryProgress({ subtotal }: DeliveryProgressProps) {
  const unlocked = subtotal > 999;
  const pct = unlocked
    ? 100
    : Math.min(99, Math.max(0, Math.floor((subtotal / FREE_DELIVERY_TARGET) * 100)));

  return (
    <div
      className={`border p-3.5 sm:p-4 ${
        unlocked
          ? "border-[#A7F3D0] bg-[#ECFDF3] text-[#065F46]"
          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
      }`}
      aria-live="polite"
    >
      <div className="flex items-center gap-2 text-sm font-medium">
        {unlocked ? (
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{getFreeDeliveryMessage(subtotal)}</span>
      </div>
      <div
        className="mt-2.5 h-1.5 w-full overflow-hidden bg-[var(--border-subtle)]"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Free delivery progress"
      >
        <div
          className={`h-full transition-all duration-300 ${
            unlocked ? "bg-[#067647]" : "bg-[var(--text-primary)]"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
