import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";

const PORTAL_DURATION_MS = 780;

export function HomePage() {
  const navigate = useNavigate();
  const [entering, setEntering] = useState(false);
  const enteringRef = useRef(false);

  const handleExplore = () => {
    if (enteringRef.current) return;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      navigate("/categories");
      return;
    }

    enteringRef.current = true;
    setEntering(true);
    window.setTimeout(() => {
      navigate("/categories");
    }, PORTAL_DURATION_MS);
  };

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
        {/* Full-bleed campaign hero — real scrollable page */}
        <section
          aria-label="Campaign hero"
          className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col justify-center overflow-hidden bg-[#191919] text-white"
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

          <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center px-4 py-14 sm:px-6 lg:px-8">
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
              </div>
            </div>
          </div>
        </section>

        {/* Minimal editorial value strip */}
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 text-center text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-secondary)] sm:grid-cols-4 sm:px-6 lg:px-8">
            <span>Free delivery above ₹999</span>
            <span>60-min mock delivery</span>
            <span>Easy size edits in bag</span>
            <span>Try Before You Buy demo</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
