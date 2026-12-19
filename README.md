# Quickeee — Fashion Quick-Commerce Prototype

A responsive 5-screen fashion quick-commerce shopping flow built for the Quickeee engineering assignment.

- **Repository:** https://github.com/Sambhav2504/quickeee-shopping-experience
- **Live demo:** **https://quickeee-shopping-experience.vercel.app**
- **Demo video(Desktop):** **https://drive.google.com/file/d/1igOdYv2yD9HLJ7HgEkyJ7SQO8DFB-96O/view?usp=drive_link**
- **Demo video(Mobile):** **https://drive.google.com/file/d/14SJSp1vEcgPv_tOX5tWEyUWs8EH7D7ue/view?usp=sharing**

---

## What it does

- **Full-bleed campaign entry (`/`)** — Loops a lightweight 1080p urban streetwear video (2.78 MB) with a static poster fallback and `prefers-reduced-motion` guard. Clicking **Explore collection** plays a quick iris wipe directly into **`/categories`**.
- **Curated departments (`/categories`) & reusable listing (`/shop`, `/c/:category`)** — 16 products across 5 categories (*Tees, Sneakers, Caps, Bottoms, Outerwear*). Every card defaults to a product-only crop and swaps to the full on-model shot of the exact same photo on hover (desktop) or tap / **On model** toggle (touch). Includes search by name or brand, size filter, **Shop by vibe** (`street`, `minimal`, `party`, `everyday`), sorting, saved wishlist filter, skeleton loading, and empty states.
- **Bag (`/bag`)** — Quantity edit (`1–10`), size change with automatic line merging, remove with 5-second **Undo** toast, **Move to wishlist**, dynamic free-delivery progress bar, **You're saving ₹X** highlight, informational **Try Before You Buy** toggle (zero pricing impact), and **Complete the Fit** suggestions when the subtotal is `₹999` or below.
- **Coupons (`/coupons`)** — 5 active + 1 expired mock coupon (`FESTIVE300`), split into Available / Unavailable with shortfall reasons, **Best offer** tag, manual code input (case-insensitive, trimmed), one-click **Copy**, and expandable terms. Coupons re-validate automatically after every bag change.
- **Checkout & mock payment (`/checkout`)** — Saved address with add/edit modal and strict Indian mobile/pincode validation, mock delivery slot picker, UPI (apps + custom ID), Card (auto-grouping + network detection without Luhn check), searchable Netbanking list, and COD (disabled at `₹5,000+`). Sticky order summary on mobile with extra bottom padding so the footer is never covered.
- **Order success (`/success`)** — Renders strictly from the saved order snapshot (survives browser refresh), shows Order ID (`QKE` + 6 alphanumerics), IST timestamp, mock ~60-min ETA, itemized breakdown, `.txt` receipt download, and print stylesheet. **Continue shopping** clears cart, coupon, and snapshot.

---

## Stack & why

| Choice | Reason |
|---|---|
| **React 19 + TypeScript (strict)** | Clean component boundaries, no `any`, straightforward to walk through in a review call. |
| **Vite 8 + Tailwind CSS v4** | Fast local builds, CSS custom properties for the `#F7F6F2` / `#D8F05A` palette, minimal runtime overhead. |
| **React Router v7** | Real routes (`/`, `/categories`, `/shop`, `/c/:category`, `/bag`, `/coupons`, `/checkout`, `/success`) with proper browser Back/Forward history and `vercel.json` SPA rewrites. |
| **Zustand** | Tiny shared store for cart, coupon, addresses, wishlist, and order snapshot without Context boilerplate. |
| **Vitest** | Fast unit tests for pricing, validation, and LocalStorage sanitizers before any UI work. |
| **Lucide React + Sonner** | Lightweight icons and accessible toasts (including Undo on remove). |
| **Sharp (dev only)** | Resized, colour-graded, and converted all 32 verified Pexels product images to WebP locally so nothing relies on hotlinks. |

I intentionally skipped React Hook Form and Zod: for a single checkout address + payment form, controlled inputs backed by pure, unit-tested functions in `src/utils/validation.ts` were easier to read and explain line by line.

---

## Pricing rules & trade-offs

All money math lives in one pure module ([`src/utils/pricing.ts`](src/utils/pricing.ts)) using integer rupees formatted with `Intl.NumberFormat("en-IN")`. No component duplicates price calculations.

- **Free delivery:** Strictly `subtotal > 999`. An order of exactly **₹999 pays ₹49** (`Add ₹1 more for free delivery`); **₹1,000+ is free**.
- **Comparison basis:** Merchandise selling subtotal (after product discount, before coupon) drives both free-delivery progress and coupon minimum order.
- **Delivery before coupon (explicit trade-off):** Delivery eligibility is decided *before* applying the coupon. Example: a **₹1,100** subtotal with a **₹200** flat coupon still gets free delivery and pays **₹900**. In a production store, this choice would follow finance/margin policy.
- **Percentage coupons:** Floored (`Math.floor(subtotal * percent / 100)`), then capped by `maxDiscount`.
- **COD limit:** Allowed only when final payable (delivery included) is strictly `< ₹5,000`.
- **Line keys & merges:** Cart lines are keyed by `productId__size`. Changing a line's size to one already in the bag merges both lines and clamps quantity to `10`.
- **Try Before You Buy:** Stores `trySize` metadata only. Covered by a unit test proving it has zero effect on price, quantity, coupon eligibility, or delivery.

---

## Mock payment test values

No real payment gateway or backend is connected. Card numbers, CVVs, and UPI IDs are **never persisted** in LocalStorage or order snapshots.

- **UPI:** Any valid handle succeeds (e.g. `sambhav@okaxis`). **`fail@upi`** simulates a recoverable failure with **Retry** and **Try another method**.
- **Cards:** 16 digits starting with `4` (Visa), `5` (Mastercard), or `6` (RuPay), current or future `MM/YY`, 3-digit CVV, non-empty name. **Luhn check is intentionally omitted** so reviewers can type arbitrary test numbers.
- **Netbanking:** Pick any popular chip or search the bank list.
- **COD:** Disabled automatically when payable `>= ₹5,000` (try adding *Sculpt White Runner* at ₹5,299).

### Coupons to try

| Code | Offer | Min order | Status |
|---|---|---|---|
| `FIRST10` | 10% off, up to ₹150 | ₹499 | Active (till `2027-12-31`) |
| `QUICK100` | ₹100 off | ₹699 | Active (till `2027-12-31`) |
| `FIT15` | 15% off, up to ₹300 | ₹999 | Active (till `2027-12-31`) |
| `WELCOME200` | ₹200 off | ₹1,499 | Active (till `2027-12-31`) |
| `DROP20` | 20% off, up to ₹500 | ₹2,499 | Active (till `2027-12-31`) |
| `FESTIVE300` | ₹300 off | ₹1,799 | Expired (`2026-12-15`) |

---

## State & persistence

Versioned LocalStorage keys (safe-parsed via pure sanitizers in [`src/utils/storage.ts`](src/utils/storage.ts)):

- `quickeee:v1:cart` — drops unknown `productId`, invalid sizes, clamps qty `1..10`, clears malformed JSON safely
- `quickeee:v1:coupon` — revalidated on hydration and after every cart mutation
- `quickeee:v1:address` — saved mock delivery addresses
- `quickeee:v1:wishlist` — saved product IDs
- `quickeee:v1:lastOrder` — immutable order snapshot powering `/success`
- `quickeee:v1:lastPaymentMethod` — method *type only* (`upi` / `card` / `netbanking` / `cod`)

Computed totals are **never stored** — always derived from `cart` + active `coupon`.

---

## Screenshots

### Campaign Home & Categories (Desktop)
| Home (`/`) | Categories (`/categories`) |
|---|---|
| ![Home](docs/screenshots/home-desktop.png) | ![Categories](docs/screenshots/categories-desktop.png) |

### Core 5-Screen Flow (Desktop `1440×900`)
| Listing (`/shop`) | Bag (`/bag`) | Coupons (`/coupons`) |
|---|---|---|
| ![Listing desktop](docs/screenshots/listing-desktop.png) | ![Bag desktop](docs/screenshots/bag-desktop.png) | ![Coupons desktop](docs/screenshots/coupons-desktop.png) |

| Checkout (`/checkout`) | Success (`/success`) |
|---|---|
| ![Checkout desktop](docs/screenshots/checkout-desktop.png) | ![Success desktop](docs/screenshots/success-desktop.png) |

### Responsive Mobile (`360×740`)
| Listing | Bag | Coupons | Checkout | Success |
|---|---|---|---|---|
| ![Listing mobile](docs/screenshots/listing-mobile.png) | ![Bag mobile](docs/screenshots/bag-mobile.png) | ![Coupons mobile](docs/screenshots/coupons-mobile.png) | ![Checkout mobile](docs/screenshots/checkout-mobile.png) | ![Success mobile](docs/screenshots/success-mobile.png) |

---

## Run locally

```bash
git clone https://github.com/Sambhav2504/quickeee-shopping-experience.git
cd quickeee-shopping-experience
npm install
npm run dev
```

Useful scripts:

```bash
npm test          # Vitest unit tests (28 tests: pricing, validation, storage sanitizers)
npm run typecheck # Strict TypeScript check
npm run build     # Production build into dist/
npm run preview   # Preview production build locally
```

---

## Known limitations & what's next

- All catalogue data, delivery slots, addresses, and payment processing are mocked on the client.
- Image provenance and Pexels licensing for all 32 product WebPs + hero assets are documented in [`docs/ASSETS.md`](docs/ASSETS.md).
- Engineering decisions across each build stage are recorded in [`docs/DECISIONS.md`](docs/DECISIONS.md) and [`docs/THOUGHT_PROCESS.md`](docs/THOUGHT_PROCESS.md).
- With a real backend, the next steps would be server-side cart/coupon validation, real payment webhooks with idempotency keys, pincode serviceability lookup, and real-time order tracking.

---

Made with ❤ by Sambhav Kumath
