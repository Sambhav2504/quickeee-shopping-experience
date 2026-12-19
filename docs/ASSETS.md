# Asset Provenance & Licensing

All 16 product images were sourced from **Pexels** (`https://www.pexels.com`), downloaded locally, visually inspected via contact sheet to confirm subject accuracy and aesthetic fit, and converted to optimized **800×1000 WebP** files in `public/products/` using `sharp`.

No Quickeee website images, CDN assets, logos, or commercial ecommerce photos were used.

> **Licence:** All images below are covered by the **[Pexels License](https://www.pexels.com/license/)** — free to use for personal and commercial projects, no attribution required. Photographer names are listed as *"See Pexels page"* because unauthenticated HTML scraping is restricted on Pexels; we do not fabricate photographer credits.

| Filename | Pexels ID | Source Page URL | Photographer | Licence | Visual Content Verified |
|---|---|---|---|---|---|
| `tee-noir-hanger.webp` | `8532616` | https://www.pexels.com/photo/8532616/ | See Pexels page | Pexels License | Black heavyweight crew-neck tee on hanger against sunlit white wall |
| `tee-ivory-flatlay.webp` | `12025472` | https://www.pexels.com/photo/12025472/ | See Pexels page | Pexels License | Plain white cotton tee flat lay on neutral studio background |
| `tee-dusty-rose.webp` | `9558711` | https://www.pexels.com/photo/9558711/ | See Pexels page | Pexels License | Dusty rose relaxed-fit tee hanging on minimalist white rack |
| `tee-atelier-white.webp` | `7319172` | https://www.pexels.com/photo/7319172/ | See Pexels page | Pexels License | Crisp white boxy tee on minimalist boutique display stand |
| `tee-oversized-noir.webp` | `9195817` | https://www.pexels.com/photo/9195817/ | See Pexels page | Pexels License | Oversized black drop-shoulder tee editorial shot |
| `snk-mesh-runner.webp` | `2529148` | https://www.pexels.com/photo/2529148/ | See Pexels page | Pexels License | Floating grey, white & yellow translucent mesh runner sneakers |
| `snk-retro-high.webp` | `2529157` | https://www.pexels.com/photo/2529157/ | See Pexels page | Pexels License | Retro mustard yellow, navy & crimson suede high-top sneakers |
| `snk-mocha-court.webp` | `30313904` | https://www.pexels.com/photo/30313904/ | See Pexels page | Pexels License | Mocha brown, cream & honey low-top leather court sneakers |
| `snk-sprint-profile.webp` | `2529147` | https://www.pexels.com/photo/2529147/ | See Pexels page | Pexels License | White & coral translucent runner sneaker profile on pure white |
| `cap-panel-trucker.webp` | `31162881` | https://www.pexels.com/photo/31162881/ | See Pexels page | Pexels License | Structured cream & black embroidered 6-panel trucker cap |
| `cap-noir-mono.webp` | `14580231` | https://www.pexels.com/photo/14580231/ | See Pexels page | Pexels License | Monochrome matte black curved-brim baseball cap |
| `btm-black-raw.webp` | `30710034` | https://www.pexels.com/photo/30710034/ | See Pexels page | Pexels License | Washed black distressed raw-hem denim jeans close-up |
| `btm-indigo-stack.webp` | `4109759` | https://www.pexels.com/photo/4109759/ | See Pexels page | Pexels License | Stacked raw indigo selvedge denim jeans on white background |
| `btm-vintage-relaxed.webp` | `31146864` | https://www.pexels.com/photo/31146864/ | See Pexels page | Pexels License | Relaxed vintage-wash blue denim jeans editorial fit |
| `out-sage-hoodie.webp` | `9594679` | https://www.pexels.com/photo/9594679/ | See Pexels page | Pexels License | Sage green & blush heavyweight fleece hoodies on matte rack |
| `out-noir-hoodie.webp` | `28701960` | https://www.pexels.com/photo/28701960/ | See Pexels page | Pexels License | Black heavyweight pullover hoodie on clean grey studio backdrop |

## Processing Notes
- Resized with `sharp` to `800×1000` (4:5 aspect ratio, `fit: "cover"`, `position: "center"`).
- Applied one consistent subtle warm-editorial colour grade via `sharp` ([scripts/grade-assets.mjs](../scripts/grade-assets.mjs)): `modulate({ saturation: 0.93, brightness: 1.01 })`, `linear(1.02, -2)`, and warm `recomb` matrix so the whole catalogue feels like one shoot.
- Encoded as WebP at `quality: 80` (11 KB – 127 KB per file).
- Crop strategy: single verified product image per card (no misleading cross-item hover pairs).
- Every `<img>` in the app also includes an explicit `aspect-[4/5]` box, `alt` text, lazy loading below the fold, and an `onError` fallback card.
