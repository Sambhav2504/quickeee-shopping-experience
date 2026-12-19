import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useShoppingStore } from "../store/shoppingStore";
import { computePricing } from "../utils/pricing";
import { PRODUCTS } from "../data/products";

const PORTAL_DURATION_MS = 640;

export function HomePage() {
  const navigate = useNavigate();
  const cart = useShoppingStore((s) => s.cart);
  const { itemCount } = computePricing(cart, PRODUCTS, null);

  const [entering, setEntering] = useState(false);
  const enteringRef = useRef(false);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const handleExplore = () => {
    if (enteringRef.current) return;
    if (prefersReducedMotion) {
      navigate("/categories");
      return;
    }

    enteringRef.current = true;
    setEntering(true);
    // Navigate at the exact moment the #F7F6F2 iris wipe covers 100% of the screen (zero flash/cut).
    window.setTimeout(() => {
      navigate("/categories");
    }, PORTAL_DURATION_MS);
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-[#191919] text-white">
      {/* Background looping fashion video (with static campaign poster fallback & reduced-motion guard) */}
      {prefersReducedMotion ? (
        <img
          src="/hero/intro-campaign.webp"
          alt="Two models standing back to back in oversized grey and pinstripe beige blazers under golden editorial light"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/hero/intro-campaign.webp"
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out ${
            entering ? "scale-[1.12]" : "scale-100"
          }`}
        >
          <source src="/hero/intro-loop.mp4" type="video/mp4" />
        </video>
      )}

      {/* Subtle cinematic directional scrim for crisp white typography readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-black/20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/35"
      />

      {/* Seamless portal wipe to #F7F6F2 triggered on Explore */}
      {entering && (
        <>
          <div
            aria-hidden="true"
            className="animate-portal-ring pointer-events-none fixed left-1/2 top-1/2 z-40 h-[70vmax] w-[70vmax] rounded-full border-[3px] border-[var(--accent-lime)]"
          />
          <div
            aria-hidden="true"
            className="animate-portal-wipe pointer-events-none fixed inset-0 z-50 bg-[#F7F6F2]"
          />
        </>
      )}

      {/* Floating transparent top chrome — NO white bar on the first screen */}
      <header
        className={`relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 transition-opacity duration-200 sm:px-6 lg:px-8 ${
          entering ? "opacity-0" : "opacity-100"
        }`}
      >
        <Link
          to="/"
          aria-label="Quickeee home"
          className="font-display text-3xl leading-none tracking-tight text-white no-underline sm:text-4xl"
        >
          Quickeee
        </Link>

        <Link
          to="/bag"
          aria-label={`Bag with ${itemCount} item${itemCount === 1 ? "" : "s"}`}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/40 bg-black/25 px-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#191919]"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Bag</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-lime)] px-1.5 text-[11px] font-bold tabular-nums text-[#191919]">
            {itemCount}
          </span>
        </Link>
      </header>

      {/* Main full-screen editorial hero */}
      <main
        className={`relative z-20 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 transition-all duration-300 sm:px-6 lg:px-8 ${
          entering ? "-translate-y-4 opacity-0" : "opacity-100"
        }`}
      >
        <div className="max-w-2xl border-l border-white/45 pl-5 sm:pl-8">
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

          <div className="mt-8">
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
          </div>
        </div>
      </main>

      {/* Exact footer anchored cleanly inside the fixed first screen */}
      <footer
        className={`relative z-20 border-t border-white/15 py-4 text-center transition-opacity duration-200 ${
          entering ? "opacity-0" : "opacity-100"
        }`}
      >
        <p className="text-xs tracking-wide text-white/85">
          Made with ❤ by Sambhav Kumath
        </p>
      </footer>
    </div>
  );
}
