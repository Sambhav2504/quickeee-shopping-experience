import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { ShopTheLook } from "../components/discovery/ShopTheLook";
import { VariantSheet } from "../components/products/VariantSheet";
import { CATEGORIES } from "../data/categories";
import { PRODUCTS } from "../data/products";
import { useShoppingStore } from "../store/shoppingStore";
import type { Product } from "../types/shopping";

const PORTAL_DURATION_MS = 780;

export function HomePage() {
  const navigate = useNavigate();
  const addToBag = useShoppingStore((s) => s.addToBag);

  const [entering, setEntering] = useState(false);
  const enteringRef = useRef(false);
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);

  const handleExplore = () => {
    if (enteringRef.current) return;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      navigate("/shop");
      return;
    }

    enteringRef.current = true;
    setEntering(true);
    window.setTimeout(() => {
      navigate("/shop");
    }, PORTAL_DURATION_MS);
  };

  const handleAddConfirm = (product: Product, size: string) => {
    const res = addToBag(product.id, size, 1);
    if (res.ok) {
      toast.success("Added to bag.", {
        description: `${product.name} (${size})`,
      });
    }
  };

  const handleLookSelect = (product: Product) => {
    const isOneSize =
      product.sizes.length === 1 && product.sizes[0].toLowerCase() === "one size";
    if (isOneSize) {
      handleAddConfirm(product, product.sizes[0]);
    } else {
      setSheetProduct(product);
    }
  };

  // Real category cards (5 categories + 1 "All pieces" card for a balanced 3×2 editorial grid)
  const categoryCards = CATEGORIES.filter((c) => c.slug !== "all").map((cat) => {
    const count = PRODUCTS.filter((p) => p.category === cat.slug).length;
    return {
      slug: cat.slug,
      to: `/c/${cat.slug}`,
      title: cat.title,
      countLabel: `${count} piece${count === 1 ? "" : "s"}`,
      image: cat.heroImage,
      alt: cat.heroAlt,
      tagline: cat.description,
    };
  });

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-[var(--text-primary)] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main content
      </a>

      {/* Portal transition overlay — only fires when user clicks Explore */}
      {entering && (
        <div
          aria-hidden="true"
          className="animate-portal-overlay pointer-events-none fixed inset-0 z-50 overflow-hidden bg-[#191919]"
        >
          <img
            src="/hero/intro-campaign.webp"
            alt=""
            className="animate-portal-image absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="animate-portal-ring absolute left-1/2 top-1/2 h-[70vmax] w-[70vmax] rounded-full border-[3px] border-[var(--accent-lime)] bg-[radial-gradient(circle,rgba(247,246,242,0.95)_0%,rgba(216,240,90,0.38)_52%,rgba(216,240,90,0)_74%)]" />
        </div>
      )}

      <Header />

      <main id="main-content" className="flex-1">
        {/* Full-bleed campaign hero — real scrollable section */}
        <section
          aria-label="Campaign hero"
          className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col justify-between overflow-hidden bg-[#191919] text-white"
        >
          <img
            src="/hero/intro-campaign.webp"
            alt="Two models standing back to back in oversized grey and pinstripe beige blazers under golden editorial light"
            className="animate-slow-zoom absolute inset-0 h-full w-full object-cover object-[68%_center] motion-reduce:animate-none sm:object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/15"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-14 sm:px-6 lg:px-8">
            <div className="max-w-2xl border-l border-white/40 pl-5 sm:pl-8">
              <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-white/90">
                New Season Campaign • Quick Drop
              </span>
              <h1 className="mt-4 font-display text-5xl leading-[0.94] tracking-[-0.03em] text-white sm:text-7xl lg:text-[6.25rem]">
                Your plans.
                <br />
                Your fit.
                <br />
                <em className="italic font-normal text-white">Your rules.</em>
              </h1>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">
                Curated streetwear staples in warm studio tones — delivered fast
                with transparent pricing and effortless size edits.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExplore}
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent-lime)] px-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#191919] transition-all hover:scale-[1.02] hover:bg-[var(--accent-lime-hover)]"
                >
                  <span>Explore collection</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
                <a
                  href="#categories"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/60 bg-black/20 px-7 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#191919]"
                >
                  Browse categories
                </a>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex justify-center pb-6">
            <a
              href="#categories"
              className="animate-scroll-cue inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white/85 hover:text-white"
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Scroll to discover</span>
            </a>
          </div>
        </section>

        {/* Minimal editorial value strip */}
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 text-center text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)] sm:grid-cols-4 sm:px-6 lg:px-8">
            <span>Free delivery above ₹999</span>
            <span>60-min mock delivery</span>
            <span>Easy size edits in bag</span>
            <span>Try Before You Buy demo</span>
          </div>
        </div>

        {/* Visual Shop by Category grid */}
        <section
          id="categories"
          aria-labelledby="shop-by-category-heading"
          className="mx-auto max-w-7xl scroll-mt-16 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block bg-[var(--accent-lime)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]">
                Curated departments
              </span>
              <h2
                id="shop-by-category-heading"
                className="mt-3 font-display text-4xl leading-none tracking-[-0.02em] sm:text-6xl"
              >
                Shop by <em className="italic font-normal">category.</em>
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)] underline underline-offset-8 decoration-1 transition-opacity hover:opacity-70"
            >
              View all 16 pieces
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
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-white sm:p-5">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85">
                        {cat.countLabel}
                      </p>
                      <h3 className="mt-0.5 font-display text-3xl leading-none tracking-tight sm:text-4xl">
                        {cat.title}
                      </h3>
                    </div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent-lime)] text-[var(--text-primary)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}

            {/* 6th card: All pieces editorial CTA card for balanced 3×2 desktop grid */}
            <Link
              to="/shop"
              className="group flex aspect-[4/5] flex-col justify-between border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--text-primary)] sm:p-8"
            >
              <div>
                <span className="inline-block bg-[var(--accent-lime)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)]">
                  Complete edit
                </span>
                <h3 className="mt-4 font-display text-4xl leading-[0.95] tracking-[-0.02em] sm:text-5xl">
                  Explore all <em className="italic font-normal">16</em> pieces.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Filter by vibe, size, price, or discount — and unlock free
                  delivery above ₹999.
                </p>
              </div>
              <span className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[var(--text-primary)] px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors group-hover:bg-black">
                Shop all
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>

        {/* Shop the Look editorial feature */}
        <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
          <ShopTheLook products={PRODUCTS} onSelectProduct={handleLookSelect} />
        </div>
      </main>

      <Footer />

      <VariantSheet
        product={sheetProduct}
        onClose={() => setSheetProduct(null)}
        onConfirm={handleAddConfirm}
      />
    </div>
  );
}
