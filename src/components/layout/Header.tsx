import { Link, useLocation } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useShoppingStore } from "../../store/shoppingStore";
import { computePricing } from "../../utils/pricing";
import { PRODUCTS } from "../../data/products";

export function Header() {
  const cart = useShoppingStore((s) => s.cart);
  const { itemCount } = computePricing(cart, PRODUCTS, null);
  const location = useLocation();
  const isShopActive =
    location.pathname === "/categories" ||
    location.pathname === "/shop" ||
    location.pathname.startsWith("/c/");
  const isBagActive = location.pathname === "/bag";

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="font-display text-3xl leading-none tracking-tight text-[var(--text-primary)] no-underline"
          aria-label="Quickeee home"
        >
          Quickeee
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-4">
          <Link
            to="/categories"
            className={`inline-flex min-h-11 items-center px-3 text-sm font-medium transition-colors ${
              isShopActive
                ? "text-[var(--text-primary)] underline underline-offset-4 decoration-2"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Shop
          </Link>

          <Link
            to="/bag"
            aria-label={`Bag with ${itemCount} item${itemCount === 1 ? "" : "s"}`}
            className={`relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors ${
              isBagActive
                ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-white"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
            }`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                isBagActive
                  ? "bg-[var(--accent-lime)] text-[var(--text-primary)]"
                  : itemCount > 0
                  ? "bg-[var(--accent-lime)] text-[var(--text-primary)]"
                  : "bg-[var(--border-subtle)] text-[var(--text-primary)]"
              }`}
              data-testid="header-bag-count"
            >
              {itemCount}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
