import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";

const INTRO_SESSION_KEY = "quickeee:v1:introSeen";
const PORTAL_DURATION_MS = 880;

function shouldShowIntro(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== "1";
  } catch {
    return false;
  }
}

export function IntroOverlay() {
  const [visible, setVisible] = useState<boolean>(() => shouldShowIntro());
  const [entering, setEntering] = useState(false);
  const enteringRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  const markSeen = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore sessionStorage restrictions
    }
  };

  // Instant dismiss for Skip button / Escape key
  const skipNow = useCallback(() => {
    markSeen();
    setVisible(false);
  }, []);

  // Cinematic "step into a new world" portal transition for Explore & scroll
  const enterStore = useCallback(() => {
    if (enteringRef.current) return;
    enteringRef.current = true;
    markSeen();
    setEntering(true);
    window.setTimeout(() => {
      setVisible(false);
    }, PORTAL_DURATION_MS);
  }, []);

  // Lock body scroll only while the intro is visible, and turn wheel/swipe/keys into "enter"
  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        skipNow();
      } else if (
        e.key === "ArrowDown" ||
        e.key === "PageDown" ||
        e.key === " "
      ) {
        e.preventDefault();
        enterStore();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 20) {
        enterStore();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      if (touchStartYRef.current - currentY > 36) {
        enterStore();
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [visible, skipNow, enterStore]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-overlay-title"
      className={`fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#191919] text-[#F7F6F2] ${
        entering ? "animate-portal-overlay pointer-events-none" : ""
      }`}
    >
      {/* Full-bleed landscape fashion campaign photo (KATRIN BOLOVTSOVA, Pexels 4646886) */}
      <img
        src="/hero/intro-campaign.webp"
        alt="Two models standing back to back in oversized grey and pinstripe beige blazers under golden editorial light"
        className={`absolute inset-0 h-full w-full object-cover object-[68%_center] motion-reduce:animate-none sm:object-center ${
          entering ? "animate-portal-image" : "animate-slow-zoom"
        }`}
      />

      {/* Directional gradient scrim: deep calm left side for crisp serif copy, open sunlit right side for models */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/15"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30"
      />

      {/* Expanding portal ring & light bloom triggered on Explore / Scroll */}
      {entering && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-[70vmax] w-[70vmax] rounded-full border-[3px] border-[var(--accent-lime)] bg-[radial-gradient(circle,rgba(247,246,242,0.92)_0%,rgba(216,240,90,0.35)_52%,rgba(216,240,90,0)_74%)] animate-portal-ring"
        />
      )}

      {/* Top minimal chrome */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 transition-all duration-300 sm:px-6 lg:px-8 ${
          entering ? "-translate-y-4 opacity-0" : "opacity-100"
        }`}
      >
        <span className="font-display text-3xl leading-none tracking-tight text-white">
          Quickeee
        </span>
        <button
          type="button"
          onClick={skipNow}
          className="inline-flex min-h-10 items-center rounded-full border border-white/55 bg-black/25 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#191919]"
        >
          Skip
        </button>
      </div>

      {/* Left-aligned luxury editorial copy block sitting inside the photo's warm shadow */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
          entering ? "-translate-y-6 scale-[0.98] opacity-0" : "opacity-100"
        }`}
      >
        <div className="max-w-2xl border-l border-white/40 pl-5 sm:pl-8">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-white/90">
            New Season Campaign • Quick Drop
          </span>
          <h2
            id="intro-overlay-title"
            className="mt-4 font-display text-5xl leading-[0.94] tracking-[-0.03em] text-white sm:text-7xl lg:text-[6rem]"
          >
            Your plans.
            <br />
            Your fit.
            <br />
            <em className="italic font-normal text-white">Your rules.</em>
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">
            Curated streetwear staples in warm studio tones — delivered fast
            with transparent pricing and effortless size edits.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={enterStore}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--accent-lime)] px-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#191919] transition-all hover:bg-[var(--accent-lime-hover)] hover:scale-[1.02]"
            >
              <span>Explore collection</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={skipNow}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/60 bg-black/20 px-7 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#191919]"
            >
              Skip intro
            </button>
          </div>
        </div>
      </div>

      {/* Bottom scroll cue + exact footer */}
      <div
        className={`relative z-10 flex flex-col items-center gap-3 transition-opacity duration-200 ${
          entering ? "opacity-0" : "opacity-100"
        }`}
      >
        <button
          type="button"
          onClick={enterStore}
          className="animate-scroll-cue inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white/85 hover:text-white"
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Scroll or click Explore</span>
        </button>
        <footer className="w-full border-t border-white/15 py-4 text-center">
          <p className="text-xs tracking-wide text-white/80">
            Made with ❤ by Sambhav Kumath
          </p>
        </footer>
      </div>
    </div>
  );
}
