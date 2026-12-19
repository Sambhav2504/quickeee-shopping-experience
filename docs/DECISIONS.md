# Engineering Decisions Log

## Stage 2 — Scaffold & P0 Core Logic (2026-12-19)

- **Minimal dependency set with exact pinning:** Installed only `react`, `react-dom`, `react-router-dom`, `zustand`, `lucide-react`, `sonner`, plus Vite/TypeScript/Tailwind/Vitest dev tools with `--save-exact`. Skipped React Hook Form and Zod because controlled form state backed by our pure, unit-tested `validation.ts` module is simpler to explain and debug.
- **Pure pricing engine with locked business rules:** Implemented `src/utils/pricing.ts` with integer rupees, `Intl.NumberFormat("en-IN")`, strictly `subtotal > 999` free delivery (`₹999` pays `₹49`, remaining = `1000 - subtotal`), delivery decided before coupon discount, percentage coupons floored (`Math.floor`) and capped, COD strictly `< ₹5,000` on final payable, and variant-merge quantity clamping at 10.
- **Safe LocalStorage persistence:** Versioned keys (`quickeee:v1:cart`, `coupon`, `address`, `lastOrder`) hydrate defensively—dropping unknown product IDs, invalid sizes, or malformed JSON—and never store computed totals or sensitive payment fields (card numbers, CVV, UPI IDs).
- **Asset-first sequencing:** Stage 2 uses placeholder `/images/products/*.webp` paths in the seed catalog strictly to test pricing/state invariants. Real Unsplash/Pexels photography will be sourced, downloaded as WebP, verified, and mapped to product names in the Stage 3 asset pass.

## Stage 3 — Verified Assets & Five Core Screens (2026-12-19)

- **Visual contact-sheet asset verification:** Chrome remote debugging was unavailable, so Pexels photo IDs were gathered via web search, downloaded into temporary candidate sheets, and visually inspected with `read_file` to discard mismatched IDs before keeping 16 clean editorial fashion photos converted via `sharp` to 800×1000 WebP (`public/products/`, documented in `docs/ASSETS.md`).
- **Single source of truth for totals:** All five screens (`Listing`, `Bag`, `Coupons`, `Checkout`, `Success`) call the pure utilities in `src/utils/pricing.ts` and `src/utils/validation.ts`; zero price math is duplicated inside React components.
- **Pure storage sanitizers:** Extracted `src/utils/storage.ts` with 5 Vitest unit tests covering bad JSON, unknown `productId`/invalid `size`, qty clamping `1..10`, coupon normalization, and malformed order snapshots.
- **Order snapshot & route guards:** `/checkout` redirects to `/bag` when the bag is empty; `/success` renders strictly from `lastOrder` and redirects to `/` if missing. `Continue shopping` clears cart, coupon, and `lastOrder` only after a successful mock payment.

## Copy Update — English Microcopy (2026-12-19)

- **Switched microcopy to English:** Replaced all Hinglish supporting strings with concise, natural English by the candidate's decision, for clarity and a consistent tone across the whole shopping flow.
- **No logic or visual changes:** Only user-facing copy and the matching pricing test assertion were updated; all dynamic amounts, pricing rules, validation, layout, and the exact footer (`Made with ❤ by Sambhav Kumath`) remain unchanged.

## Editorial Upgrade & Nice-to-Haves (2026-12-19)

- **Cohesive warm colour grade:** Applied one identical subtle warm-editorial `sharp` grade across all 16 verified Pexels WebPs (`public/products/`) and kept single images per card to avoid misleading cross-item hover pairs.
- **Bold editorial Listing hero:** Upgraded `/` with a larger `Instrument Serif` display headline (`Curated drops, delivered fast.`), light-canvas asymmetry, and a two-photo editorial collage on desktop.
- **Small, explainable UX extras:** Added Bag Undo toast + `You're saving ₹X` highlight, Coupon Copy + expandable terms, Listing name/brand search, persisted Wishlist (`quickeee:v1:wishlist`) with `Saved` filter & `Move to wishlist` in Bag, remembered payment method *type only* (`quickeee:v1:lastPaymentMethod`), and an informational mock delivery slot picker.

## Stage 4 — Product-Only Crops, Category Heroes & Polish (2026-12-19)

- **Product-only default card framing:** Re-cropped 6 primary WebPs (`tee-stone-boxy`, `tee-heather-back`, `cap-chalk-dad`, `cap-matte-black`, `out-cocoa-hoodie`, `out-noir-leather`) from their verified high-res originals so cards open cleanly on the product itself before revealing the full on-model frame on hover/tap.
- **Balanced editorial hero & category config:** Replaced the second hero collage photo with `btm-charcoal-wide-lifestyle.webp` for cleaner neutral harmony, added per-category hero configs driven by the single reusable `ListingPage`, and wired the `Shop by vibe` filter row (`street`, `minimal`, `party`, `everyday`).
- **Try Before You Buy & Complete the Fit:** Added non-billing `trySize` demo metadata toggle in Bag (verified unchanged totals via Vitest) and `Complete the Fit` upsell cards shown only when subtotal ≤ ₹999 (recommending items ≥ remaining amount).
- **Consistent formatting, motion & display scale:** Unified coupon savings copy onto `formatINR`, added restrained `prefers-reduced-motion`-safe CSS transitions, and scaled headings across Bag, Coupons, Checkout, and Success to match the Listing hero.

## Stage 5 — Form Accessibility, Intro Overlay & Shop the Look (2026-12-19)

- **Form accessibility pass:** Added explicit `id`, `name`, `autoComplete` (`address-line1`, `cc-name`, `cc-number`, `cc-exp`, `cc-csc`, `tel`, `postal-code`), and `aria-describedby` error links across all inputs/radios/selects in Listing, Bag, Coupons, AddressModal, and Checkout (never persisting sensitive card/UPI inputs).
- **Once-per-session intro overlay (static poster):** `ffmpeg` is not installed locally, so used our verified static editorial poster (`out-cocoa-hoodie-lifestyle.webp`) with `sessionStorage` (`quickeee:v1:introSeen`), immediate Skip/Escape, `prefers-reduced-motion` skip, and mounting strictly on `/` (never on direct visits to `/bag`, `/coupons`, `/checkout`, or `/success`).
- **Honest Shop the Look hotspots:** Placed only 2 keyboard-focusable hotspots on `cap-chalk-dad-lifestyle.webp` matching real catalogue SKUs visibly worn in that shoot (`Contrast Two-Tone Trucker Cap` and `Relaxed Ivory Crew Tee`); omitted the denim jeans intentionally rather than faking a third tag.
- **Editorial benchmark craft upgrade (Cometeer, Peak Design, Moda Operandi, Glossier):** Upgraded the Intro Overlay to a full-bleed cinematic poster with dual pill CTAs; transformed the Listing hero into an edge-to-edge 50/50 split with vertical hairline rule and italicized serif accent word; shifted product cards to borderless sharp `4:5` frames floating on `#F7F6F2` with quiet luxury typography, top-left stacked rectangular badges, and a smooth hover quick-size bar (all original assets, light canvas, and exact footer preserved).
- **Intro campaign hero & portal transition:** Replaced the portrait intro poster with a wide landscape editorial campaign shot (`public/hero/intro-campaign.webp`, Pexels `4646886` by KATRIN BOLOVTSOVA), enabled scroll/wheel/touch/keyboard entry on the overlay, and added a pure-CSS forward-zoom + expanding `#D8F05A` portal ring transition (`prefers-reduced-motion` safe) with zero extra dependencies.
- **Real scrollable HomePage & native browser history:** Replaced the `IntroOverlay` modal with a real scrollable `/` campaign page (`HomePage.tsx`) featuring the golden-light campaign hero, a balanced 3×2 **Shop by category** visual grid (Tees, Sneakers, Caps, Bottoms, Outerwear, View All), and **Shop the Look**. Clicking **Explore collection** plays the portal transition and navigates to **`/shop`**, so scrolling stays natural on `/` and browser **Back** returns cleanly to `/`.
- **Streamlined Explore → `/categories` & fixed category heroes:** Removed the redundant double-hero on `/shop` and created a dedicated `/categories` page so clicking **Explore collection** opens departments immediately. Fixed category top hero images to use un-cropped `aspect-[4/5]` portrait framing with per-category `heroPosition` (`object-[center_12%]`–`object-[center_45%]`) so heads/caps/shoes never slice off. Removed `ShopTheLook` ("Studio Minimal Edit") rather than shipping a simulated virtual try-on without real gender×garment photo sets.
- **Frameless video home, seamless hero blend & card toggle fix:** Switched `/` to a fixed `h-screen` frameless hero with a floating transparent header and a verified 2.78 MB Pexels looping fashion video (`intro-loop.mp4`, with `intro-campaign.webp` poster fallback & reduced-motion guard). Replaced the two-layer fade portal with a solid `#F7F6F2` radial iris wipe timed identically to `navigate("/categories")` (zero flash/cut). Blended category top banners seamlessly into `#F7F6F2` using edge gradients. Fixed `ProductCard` `On model` / `Product` toggle so explicit clicks override hover state cleanly.

