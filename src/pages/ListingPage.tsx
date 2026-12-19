import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AppShell } from "../components/layout/AppShell";
import { ProductCard } from "../components/products/ProductCard";
import { ProductSkeleton } from "../components/products/ProductSkeleton";
import { VariantSheet } from "../components/products/VariantSheet";
import { CATEGORIES, VALID_CATEGORY_SLUGS } from "../data/categories";
import { PRODUCTS } from "../data/products";
import { useShoppingStore } from "../store/shoppingStore";
import type { Product, SortOption } from "../types/shopping";
import { getDiscountPercent } from "../utils/pricing";

const ALL_SIZE_FILTERS = ["S", "M", "L", "XL", "UK 8", "UK 9", "30", "32", "One size"];

export function ListingPage() {
  const { category } = useParams<{ category?: string }>();
  const activeSlug = category ?? "all";

  const addToBag = useShoppingStore((s) => s.addToBag);

  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<string | null>(null);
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

    const sized = selectedSizeFilter
      ? base.filter((p) => p.sizes.includes(selectedSizeFilter))
      : base;

    const sorted = [...sized];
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
  }, [activeSlug, selectedSizeFilter, sortBy]);

  if (category && !VALID_CATEGORY_SLUGS.has(category)) {
    return <Navigate to="/" replace />;
  }

  const handleAddConfirm = (product: Product, size: string) => {
    const res = addToBag(product.id, size, 1);
    if (res.ok) {
      toast.success("Bag mein aa gaya.", {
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
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="border-b border-[var(--border-subtle)] pb-6">
          <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">
            {categoryConfig?.title ?? "The Edit"}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)] sm:text-base">
            {categoryConfig?.description}
          </p>

          <nav
            aria-label="Product categories"
            className="mt-5 flex gap-2 overflow-x-auto pb-1"
          >
            {CATEGORIES.map((cat) => {
              const active = cat.slug === activeSlug;
              const to = cat.slug === "all" ? "/" : `/c/${cat.slug}`;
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
          </nav>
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
                Is vibe mein kuch nahi mila. Filters thode kam karo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSizeFilter(null);
                  setSortBy("featured");
                }}
                className="mt-5 inline-flex min-h-11 items-center justify-center bg-[var(--text-primary)] px-6 text-sm font-semibold text-white hover:bg-black"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddClick={handleCardAdd}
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
