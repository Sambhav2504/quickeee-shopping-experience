import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AppShell } from "../components/layout/AppShell";
import { CATEGORIES } from "../data/categories";
import { PRODUCTS } from "../data/products";

export function CategoriesPage() {
  const categoryCards = CATEGORIES.filter((c) => c.slug !== "all").map((cat) => {
    const count = PRODUCTS.filter((p) => p.category === cat.slug).length;
    return {
      slug: cat.slug,
      to: `/c/${cat.slug}`,
      title: cat.title,
      countLabel: `${count} piece${count === 1 ? "" : "s"}`,
      image: cat.heroImage,
      alt: cat.heroAlt,
      position: cat.heroPosition ?? "object-center",
      description: cat.description,
    };
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block bg-[var(--accent-lime)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]">
              Curated departments
            </span>
            <h1 className="mt-3 font-display text-5xl leading-none tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              Shop by <em className="italic font-normal">category.</em>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Pick a department to explore tailored silhouettes, clean neutrals,
              and quick-drop staples.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)] underline underline-offset-8 decoration-1 transition-opacity hover:opacity-70"
          >
            View all {PRODUCTS.length} pieces
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 lg:gap-y-12">
          {categoryCards.map((cat) => (
            <Link
              key={cat.slug}
              to={cat.to}
              className="group flex flex-col text-left no-underline"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECEAE3]">
                <img
                  src={cat.image}
                  alt={cat.alt}
                  loading="eager"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none ${cat.position}`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-white sm:p-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85">
                      {cat.countLabel}
                    </p>
                    <h2 className="mt-0.5 font-display text-3xl leading-none tracking-tight sm:text-4xl">
                      {cat.title}
                    </h2>
                  </div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-lime)] text-[var(--text-primary)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}

          {/* Balanced 6th card: All pieces */}
          <Link
            to="/shop"
            className="group flex aspect-[4/5] flex-col justify-between border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--text-primary)] sm:p-8"
          >
            <div>
              <span className="inline-block bg-[var(--accent-lime)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]">
                Complete edit
              </span>
              <h2 className="mt-4 font-display text-3xl leading-[0.95] tracking-[-0.02em] sm:text-5xl">
                Explore all <em className="italic font-normal">{PRODUCTS.length}</em> pieces.
              </h2>
              <p className="mt-3 hidden text-sm leading-relaxed text-[var(--text-secondary)] sm:block">
                Filter by vibe, size, price, or discount — and unlock free
                delivery above ₹999.
              </p>
            </div>
            <span className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[var(--text-primary)] px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors group-hover:bg-black sm:px-6">
              Shop all
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
