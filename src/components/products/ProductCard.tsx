import { Heart, Plus } from "lucide-react";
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
  const discount = getDiscountPercent(product.price, product.mrp);
  const isOneSize =
    product.sizes.length === 1 && product.sizes[0].toLowerCase() === "one size";

  return (
    <article className="group flex flex-col bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECEAE3]">
        <ProductImage
          src={product.images.primary}
          alt={product.images.alt}
          brand={product.brand}
          eager={eager}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {product.badges?.[0] && (
          <span className="absolute left-2.5 top-2.5 bg-[var(--accent-lime)] px-2 py-0.5 text-[11px] font-semibold capitalize tracking-wide text-[var(--text-primary)]">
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
