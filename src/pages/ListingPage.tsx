import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Heart, Search, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "../components/layout/AppShell";
import { ProductCard } from "../components/products/ProductCard";
import { ProductSkeleton } from "../components/products/ProductSkeleton";
import { VariantSheet } from "../components/products/VariantSheet";
import {
  CATEGORIES,
  VALID_CATEGORY_SLUGS,
  VIBE_OPTIONS,
} from "../data/categories";
import { PRODUCTS } from "../data/products";
import { useShoppingStore } from "../store/shoppingStore";
import type { Product, ProductVibe, SortOption } from "../types/shopping";
import { getDiscountPercent } from "../utils/pricing";

const ALL_SIZE_FILTERS = ["S", "M", "L", "XL", "UK 8", "UK 9", "30", "32", "One size"];

export function ListingPage() {
  const { category } = useParams<{ category?: string }>();
  const activeSlug = category ?? "all";

  const addToBag = useShoppingStore((s) => s.addToBag);
  const wishlist = useShoppingStore((s) => s.wishlist);
  const toggleWishlist = useShoppingStore((s) => s.toggleWishlist);

  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<string | null>(null);
  const [selectedVibe, setSelectedVibe] = useState<ProductVibe | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);

  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => setIsLoading(false), 300);
    return () => window.clearTimeout(timer);
  }, [activeSlug]);

  const categoryConfig = CATEGORIES.find((c) => c.slug === activeSlug);

  const filteredProducts = useMemo(() => {
    const base =
      activeSlug === "all"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === activeSlug);

    const savedFiltered = savedOnly
      ? base.filter((p) => wishlist.includes(p.id))
      : base;

    const q = searchQuery.trim().toLowerCase();
    const searched = q
      ? savedFiltered.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q)
        )
      : savedFiltered;

    const sized = selectedSizeFilter
      ? searched.filter((p) => p.sizes.includes(selectedSizeFilter))
      : searched;

    const vibed = selectedVibe
      ? sized.filter((p) => p.vibes?.includes(selectedVibe))
      : sized;

    const sorted = [...vibed];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount-desc") {
      sorted.sort(
        (a, b) =>
          getDiscountPercent(b.price, b.mrp) - getDiscountPercent(a.price, a.mrp)
      );
    }
    return sorted;
  }, [activeSlug, savedOnly, wishlist, searchQuery, selectedSizeFilter, selectedVibe, sortBy]);

  if (category && !VALID_CATEGORY_SLUGS.has(category)) {
    return <Navigate to="/categories" replace />;
  }

  const handleAddConfirm = (product: Product, size: string) => {
    const res = addToBag(product.id, size, 1);
    if (res.ok) {
      toast.success("Added to bag.", {
        description: `${product.name} (${size})`,
      });
    }
  };

  const handleCardAdd = (product: Product) => {
    const isOneSize =
      product.sizes.length === 1 && product.sizes[0].toLowerCase() === "one size";
    if (isOneSize) {
      handleAddConfirm(product, product.sizes[0]);
    } else {
      setSheetProduct(product);
    }
  };

  return (
    <AppShell>
      {/* Blended full-bleed category banner (Peak Design × Glossier seamless fade) */}
      {categoryConfig && (
        <section
          aria-label={`${categoryConfig.title} collection`}
          className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
        >
          {activeSlug !== "all" ? (
            <div className="relative min-h-[260px] w-full sm:min-h-[320px] lg:min-h-[360px]">
              {/* Full-bleed image pinned to right & fading smoothly into #F7F6F2 */}
              <div className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-[65%] lg:w-[58%]">
                <img
                  src={categoryConfig.bannerImage ?? categoryConfig.heroImage}
                  alt={categoryConfig.bannerAlt ?? categoryConfig.heroAlt}
                  className={`h-full w-full object-cover ${
                    categoryConfig.bannerPosition ??
                    categoryConfig.heroPosition ??
                    "object-center"
                  }`}
                />
                {/* Soft left edge fade so image melts seamlessly into canvas (no hard edge!) */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#F7F6F2] via-[#F7F6F2]/65 to-transparent sm:via-[#F7F6F2]/35"
                />
                {/* Subtle mobile vertical fade for effortless text readability */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#F7F6F2] via-[#F7F6F2]/30 to-transparent sm:hidden"
                />
              </div>

              <div className="relative z-10 mx-auto flex min-h-[260px] max-w-7xl items-end px-4 py-8 sm:min-h-[320px] sm:items-center sm:px-6 lg:min-h-[360px] lg:px-8">
                <div className="max-w-lg border-l border-[var(--text-primary)]/40 pl-5 sm:pl-6">
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                    {categoryConfig.eyebrow}
                  </span>
                  <h1 className="mt-2 font-display text-5xl leading-none tracking-[-0.03em] text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
                    {categoryConfig.title}
                  </h1>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-primary)]/80 sm:text-base">
                    {categoryConfig.description}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
              <div className="border-l border-[var(--text-primary)]/35 pl-5">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                  {categoryConfig.eyebrow}
                </span>
                <h1 className="mt-2 font-display text-5xl leading-none tracking-[-0.03em] sm:text-6xl lg:text-7xl">
                  {categoryConfig.title}
                </h1>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {categoryConfig.description}
                </p>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

        <div id="catalogue" className="scroll-mt-20 space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <nav
              aria-label="Product categories"
              className="flex gap-2 overflow-x-auto pb-1"
            >
              {CATEGORIES.map((cat) => {
                const active = cat.slug === activeSlug;
                const to = cat.slug === "all" ? "/shop" : `/c/${cat.slug}`;
                return (
                  <Link
                    key={cat.slug}
                    to={to}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 shrink-0 items-center border px-4 text-sm font-medium transition-colors ${
                      active
                        ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                    }`}
                  >
                    {cat.label}
                  </Link>
                );
              })}
              <button
                type="button"
                aria-pressed={savedOnly}
                onClick={() => setSavedOnly((v) => !v)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 border px-4 text-sm font-medium transition-colors ${
                  savedOnly
                    ? "border-[var(--text-primary)] bg-[var(--accent-lime)] text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${savedOnly ? "fill-[#191919]" : ""}`}
                  aria-hidden="true"
                />
                Saved ({wishlist.length})
              </button>
            </nav>

            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <label htmlFor="product-search" className="sr-only">
                Search by name or brand
              </label>
              <input
                id="product-search"
                name="search"
                type="search"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or brand..."
                className="min-h-11 w-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-9 text-sm text-[var(--text-primary)] focus:border-[var(--text-primary)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Shop by vibe filter row */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Shop by vibe:
            </span>
            <button
              type="button"
              aria-pressed={selectedVibe === null}
              onClick={() => setSelectedVibe(null)}
              className={`min-h-9 border px-3 text-xs font-medium transition-colors ${
                selectedVibe === null
                  ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
              }`}
            >
              All vibes
            </button>
            {VIBE_OPTIONS.map((vibe) => {
              const active = selectedVibe === vibe.value;
              return (
                <button
                  key={vibe.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedVibe(active ? null : vibe.value)}
                  className={`min-h-9 border px-3 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--text-primary)] bg-[var(--accent-lime)] text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                  }`}
                >
                  {vibe.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Size:
            </span>
            <button
              type="button"
              aria-pressed={selectedSizeFilter === null}
              onClick={() => setSelectedSizeFilter(null)}
              className={`min-h-9 border px-3 text-xs font-medium transition-colors ${
                selectedSizeFilter === null
                  ? "border-[var(--text-primary)] bg-[var(--accent-lime)] text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
              }`}
            >
              All
            </button>
            {ALL_SIZE_FILTERS.map((sz) => {
              const active = selectedSizeFilter === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSizeFilter(active ? null : sz)}
                  className={`min-h-9 border px-3 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--text-primary)] bg-[var(--accent-lime)] text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span
              className="text-xs text-[var(--text-secondary)] tabular-nums"
              aria-live="polite"
            >
              {filteredProducts.length} item
              {filteredProducts.length === 1 ? "" : "s"}
            </span>
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              name="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-11 border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--text-primary)]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount-desc">Discount: High to Low</option>
            </select>
          </div>
        </div>

        <section className="mt-6" aria-label="Products">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <ProductSkeleton key={idx} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-16 text-center">
              <p className="font-display text-3xl text-[var(--text-primary)]">
                Nothing in this size
              </p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Nothing matches these filters. Try removing a few.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSizeFilter(null);
                  setSelectedVibe(null);
                  setSearchQuery("");
                  setSavedOnly(false);
                  setSortBy("featured");
                }}
                className="mt-5 inline-flex min-h-11 items-center justify-center bg-[var(--text-primary)] px-6 text-sm font-semibold text-white hover:bg-black"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddClick={handleCardAdd}
                  isSaved={wishlist.includes(product.id)}
                  onToggleSave={(id) => {
                    const nowSaved = toggleWishlist(id);
                    toast(
                      nowSaved ? "Saved to wishlist." : "Removed from wishlist."
                    );
                  }}
                  eager={index < 4}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <VariantSheet
        product={sheetProduct}
        onClose={() => setSheetProduct(null)}
        onConfirm={handleAddConfirm}
      />
    </AppShell>
  );
}
