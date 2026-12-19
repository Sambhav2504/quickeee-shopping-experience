# Asset Provenance & Licensing

All **32 product images** (16 products × 2 views: `primary` + `lifestyle`) were sourced from **16 real, high-resolution, free Pexels photographs**, opened and visually inspected individually on their Pexels pages before downloading.

- **Pairing rule:** Every product's `primary` and `lifestyle` images come from the **exact same photo** — `lifestyle` is the full on-model frame (`1000×1250` WebP) and `primary` is a deliberate 4:5 item-focused crop (`800×1000` WebP). Never two different items.
- **Colour grade:** Applied identically to all 32 images via `sharp` ([scripts/build-premium-pairs.mjs](../scripts/build-premium-pairs.mjs)): `modulate({ saturation: 0.93, brightness: 1.01 })`, `linear(1.02, -2)`, subtle warm `recomb` matrix, WebP quality `80`.
- **Licence:** All images are licensed under the **[Pexels License](https://www.pexels.com/license/)** — free for personal and commercial use. No Quickeee assets, ecommerce site images, or AI-generated images were used.

| Product Slug | Primary / Lifestyle Files | Source Photo Page URL | Photographer | Licence | Primary Crop Description |
|---|---|---|---|---|---|
| `tee-noir-oversized` | `tee-noir-oversized-{primary,lifestyle}.webp` | https://www.pexels.com/photo/woman-in-black-crew-neck-t-shirt-9558588/ | MART PRODUCTION | Pexels License | Tight torso crop of black oversized crew tee (lower-middle center) |
| `tee-stone-boxy` | `tee-stone-boxy-{primary,lifestyle}.webp` | https://www.pexels.com/photo/man-wearing-oversized-clothes-in-a-studio-18584221/ | Jimmy Chen | Pexels License | Torso crop of off-white boxy oversized tee (upper-middle center) |
| `tee-chalk-relaxed` | `tee-chalk-relaxed-{primary,lifestyle}.webp` | https://www.pexels.com/photo/woman-in-white-crew-neck-t-shirt-9558752/ | MART PRODUCTION | Pexels License | Tight torso crop of plain white relaxed crew tee (lower-middle center) |
| `tee-sand-drop` | `tee-sand-drop-{primary,lifestyle}.webp` | https://www.pexels.com/photo/man-in-summer-tracksuit-20236325/ | Marlon Schmeiski | Pexels License | Torso crop of warm sand oversized crew tee (middle center) |
| `tee-heather-back` | `tee-heather-back-{primary,lifestyle}.webp` | https://www.pexels.com/photo/black-man-in-t-shirt-and-pants-in-studio-6311551/ | Monstera Production | Pexels License | Back/torso crop of muted heather-grey oversized tee (upper-middle center) |
| `snk-cream-chunky` | `snk-cream-chunky-{primary,lifestyle}.webp` | https://www.pexels.com/photo/model-posing-in-sports-shoes-15663337/ | Viktoria Vlasova | Pexels License | Close crop on off-white chunky leather sneaker resting on stone wall |
| `snk-espresso-suede` | `snk-espresso-suede-{primary,lifestyle}.webp` | https://www.pexels.com/photo/close-up-shot-of-a-pair-of-brown-sneakers-6961151/ | Efrem Efre | Pexels License | Tight on-foot crop of warm brown suede low-top sneakers (lower-middle center) |
| `snk-cloud-leather` | `snk-cloud-leather-{primary,lifestyle}.webp` | https://www.pexels.com/photo/woman-in-white-shirt-sitting-on-concrete-bench-9939842/ | Екатерина Шумских | Pexels License | Close lower crop on chunky white leather sneakers (bottom center) |
| `snk-noir-canvas` | `snk-noir-canvas-{primary,lifestyle}.webp` | https://www.pexels.com/photo/a-person-wearing-sneakers-4075511/ | Spring Toan | Pexels License | Centered studio crop on navy canvas low-top sneakers with white soles |
| `cap-chalk-dad` | `cap-chalk-dad-{primary,lifestyle}.webp` | https://www.pexels.com/photo/woman-in-white-crew-neck-t-shirt-and-blue-denim-jeans-wearing-white-cap-9558777/ | MART PRODUCTION | Pexels License | Upper studio crop focusing on white and black two-tone trucker cap |
| `cap-matte-black` | `cap-matte-black-{primary,lifestyle}.webp` | https://www.pexels.com/photo/man-in-white-crew-neck-shirt-wearing-black-cap-9558255/ | MART PRODUCTION | Pexels License | Upper-left studio crop focusing on plain blank white and black mesh trucker cap |
| `btm-charcoal-wide` | `btm-charcoal-wide-{primary,lifestyle}.webp` | https://www.pexels.com/photo/young-fashionable-woman-posing-in-studio-18532851/ | Mauricio Casas | Pexels License | Waist-down crop of wide-leg stone-ivory tailored trousers |
| `btm-taupe-pleated` | `btm-taupe-pleated-{primary,lifestyle}.webp` | https://www.pexels.com/photo/stylish-woman-in-chic-modern-outfit-31400266/ | sara kazemi | Pexels License | Waist-down crop of warm taupe wide-leg pleated trousers |
| `btm-stone-cargo` | `btm-stone-cargo-{primary,lifestyle}.webp` | https://www.pexels.com/photo/photo-of-a-person-in-oversize-pants-and-trainers-11716436/ | Quang Viet Nguyen | Pexels License | Tight waist-down crop highlighting olive-green utility cargo pockets and drape |
| `out-cocoa-hoodie` | `out-cocoa-hoodie-{primary,lifestyle}.webp` | https://www.pexels.com/photo/studio-shot-of-model-wearing-hoodie-and-sneakers-16983058/ | Alina Rossoshanska | Pexels License | Torso crop focusing on heavyweight cocoa oversized hoodie |
| `out-noir-leather` | `out-noir-leather-{primary,lifestyle}.webp` | https://www.pexels.com/photo/stylish-woman-in-leather-jacket-seated-on-stool-33847264/ | Sandi Yudha | Pexels License | Torso crop focusing on matte black relaxed leather jacket |

## Editorial Intro Campaign Hero
| Filename | Source Photo Page URL | Photographer | Licence | Notes |
|---|---|---|---|---|
| `public/hero/intro-campaign.webp` | https://www.pexels.com/photo/women-in-suits-4646886/ | KATRIN BOLOVTSOVA | Pexels License | Full-bleed landscape hero poster (`6720×4480` original → `1920×1200` WebP, quality `82`, cohesive warm editorial grade) |
| `public/hero/intro-loop.mp4` | https://www.pexels.com/video/stylish-fashion-shoot-on-urban-streets-39572246/ | picko pictura | Pexels License | 8s 16:9 looping urban streetwear video (`1920×1080` @ 30fps, ~2.78 MB), muted/inline with `intro-campaign.webp` poster fallback |
