# Thought Process & Engineering Decisions

I wanted Quickeee to feel like a real, considered fashion storefront rather than a standard tutorial cart with a lime button slapped on top. Every choice below came from balancing visual restraint, strict business-logic correctness, and honest trade-offs within a tight deadline.

---

## 1. Visual direction & reference study

I used a warm light canvas (`#F7F6F2`), crisp white surfaces (`#FFFFFF`), dark charcoal text (`#191919`), `Instrument Serif` for display headings, and `DM Sans` for UI copy. Lime (`#D8F05A`) is used strictly as a background or highlight with dark text — never as small text on a light background.

I studied four live sites to see what actually separates premium ecommerce from generic templates (without copying their layouts, assets, or identity):

- **Cometeer:** Full-bleed opening atmosphere, crisp negative tracking on the display headline, and alternating energy between rich media and quiet canvas space. That shaped our fixed, frameless looping-video home screen (`/`).
- **Peak Design:** Vertical hairline rules framing editorial text blocks, italicized serif accent words, and clean blended category heroes.
- **Moda Operandi:** Zero outer card borders, zero box shadows, generous whitespace, and quiet metadata hierarchy (small wide-tracked uppercase brand, regular product name, understated price).
- **Glossier:** Sharp rectangular `0px` image corners, stacked top-left micro-badges (`BESTSELLER`, `ONLY 2 LEFT`), and uncluttered product presentation.

Where I deliberately pulled back: I dropped a hover `Quick add` bar after realizing it duplicated the card button and competed with the `On model` / `Product` toggle. Restraint made the grid breathe.

---

## 2. User journey & routing architecture

My first pass used a full-screen `IntroOverlay` modal on top of `/`. That caused two real UX problems right away: scrolling felt broken because nothing scrolled, and hitting the browser **Back** button after clicking **Explore** didn't take you back to the campaign screen.

Switching to proper routes fixed both natively:

- **`/`** — Frameless, no-scroll looping video hero with only the wordmark and **Explore collection**. Clicking Explore runs a smooth iris wipe timed to `navigate("/categories")` so there's no flash or cut.
- **`/categories`** — A clean visual department picker (3×2 desktop grid). Browser Back returns cleanly to `/`.
- **`/shop` & `/c/:category`** — One reusable `ListingPage` component driven by a config array (`src/data/categories.ts`). Each category gets its own seamless gradient-faded horizontal banner showing the *actual product* rather than an awkwardly cropped portrait.
- **`/bag` → `/coupons` → `/checkout` → `/success`** — Linear, predictable, with route guards (`/checkout` redirects to `/bag` when empty; `/success` renders strictly from an immutable order snapshot and redirects to `/` if none exists).

---

## 3. Asset curation (no hotlinks, no fake pairs)

Broken or mismatched stock photos ruin fashion prototypes immediately. Every product image in this repo was downloaded from Pexels, inspected visually on contact sheets, cropped, given one consistent warm-editorial `sharp` grade, and saved locally as WebP (`public/products/`):

- **Same-photo hover pairs:** Each card's `primary` (product-only crop) and `lifestyle` (full on-model shot) come from the **exact same high-resolution photo** — never two unrelated items pretending to be the same SKU.
- **Throwing out bad finds:** Early automated Pexels fetches returned mismatched images and a couple of caps with third-party logos (an NY monogram and an embossed Jumpman). Visually inspecting contact sheets caught every single one and let me replace them with genuinely blank, studio-lit shots.
- **No fake "Studio Minimal Edit" try-on:** I initially built a `ShopTheLook` hotspot section, then removed it once I realized a real gender × garment preview wouldn't be honest without matching multi-gender photos for every combination.

---

## 4. State, persistence & defensive coding

- **Single source of truth for money:** All calculations run inside `src/utils/pricing.ts` using integer rupees and `Intl.NumberFormat("en-IN")`. Totals are never stored — they are always derived from `cart` and the active `coupon`.
- **Tests before UI:** I wrote Vitest unit tests (`28` total across pricing, validation, and storage sanitizers) before wiring the screens, covering boundaries like `₹999` vs `₹1,000` delivery, delivery-before-coupon (`₹1,100` with `₹200` off → `₹900`), percentage floor rounding + caps, expired coupons, auto-removal on cart edits, variant merging clamped at `10`, `trySize` pricing neutrality, and COD strictly below `₹5,000`.
- **Corrupt storage safety:** `src/utils/storage.ts` validates hydrated entries against the product catalog, drops bad items, removes malformed JSON keys, and never crashes. Card numbers, CVVs, and UPI IDs never touch `localStorage` or the order snapshot.
- **English microcopy decision:** The original brief suggested Hinglish supporting copy. After building and testing the flow, I switched all supporting strings to crisp, natural English for clarity and a consistent editorial tone across every screen.

---

## 5. Card toggle bug worth calling out

The `On model` / `Product` button on product cards initially looked broken on desktop: hovering a card forced the lifestyle layer to `opacity: 1` via Tailwind's `group-hover:opacity-100`, so clicking **Product** while the cursor was still over the card appeared to do nothing. Replacing CSS-only hover opacity with explicit React state (`hovered` + `manualView` override, reset on `onMouseLeave`) made every click work deterministically on both desktop and touch.

---

## 6. Key trade-offs & what I'd build next

- **No backend or real gateway:** Keeps the prototype safe, zero-setup, and reviewable. Reviewers can test card prefixes (`4`/`5`/`6`) without Luhn checks and trigger recoverable failure with `fail@upi`.
- **Delivery decided before coupon:** Explicitly documented and unit-tested. In production this would be driven by checkout margin rules.
- **With more time:** I'd add server-side pricing/coupon verification, real payment webhooks with idempotency keys, pincode ETA estimation, a proper image CDN pipeline, and automated Playwright visual regression tests in CI.

---

Made with ❤ by Sambhav Kumath
