import { Heart, Minus, Plus, Trash2 } from "lucide-react";
import type { CartLine, Product } from "../../types/shopping";
import { formatINR } from "../../utils/formatting";
import {
  MAX_QTY_PER_LINE,
  MIN_QTY_PER_LINE,
  getDiscountPercent,
} from "../../utils/pricing";
import { ProductImage } from "../products/ProductImage";

type BagLineItemProps = {
  line: CartLine;
  product: Product;
  onUpdateQty: (lineId: string, qty: number) => void;
  onChangeVariant: (lineId: string, size: string) => void;
  onRemove: (lineId: string) => void;
  onMoveToWishlist?: (lineId: string, productId: string) => void;
};

export function BagLineItem({
  line,
  product,
  onUpdateQty,
  onChangeVariant,
  onRemove,
  onMoveToWishlist,
}: BagLineItemProps) {
  const discount = getDiscountPercent(product.price, product.mrp);
  const canChangeSize = product.sizes.length > 1;

  return (
    <article className="flex gap-3 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:gap-4 sm:p-4">
      <div className="h-28 w-22 shrink-0 overflow-hidden bg-[#ECEAE3] sm:h-32 sm:w-26">
        <ProductImage
          src={product.images.primary}
          alt={product.images.alt}
          brand={product.brand}
          eager
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              {product.brand}
            </p>
            <h3 className="truncate text-sm font-medium text-[var(--text-primary)] sm:text-base">
              {product.name}
            </h3>
          </div>
          <div className="flex items-center gap-1">
            {onMoveToWishlist && (
              <button
                type="button"
                onClick={() => onMoveToWishlist(line.id, product.id)}
                className="inline-flex min-h-10 items-center gap-1 px-2 text-xs font-medium text-[var(--text-secondary)] underline underline-offset-2 hover:text-[var(--text-primary)]"
              >
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Move to wishlist</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onRemove(line.id)}
              aria-label={`Remove ${product.name} (${line.size})`}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-[var(--text-secondary)] transition-colors hover:text-[var(--danger)]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-semibold tabular-nums">
            {formatINR(product.price * line.qty)}
          </span>
          {discount > 0 && (
            <>
              <span className="text-xs tabular-nums text-[var(--text-secondary)] line-through">
                {formatINR(product.mrp * line.qty)}
              </span>
              <span className="text-xs font-semibold text-[#067647]">
                {discount}% off
              </span>
            </>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          {canChangeSize ? (
            <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <span>Size</span>
              <select
                aria-label={`Size for ${product.name}`}
                value={line.size}
                onChange={(e) => onChangeVariant(line.id, e.target.value)}
                className="min-h-10 border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-medium text-[var(--text-primary)]"
              >
                {product.sizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="text-xs text-[var(--text-secondary)]">
              Size: <strong className="text-[var(--text-primary)]">{line.size}</strong>
            </span>
          )}

          <div
            className="inline-flex items-center border border-[var(--border-subtle)]"
            role="group"
            aria-label={`Quantity for ${product.name}`}
          >
            <button
              type="button"
              disabled={line.qty <= MIN_QTY_PER_LINE}
              onClick={() => onUpdateQty(line.id, line.qty - 1)}
              aria-label={`Decrease quantity of ${product.name}`}
              className="inline-flex h-10 w-10 items-center justify-center text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-canvas)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span
              className="min-w-8 text-center text-sm font-semibold tabular-nums"
              aria-live="polite"
            >
              {line.qty}
            </span>
            <button
              type="button"
              disabled={line.qty >= MAX_QTY_PER_LINE}
              onClick={() => onUpdateQty(line.id, line.qty + 1)}
              aria-label={`Increase quantity of ${product.name}`}
              className="inline-flex h-10 w-10 items-center justify-center text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-canvas)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
