import { useEffect, useState } from "react";

const INTRO_SESSION_KEY = "quickeee:v1:introSeen";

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

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // ignore sessionStorage restrictions
    }
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-overlay-title"
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#191919] text-[#F7F6F2]"
    >
      {/* Full-bleed edge-to-edge editorial poster (Cometeer-inspired atmosphere) */}
      <img
        src="/products/out-cocoa-hoodie-lifestyle.webp"
        alt="Model wearing heavyweight cocoa oversized hoodie in minimalist studio"
        className="animate-slow-zoom absolute inset-0 h-full w-full object-cover object-center opacity-75 motion-reduce:animate-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/35 to-black/70"
      />

      {/* Top minimal chrome */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <span className="font-display text-3xl leading-none tracking-tight text-white">
          Quickeee
        </span>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex min-h-10 items-center rounded-full border border-white/50 bg-black/25 px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#191919]"
        >
          Skip
        </button>
      </div>

      {/* Centered cinematic editorial headline + dual pill CTAs */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 text-center">
        <span className="mb-4 inline-block text-[11px] font-semibold uppercase tracking-[0.22em] text-white/90">
          New Season Editorial Drop
        </span>
        <h2
          id="intro-overlay-title"
          className="font-display text-5xl leading-[0.95] tracking-[-0.03em] text-white sm:text-7xl lg:text-[6rem]"
        >
          Your plans. Your fit.
          <br />
          <em className="italic font-normal">Your rules.</em>
        </h2>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
          Curated streetwear staples in muted studio tones — delivered fast with
          transparent pricing and easy size edits.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--accent-lime)] px-8 text-xs font-semibold uppercase tracking-[0.14em] text-[#191919] transition-colors hover:bg-[var(--accent-lime-hover)]"
          >
            Explore collection
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/60 bg-black/20 px-7 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#191919]"
          >
            Skip intro
          </button>
        </div>
      </div>

      {/* Footer always visible inside overlay */}
      <footer className="relative z-10 border-t border-white/15 py-4 text-center">
        <p className="text-xs tracking-wide text-white/80">
          Made with ❤ by Sambhav Kumath
        </p>
      </footer>
    </div>
  );
}
