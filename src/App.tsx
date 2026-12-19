import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { ListingPage } from "./pages/ListingPage";
import { BagPage } from "./pages/BagPage";
import { CouponsPage } from "./pages/CouponsPage";
import { AppShell } from "./components/layout/AppShell";

function ComingNext({ label }: { label: string }) {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-4xl">{label}</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Building next in Stage 3.
        </p>
      </div>
    </AppShell>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<ListingPage />} />
        <Route path="/c/:category" element={<ListingPage />} />
        <Route path="/bag" element={<BagPage />} />
        <Route path="/coupons" element={<CouponsPage />} />
        <Route path="/checkout" element={<ComingNext label="Checkout" />} />
        <Route path="/success" element={<ComingNext label="Order Success" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="bottom-center" richColors={false} />
    </>
  );
}
