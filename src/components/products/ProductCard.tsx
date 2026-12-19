import { useState } from "react";
import { Eye, Heart, Plus } from "lucide-react";
import type { Product } from "../../types/shopping";
import { formatINR } from "../../utils/formatting";
import { getDiscountPercent } from "../../utils/pricing";
import { ProductImage } from "./ProductImage";

type ProductCardProps = {
  product: Product;
  onAddClick: (product: Product) => void;
  isSaved?: boolean;
  onToggleSave?: (productId: string) => void;
  eager?: boolean;
};

export function ProductCard({
  product,
  onAddClick,
  isSaved = false,
  onToggleSave,
  eager = false,
}: ProductCardProps) {
  const [showLifestyle, setShowLifestyle] = useState(false);
  const discount = getDiscountPercent(product.price, product.mrp);
  const isOneSize =
    product.sizes.length === 1 && product.sizes[0].toLowerCase() === "one size";
  const hasLifestyle = Boolean(product.images.lifestyle);

  return (
    <article className="group animate-fade-in flex flex-col border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECEAE3]">
        {/* Primary item-focused crop (default) */}
        <button
          type="button"
          onClick={() => {
            if (hasLifestyle) setShowLifestyle((v) => !v);
          }}
          aria-label={
            hasLifestyle
              ? `${product.name}: ${showLifestyle ? "showing on-model view, tap for product view" : "showing product view, tap for on-model view"}`
              : product.name
          }
          className="relative block h-full w-full text-left focus-visible:outline-offset-[-2px]"
        >
          <ProductImage
            src={product.images.primary}
            alt={product.images.alt}
            brand={product.brand}
            eager={eager}
            className="h-full w-full"
          />

          {/* Lifestyle full on-model frame: crossfades on desktop hover or toggle state */}
          {hasLifestyle && (
            <div
              className={`absolute inset-0 transition-opacity duration-300 ease-out motion-reduce:transition-none ${
                showLifestyle
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100"
              }`}
            >
              <ProductImage
                src={product.images.lifestyle!}
                alt={`${product.name} worn by model`}
                brand={product.brand}
                eager={false}
                className="h-full w-full"
              />
            </div>
          )}
        </button>

        {product.badges?.[0] && (
          <span className="pointer-events-none absolute left-2.5 top-2.5 bg-[var(--accent-lime)] px-2 py-0.5 text-[11px] font-semibold capitalize tracking-wide text-[var(--text-primary)]">
            {product.badges[0]}
          </span>
        )}

        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-label={
              isSaved
                ? `Remove ${product.name} from saved items`
                : `Save ${product.name} to wishlist`
            }
            aria-pressed={isSaved}
            className="absolute right-2 top-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface)]/90 text-[var(--text-primary)] shadow-sm transition-colors hover:bg-[var(--bg-surface)]"
          >
            <Heart
              className={`h-4 w-4 ${isSaved ? "fill-[#191919] text-[#191919]" : ""}`}
              aria-hidden="true"
            />
          </button>
        )}

        {hasLifestyle && (
          <button
            type="button"
            onClick={() => setShowLifestyle((v) => !v)}
            aria-pressed={showLifestyle}
            aria-label={
              showLifestyle
                ? `Show product close-up for ${product.name}`
                : `Show lifestyle on-model view for ${product.name}`
            }
            className="absolute bottom-2 right-2 inline-flex h-8 items-center gap-1 rounded-full bg-[var(--bg-surface)]/90 px-2.5 text-[11px] font-medium text-[var(--text-primary)] shadow-sm backdrop-blur-xs transition-colors hover:bg-[var(--bg-surface)]"
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            <span>{showLifestyle ? "Product" : "On model"}</span>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          {product.brand}
        </p>
        <h3 className="mt-0.5 line-clamp-2 text-sm font-medium leading-snug text-[var(--text-primary)] sm:text-[15px]">
          {product.name}
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-sm font-semibold tabular-nums text-[var(--text-primary)] sm:text-base">
            {formatINR(product.price)}
          </span>
          {discount > 0 && (
            <>
              <span className="text-xs tabular-nums text-[var(--text-secondary)] line-through">
                {formatINR(product.mrp)}
              </span>
              <span className="text-xs font-semibold text-[#067647]">
                {discount}% off
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onAddClick(product)}
          className="mt-auto pt-3"
        >
          <span className="flex min-h-11 w-full items-center justify-center gap-1.5 border border-[var(--text-primary)] bg-transparent px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--text-primary)] hover:text-white sm:text-sm">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isOneSize ? "Add to bag" : "Select size"}
          </span>
        </button>
      </div>
    </article>
  );
}
