import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

type AppShellProps = {
  children: ReactNode;
  bottomPaddingClass?: string;
};

export function AppShell({ children, bottomPaddingClass = "" }: AppShellProps) {
  return (
    <div className={`flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] ${bottomPaddingClass}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-[var(--text-primary)] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
