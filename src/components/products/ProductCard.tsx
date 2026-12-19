import { useState } from "react";
import { Eye, Heart } from "lucide-react";
import type { Product } from "../../types/shopping";
import { formatINR } from "../../utils/formatting";
import { getDiscountPercent } from "../../utils/pricing";
import { ProductImage } from "./ProductImage";

type ProductCardProps = {
  product: Product;
  onAddClick: (product: Product) => void;
  onQuickAddSize?: (product: Product, size: string) => void;
  isSaved?: boolean;
  onToggleSave?: (productId: string) => void;
  eager?: boolean;
};

export function ProductCard({
  product,
  onAddClick,
  onQuickAddSize,
  isSaved = false,
  onToggleSave,
  eager = false,
}: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  // Explicit user override so clicking "Product" / "On model" works even while cursor stays hovered.
  const [manualView, setManualView] = useState<"product" | "lifestyle" | null>(
    null
  );

  const discount = getDiscountPercent(product.price, product.mrp);
  const isOneSize =
    product.sizes.length === 1 && product.sizes[0].toLowerCase() === "one size";
  const hasLifestyle = Boolean(product.images.lifestyle);
  const lowestStock = product.stock
    ? Math.min(...Object.values(product.stock))
    : null;

  const showingLifestyle = hasLifestyle
    ? manualView !== null
      ? manualView === "lifestyle"
      : hovered
    : false;

  const handleToggleView = () => {
    if (!hasLifestyle) return;
    setManualView(showingLifestyle ? "product" : "lifestyle");
  };

  return (
    <article
      className="group animate-fade-in flex flex-col bg-transparent"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setManualView(null);
      }}
    >
      {/* Borderless sharp 4:5 editorial image frame floating directly on canvas */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECEAE3]">
        <button
          type="button"
          onClick={handleToggleView}
          aria-label={
            hasLifestyle
              ? `${product.name}: ${
                  showingLifestyle
                    ? "showing on-model view, click for product view"
                    : "showing product view, click for on-model view"
                }`
              : product.name
          }
          className="relative block h-full w-full text-left focus-visible:outline-offset-[-2px]"
        >
          <ProductImage
            src={product.images.primary}
            alt={product.images.alt}
            brand={product.brand}
            eager={eager}
            className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />

          {/* Lifestyle full on-model frame: controlled strictly by showingLifestyle */}
          {hasLifestyle && (
            <div
              className={`absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                showingLifestyle ? "opacity-100" : "opacity-0"
              }`}
            >
              <ProductImage
                src={product.images.lifestyle!}
                alt={`${product.name} worn by model`}
                brand={product.brand}
                eager={false}
                className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
              />
            </div>
          )}
        </button>

        {/* Top-left stacked sharp rectangular micro-badges (Glossier-inspired) */}
        {(product.badges?.[0] || (lowestStock !== null && lowestStock <= 2)) && (
          <div className="pointer-events-none absolute left-0 top-0 flex flex-col items-start">
            {product.badges?.[0] && (
              <span className="bg-[var(--accent-lime)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                {product.badges[0]}
              </span>
            )}
            {lowestStock !== null && lowestStock <= 2 && (
              <span className="bg-[var(--text-primary)] px-2 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-[#F7F6F2]">
                Only {lowestStock} left
              </span>
            )}
          </div>
        )}

        {/* Whisper-clean top-right wishlist heart (Moda Operandi-inspired) */}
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
            className="absolute right-2 top-2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-surface)]/85 text-[var(--text-primary)] backdrop-blur-xs transition-colors hover:bg-[var(--bg-surface)]"
          >
            <Heart
              strokeWidth={1.5}
              className={`h-4 w-4 ${isSaved ? "fill-[#191919] text-[#191919]" : ""}`}
              aria-hidden="true"
            />
          </button>
        )}

        {/* Explicit On model / Product toggle pill — always works on click or tap */}
        {hasLifestyle && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleToggleView();
            }}
            aria-pressed={showingLifestyle}
            aria-label={
              showingLifestyle
                ? `Show product close-up for ${product.name}`
                : `Show on-model view for ${product.name}`
            }
            className={`absolute right-2.5 z-10 inline-flex h-7 items-center gap-1 rounded-full bg-[var(--bg-surface)]/92 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)] shadow-xs backdrop-blur-xs transition-all duration-300 hover:bg-[var(--bg-surface)] motion-reduce:transition-none ${
              hovered && onQuickAddSize ? "bottom-12" : "bottom-2.5"
            }`}
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            <span>{showingLifestyle ? "Product" : "On model"}</span>
          </button>
        )}

        {/* Desktop hover quick-size / quick-add micro-bar (Glossier-inspired) */}
        {onQuickAddSize && (
          <div className="absolute inset-x-0 bottom-0 z-10 hidden translate-y-full border-t border-[var(--text-primary)]/15 bg-[var(--bg-surface)]/95 p-2 backdrop-blur-sm transition-transform duration-300 ease-out group-hover:translate-y-0 motion-reduce:transition-none md:block">
            {isOneSize ? (
              <button
                type="button"
                onClick={() => onQuickAddSize(product, product.sizes[0])}
                className="flex h-8 w-full items-center justify-center bg-[var(--text-primary)] text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-black"
              >
                Quick add — One size
              </button>
            ) : (
              <div className="flex items-center justify-between gap-1">
                <span className="shrink-0 pl-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                  Quick add
                </span>
                <div className="flex gap-1">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => onQuickAddSize(product, size)}
                      aria-label={`Quick add ${product.name} size ${size}`}
                      className="min-h-8 min-w-8 border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-white"
                    >
                      {size.replace("UK ", "")}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quiet luxury metadata stack directly on warm canvas (no outer border/shadow) */}
      <div className="flex flex-1 flex-col pt-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)]">
          {product.brand}
        </p>
        <h3 className="mt-0.5 line-clamp-2 text-[13px] font-normal leading-snug text-[var(--text-primary)] sm:text-sm">
          {product.name}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-[13px] font-medium tabular-nums text-[var(--text-primary)]">
            {formatINR(product.price)}
          </span>
          {discount > 0 && (
            <>
              <span className="text-xs tabular-nums text-[var(--text-secondary)] line-through">
                {formatINR(product.mrp)}
              </span>
              <span className="text-[11px] font-medium text-[#067647]">
                {discount}% off
              </span>
            </>
          )}
        </div>

        {/* Crisp sharp-cornered hairline Add button (always reachable on touch & keyboard) */}
        <button
          type="button"
          onClick={() => onAddClick(product)}
          className="mt-auto pt-3"
        >
          <span className="flex min-h-10 w-full items-center justify-center border border-[var(--text-primary)] bg-transparent px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)] transition-colors hover:bg-[var(--text-primary)] hover:text-white">
            {isOneSize ? "Add to bag" : "Select size"}
          </span>
        </button>
      </div>
    </article>
  );
}
