# Engineering Decisions Log

## Stage 2 — Scaffold & P0 Core Logic (2026-12-19)

- **Minimal dependency set with exact pinning:** Installed only `react`, `react-dom`, `react-router-dom`, `zustand`, `lucide-react`, `sonner`, plus Vite/TypeScript/Tailwind/Vitest dev tools with `--save-exact`. Skipped React Hook Form and Zod because controlled form state backed by our pure, unit-tested `validation.ts` module is simpler to explain and debug.
- **Pure pricing engine with locked business rules:** Implemented `src/utils/pricing.ts` with integer rupees, `Intl.NumberFormat("en-IN")`, strictly `subtotal > 999` free delivery (`₹999` pays `₹49`, remaining = `1000 - subtotal`), delivery decided before coupon discount, percentage coupons floored (`Math.floor`) and capped, COD strictly `< ₹5,000` on final payable, and variant-merge quantity clamping at 10.
- **Safe LocalStorage persistence:** Versioned keys (`quickeee:v1:cart`, `coupon`, `address`, `lastOrder`) hydrate defensively—dropping unknown product IDs, invalid sizes, or malformed JSON—and never store computed totals or sensitive payment fields (card numbers, CVV, UPI IDs).
- **Asset-first sequencing:** Stage 2 uses placeholder `/images/products/*.webp` paths in the seed catalog strictly to test pricing/state invariants. Real Unsplash/Pexels photography will be sourced, downloaded as WebP, verified, and mapped to product names in the Stage 3 asset pass.
