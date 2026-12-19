import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Product } from "../../types/shopping";
import { formatINR } from "../../utils/formatting";
import { getDiscountPercent } from "../../utils/pricing";
import { ProductImage } from "./ProductImage";

type VariantSheetProps = {
  product: Product | null;
  onClose: () => void;
  onConfirm: (product: Product, size: string) => void;
};

export function VariantSheet({ product, onClose, onConfirm }: VariantSheetProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] ?? "");
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const discount = getDiscountPercent(product.price, product.mrp);
  const lowStockCount = product.stock?.[selectedSize];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#ECEAE3]">
              <ProductImage
                src={product.images.primary}
                alt={product.images.alt}
                brand={product.brand}
                eager
              />
            </div>
            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                {product.brand}
              </p>
              <h2
                id="variant-sheet-title"
                className="text-base font-medium leading-snug text-[var(--text-primary)]"
              >
                {product.name}
              </h2>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-sm font-semibold tabular-nums">
                  {formatINR(product.price)}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-xs text-[var(--text-secondary)] line-through tabular-nums">
                      {formatINR(product.mrp)}
                    </span>
                    <span className="text-xs font-semibold text-[#067647]">
                      {discount}% off
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size picker"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-[var(--text-primary)]">
            Select size
          </legend>
          <div className="grid grid-cols-4 gap-2">
            {product.sizes.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSize(size)}
                  className={`min-h-11 border px-2 text-sm font-medium transition-colors ${
                    active
                      ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </fieldset>

        {lowStockCount !== undefined && lowStockCount <= 3 && (
          <p className="mt-3 text-xs font-medium text-[#9A3412]">
            Only {lowStockCount} left in {selectedSize}.
          </p>
        )}

        <button
          type="button"
          disabled={!selectedSize}
          onClick={() => {
            if (selectedSize) {
              onConfirm(product, selectedSize);
              onClose();
            }
          }}
          className="mt-5 flex min-h-12 w-full items-center justify-center bg-[var(--text-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add to bag — {formatINR(product.price)}
        </button>
      </div>
    </div>
  );
}
