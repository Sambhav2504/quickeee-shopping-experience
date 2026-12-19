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
      className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <span className="font-display text-3xl leading-none tracking-tight">
          Quickeee
        </span>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex min-h-11 items-center border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
        >
          Skip
        </button>
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-4 py-4 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-8">
        <div className="space-y-5">
          <span className="inline-block bg-[var(--accent-lime)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]">
            New season editorial drop
          </span>
          <h2
            id="intro-overlay-title"
            className="font-display text-5xl leading-[0.95] tracking-tight sm:text-7xl lg:text-[5.5rem]"
          >
            Your plans.
            <br />
            Your fit.
            <br />
            Your rules.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Curated streetwear staples in muted studio tones — delivered fast
            with transparent pricing and easy size edits.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex min-h-12 items-center justify-center bg-[var(--accent-lime)] px-7 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-lime-hover)]"
            >
              Explore collection
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex min-h-12 items-center justify-center border border-[var(--text-primary)] px-6 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface)]"
            >
              Skip intro
            </button>
          </div>
        </div>

        <div className="mx-auto aspect-[4/5] w-full max-w-[300px] overflow-hidden border border-[var(--border-subtle)] bg-[#ECEAE3] sm:max-w-[380px] lg:max-w-[440px]">
          <img
            src="/products/out-cocoa-hoodie-lifestyle.webp"
            alt="Model wearing heavyweight cocoa oversized hoodie in minimalist studio"
            className="h-full w-full object-cover object-center"
          />
        </div>
      </div>

      <footer className="border-t border-[var(--border-subtle)] py-4 text-center">
        <p className="text-xs tracking-wide text-[var(--text-secondary)]">
          Made with ❤ by Sambhav Kumath
        </p>
      </footer>
    </div>
  );
}
