import { Plus } from "lucide-react";
import type { Product } from "../../types/shopping";
import { formatINR } from "../../utils/formatting";
import { ProductImage } from "../products/ProductImage";

type CompleteTheFitProps = {
  products: Product[];
  cartProductIds: Set<string>;
  remaining: number;
  onQuickAdd: (product: Product) => void;
};

export function CompleteTheFit({
  products,
  cartProductIds,
  remaining,
  onQuickAdd,
}: CompleteTheFitProps) {
  const candidates = products
    .filter((p) => p.price >= remaining && !cartProductIds.has(p.id))
    .sort((a, b) => a.price - b.price)
    .slice(0, 3);

  const fallback =
    candidates.length > 0
      ? candidates
      : products
          .filter((p) => p.price >= remaining)
          .sort((a, b) => a.price - b.price)
          .slice(0, 3);

  if (fallback.length === 0) return null;

  return (
    <section
      aria-labelledby="complete-the-fit-heading"
      className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="complete-the-fit-heading"
          className="font-display text-2xl leading-tight"
        >
          Complete the Fit
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Add any pick below ({formatINR(remaining)}+) to unlock free delivery
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {fallback.map((product) => (
          <div
            key={product.id}
            className="flex items-center gap-3 border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 sm:flex-col sm:items-stretch"
          >
            <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#ECEAE3] sm:aspect-[4/5] sm:h-auto sm:w-full">
              <ProductImage
                src={product.images.primary}
                alt={product.images.alt}
                brand={product.brand}
                className="h-full w-full"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                {product.brand}
              </p>
              <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                {product.name}
              </p>
              <p className="mt-0.5 text-xs font-semibold tabular-nums">
                {formatINR(product.price)}
              </p>
              <button
                type="button"
                onClick={() => onQuickAdd(product)}
                className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-1 border border-[var(--text-primary)] bg-[var(--bg-surface)] px-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--text-primary)] hover:text-white"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
