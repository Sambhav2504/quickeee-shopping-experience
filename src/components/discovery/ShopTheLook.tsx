import { Plus } from "lucide-react";
import type { Product } from "../../types/shopping";
import { formatINR } from "../../utils/formatting";

type Hotspot = {
  productId: string;
  label: string;
  leftPct: number;
  topPct: number;
};

// Only real items visibly worn in cap-chalk-dad-lifestyle.webp (MART PRODUCTION, Pexels 9558777).
// Jeans are intentionally omitted because we do not sell that exact denim SKU.
const HOTSPOTS: Hotspot[] = [
  {
    productId: "cap-chalk-dad",
    label: "Shop Contrast Two-Tone Trucker Cap",
    leftPct: 55,
    topPct: 19,
  },
  {
    productId: "tee-chalk-relaxed",
    label: "Shop Relaxed Ivory Crew Tee",
    leftPct: 56,
    topPct: 50,
  },
];

type ShopTheLookProps = {
  products: Product[];
  onSelectProduct: (product: Product) => void;
};

export function ShopTheLook({ products, onSelectProduct }: ShopTheLookProps) {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const items = HOTSPOTS.map((spot) => ({
    spot,
    product: productMap.get(spot.productId),
  })).filter(
    (entry): entry is { spot: Hotspot; product: Product } =>
      entry.product !== undefined
  );

  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="shop-the-look-heading"
      className="mt-14 border-t border-[var(--border-subtle)] pt-12"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[440px_1fr] lg:gap-12">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden border border-[var(--border-subtle)] bg-[#ECEAE3]">
          <img
            src="/products/cap-chalk-dad-lifestyle.webp"
            alt="Model wearing Contrast Two-Tone Trucker Cap and Relaxed Ivory Crew Tee"
            loading="lazy"
            className="h-full w-full object-cover object-center"
          />

          {items.map(({ spot, product }, idx) => (
            <button
              key={spot.productId}
              type="button"
              onClick={() => onSelectProduct(product)}
              aria-label={`${spot.label} (${formatINR(product.price)})`}
              style={{ left: `${spot.leftPct}%`, top: `${spot.topPct}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--text-primary)] bg-[var(--accent-lime)] text-xs font-bold text-[var(--text-primary)] shadow-md transition-transform hover:scale-110 focus-visible:scale-110"
            >
              {idx + 1}
            </button>
          ))}
        </div>

        <div>
          <span className="inline-block bg-[var(--accent-lime)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
            Shop the look
          </span>
          <h2
            id="shop-the-look-heading"
            className="mt-3 font-display text-4xl leading-none tracking-tight sm:text-5xl lg:text-6xl"
          >
            Studio Minimal Edit
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Tap either hotspot on the photo or pick a piece below to add it
            directly to your bag. Only items matching our catalogue are tagged.
          </p>

          <ul className="mt-6 space-y-3">
            {items.map(({ product }, idx) => {
              const isOneSize =
                product.sizes.length === 1 &&
                product.sizes[0].toLowerCase() === "one size";
              return (
                <li
                  key={product.id}
                  className="flex items-center gap-3 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--text-primary)] bg-[var(--accent-lime)] text-xs font-bold">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[var(--text-secondary)]">
                      {product.brand}
                    </p>
                    <p className="truncate text-sm font-medium">
                      {product.name}
                    </p>
                    <p className="text-sm font-semibold tabular-nums">
                      {formatINR(product.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 bg-[var(--text-primary)] px-4 text-xs font-semibold text-white transition-colors hover:bg-black"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {isOneSize ? "Add" : "Select size"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
