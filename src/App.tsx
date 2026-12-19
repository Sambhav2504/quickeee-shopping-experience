import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { HomePage } from "./pages/HomePage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { ListingPage } from "./pages/ListingPage";
import { BagPage } from "./pages/BagPage";
import { CouponsPage } from "./pages/CouponsPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { SuccessPage } from "./pages/SuccessPage";

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/shop" element={<ListingPage />} />
        <Route path="/c/:category" element={<ListingPage />} />
        <Route path="/bag" element={<BagPage />} />
        <Route path="/coupons" element={<CouponsPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="bottom-center" richColors={false} />
    </>
  );
}
