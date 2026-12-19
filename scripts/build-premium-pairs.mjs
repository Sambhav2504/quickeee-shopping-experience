import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.resolve("public/products");
await fs.rm(OUT_DIR, { recursive: true, force: true });
await fs.mkdir(OUT_DIR, { recursive: true });

// Deliberate 4:5 primary crop boxes { x, y, w } as fraction of source dimensions.
// Height is computed to preserve exact 4:5 aspect ratio (h = w * 1.25 in pixels),
// clamped safely within the image bounds.
const ITEMS = [
  // TEES (5)
  {
    slug: "tee-noir-oversized",
    id: "9558588",
    photographer: "MART PRODUCTION",
    page: "https://www.pexels.com/photo/woman-in-black-crew-neck-t-shirt-9558588/",
    dl: "https://images.pexels.com/photos/9558588/pexels-photo-9558588.jpeg?cs=srgb&dl=pexels-mart-production-9558588.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.65, wFrac: 0.62 },
    cropDesc: "Tight torso crop of black oversized crew tee (lower-middle center)",
  },
  {
    slug: "tee-stone-boxy",
    id: "18584221",
    photographer: "Jimmy Chen",
    page: "https://www.pexels.com/photo/man-wearing-oversized-clothes-in-a-studio-18584221/",
    dl: "https://images.pexels.com/photos/18584221/pexels-photo-18584221.jpeg?cs=srgb&dl=pexels-jimmy-chen-746816442-18584221.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.45, wFrac: 0.62 },
    cropDesc: "Torso crop of off-white boxy oversized tee (upper-middle center)",
  },
  {
    slug: "tee-chalk-relaxed",
    id: "9558752",
    photographer: "MART PRODUCTION",
    page: "https://www.pexels.com/photo/woman-in-white-crew-neck-t-shirt-9558752/",
    dl: "https://images.pexels.com/photos/9558752/pexels-photo-9558752.jpeg?cs=srgb&dl=pexels-mart-production-9558752.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.66, wFrac: 0.64 },
    cropDesc: "Tight torso crop of plain white relaxed crew tee (lower-middle center)",
  },
  {
    slug: "tee-sand-drop",
    id: "20236325",
    photographer: "Marlon Schmeiski",
    page: "https://www.pexels.com/photo/man-in-summer-tracksuit-20236325/",
    dl: "https://images.pexels.com/photos/20236325/pexels-photo-20236325.jpeg?cs=srgb&dl=pexels-marlonretratos-20236325.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.50, wFrac: 0.60 },
    cropDesc: "Torso crop of warm sand oversized crew tee (middle center)",
  },
  {
    slug: "tee-heather-back",
    id: "6311551",
    photographer: "Monstera Production",
    page: "https://www.pexels.com/photo/black-man-in-t-shirt-and-pants-in-studio-6311551/",
    dl: "https://images.pexels.com/photos/6311551/pexels-photo-6311551.jpeg?cs=srgb&dl=pexels-gabby-k-6311551.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.44, wFrac: 0.60 },
    cropDesc: "Back/torso crop of muted heather-grey oversized tee (upper-middle center)",
  },

  // SNEAKERS (4)
  {
    slug: "snk-cream-chunky",
    id: "15663337",
    photographer: "Viktoria Vlasova",
    page: "https://www.pexels.com/photo/model-posing-in-sports-shoes-15663337/",
    dl: "https://images.pexels.com/photos/15663337/pexels-photo-15663337.jpeg?cs=srgb&dl=pexels-viktoria-vlasova-462551609-15663337.jpg&fm=jpg",
    crop: { cx: 0.56, cy: 0.22, wFrac: 0.62 },
    cropDesc: "Close crop on off-white chunky leather sneaker resting on stone wall",
  },
  {
    slug: "snk-espresso-suede",
    id: "6961151",
    photographer: "Efrem Efre",
    page: "https://www.pexels.com/photo/close-up-shot-of-a-pair-of-brown-sneakers-6961151/",
    dl: "https://images.pexels.com/photos/6961151/pexels-photo-6961151.jpeg?cs=srgb&dl=pexels-efrem-efre-2786187-6961151.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.64, wFrac: 0.62 },
    cropDesc: "Tight on-foot crop of warm brown suede low-top sneakers (lower-middle center)",
  },
  {
    slug: "snk-cloud-leather",
    id: "9939842",
    photographer: "Екатерина Шумских",
    page: "https://www.pexels.com/photo/woman-in-white-shirt-sitting-on-concrete-bench-9939842/",
    dl: "https://images.pexels.com/photos/9939842/pexels-photo-9939842.jpeg?cs=srgb&dl=pexels-123396134-9939842.jpg&fm=jpg",
    crop: { cx: 0.48, cy: 0.78, wFrac: 0.52 },
    cropDesc: "Close lower crop on chunky white leather sneakers (bottom center)",
  },
  {
    slug: "snk-noir-canvas",
    id: "4075511",
    photographer: "Spring Toan",
    page: "https://www.pexels.com/photo/a-person-wearing-sneakers-4075511/",
    dl: "https://images.pexels.com/photos/4075511/pexels-photo-4075511.jpeg?cs=srgb&dl=pexels-spring-toan-323886-4075511.jpg&fm=jpg",
    crop: { cx: 0.48, cy: 0.52, wFrac: 0.78 },
    cropDesc: "Centered studio crop on navy canvas low-top sneakers with white soles",
  },

  // CAPS (2)
  {
    slug: "cap-chalk-dad",
    id: "9558777",
    photographer: "MART PRODUCTION",
    page: "https://www.pexels.com/photo/woman-in-white-crew-neck-t-shirt-and-blue-denim-jeans-wearing-white-cap-9558777/",
    dl: "https://images.pexels.com/photos/9558777/pexels-photo-9558777.jpeg?cs=srgb&dl=pexels-mart-production-9558777.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.22, wFrac: 0.50 },
    cropDesc: "Upper studio crop focusing on white and black two-tone trucker cap",
  },
  {
    slug: "cap-matte-black",
    id: "9558255",
    photographer: "MART PRODUCTION",
    page: "https://www.pexels.com/photo/man-in-white-crew-neck-shirt-wearing-black-cap-9558255/",
    dl: "https://images.pexels.com/photos/9558255/pexels-photo-9558255.jpeg?cs=srgb&dl=pexels-mart-production-9558255.jpg&fm=jpg",
    crop: { cx: 0.26, cy: 0.20, wFrac: 0.62 },
    cropDesc: "Upper-left studio crop focusing on plain blank white and black mesh trucker cap",
  },

  // BOTTOMS (3)
  {
    slug: "btm-charcoal-wide",
    id: "18532851",
    photographer: "Mauricio Casas",
    page: "https://www.pexels.com/photo/young-fashionable-woman-posing-in-studio-18532851/",
    dl: "https://images.pexels.com/photos/18532851/pexels-photo-18532851.jpeg?cs=srgb&dl=pexels-mauricio-casas-454804780-18532851.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.72, wFrac: 0.64 },
    cropDesc: "Waist-down crop of wide-leg charcoal tailored trousers",
  },
  {
    slug: "btm-taupe-pleated",
    id: "31400266",
    photographer: "sara kazemi",
    page: "https://www.pexels.com/photo/stylish-woman-in-chic-modern-outfit-31400266/",
    dl: "https://images.pexels.com/photos/31400266/pexels-photo-31400266.jpeg?cs=srgb&dl=pexels-sara-kazemi-2148049458-31400266.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.68, wFrac: 0.64 },
    cropDesc: "Waist-down crop of warm taupe wide-leg pleated trousers",
  },
  {
    slug: "btm-stone-cargo",
    id: "11716436",
    photographer: "Quang Viet Nguyen",
    page: "https://www.pexels.com/photo/photo-of-a-person-in-oversize-pants-and-trainers-11716436/",
    dl: "https://images.pexels.com/photos/11716436/pexels-photo-11716436.jpeg?cs=srgb&dl=pexels-quang-viet-nguyen-107013384-11716436.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.44, wFrac: 0.72 },
    cropDesc: "Tight waist-down crop highlighting stone utility cargo pockets and drape",
  },

  // OUTERWEAR (2)
  {
    slug: "out-cocoa-hoodie",
    id: "16983058",
    photographer: "Alina Rossoshanska",
    page: "https://www.pexels.com/photo/studio-shot-of-model-wearing-hoodie-and-sneakers-16983058/",
    dl: "https://images.pexels.com/photos/16983058/pexels-photo-16983058.jpeg?cs=srgb&dl=pexels-alina-rossoshanska-338724645-16983058.jpg&fm=jpg",
    crop: { cx: 0.42, cy: 0.36, wFrac: 0.62 },
    cropDesc: "Torso crop focusing on heavyweight cocoa oversized hoodie",
  },
  {
    slug: "out-noir-leather",
    id: "33847264",
    photographer: "Sandi Yudha",
    page: "https://www.pexels.com/photo/stylish-woman-in-leather-jacket-seated-on-stool-33847264/",
    dl: "https://images.pexels.com/photos/33847264/pexels-photo-33847264.jpeg?cs=srgb&dl=pexels-sandiyp-33847264.jpg&fm=jpg",
    crop: { cx: 0.5, cy: 0.48, wFrac: 0.62 },
    cropDesc: "Torso crop focusing on matte black relaxed leather jacket",
  },
];

function applyGrade(pipeline) {
  return pipeline
    .modulate({ saturation: 0.93, brightness: 1.01 })
    .linear(1.02, -2)
    .recomb([
      [1.01, 0.01, 0.0],
      [0.0, 1.0, 0.0],
      [0.0, 0.01, 0.97],
    ]);
}

function computeCropRect(srcW, srcH, { cx, cy, wFrac }) {
  let w = Math.round(srcW * wFrac);
  let h = Math.round(w * 1.25); // strict 4:5 portrait
  if (h > srcH) {
    h = srcH;
    w = Math.round(h / 1.25);
  }
  if (w > srcW) {
    w = srcW;
    h = Math.round(w * 1.25);
  }
  let left = Math.round(srcW * cx - w / 2);
  let top = Math.round(srcH * cy - h / 2);
  left = Math.max(0, Math.min(srcW - w, left));
  top = Math.max(0, Math.min(srcH - h, top));
  return { left, top, width: w, height: h };
}

const report = [];
const sheetComposites = [];
const cols = 4; // 4 pairs per row (8 tiles wide: P/L)
const tw = 160;
const th = 200;
const pairGap = 14;
const innerGap = 4;
const labelH = 26;
const rows = Math.ceil(ITEMS.length / cols);
const pairW = tw * 2 + innerGap;
const W = cols * (pairW + pairGap) + pairGap;
const H = rows * (th + labelH + pairGap) + pairGap;

for (let i = 0; i < ITEMS.length; i++) {
  const item = ITEMS[i];
  const res = await fetch(item.dl, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) {
    throw new Error(`Failed ${item.slug} (${item.id}): HTTP ${res.status}`);
  }
  const origBuf = Buffer.from(await res.arrayBuffer());
  const meta = await sharp(origBuf).rotate().metadata();
  const orientedBuf = await sharp(origBuf).rotate().toBuffer();
  const srcW = meta.width ?? 0;
  const srcH = meta.height ?? 0;

  // Lifestyle = full on-model frame 1000x1250
  const lifestylePath = path.join(OUT_DIR, `${item.slug}-lifestyle.webp`);
  const lifestyleBuf = await applyGrade(
    sharp(orientedBuf).resize(1000, 1250, { fit: "cover", position: "center" })
  )
    .webp({ quality: 80 })
    .toBuffer();
  await fs.writeFile(lifestylePath, lifestyleBuf);

  // Primary = deliberate 4:5 crop of the SAME photo focusing on the item
  const rect = computeCropRect(srcW, srcH, item.crop);
  const primaryPath = path.join(OUT_DIR, `${item.slug}-primary.webp`);
  const primaryBuf = await applyGrade(
    sharp(orientedBuf).extract(rect).resize(800, 1000)
  )
    .webp({ quality: 80 })
    .toBuffer();
  await fs.writeFile(primaryPath, primaryBuf);

  report.push({
    slug: item.slug,
    orig: `${srcW}x${srcH}`,
    pKB: Math.round(primaryBuf.length / 1024),
    lKB: Math.round(lifestyleBuf.length / 1024),
  });

  // Contact sheet [Primary | Lifestyle]
  const col = i % cols;
  const row = Math.floor(i / cols);
  const x = pairGap + col * (pairW + pairGap);
  const y = pairGap + row * (th + labelH + pairGap);
  const pThumb = await sharp(primaryBuf).resize(tw, th).toBuffer();
  const lThumb = await sharp(lifestyleBuf).resize(tw, th).toBuffer();
  const labelSvg = Buffer.from(
    `<svg width="${pairW}" height="${labelH}"><rect width="100%" height="100%" fill="#191919"/><text x="8" y="17" fill="#F7F6F2" font-family="sans-serif" font-size="11" font-weight="bold">${item.slug} (P | L)</text></svg>`
  );
  sheetComposites.push({ input: pThumb, left: x, top: y });
  sheetComposites.push({ input: lThumb, left: x + tw + innerGap, top: y });
  sheetComposites.push({ input: labelSvg, left: x, top: y + th });
}

await sharp({
  create: {
    width: W,
    height: H,
    channels: 4,
    background: { r: 247, g: 246, b: 242, alpha: 1 },
  },
})
  .composite(sheetComposites)
  .png()
  .toFile("tmp_pairs_sheet.png");

console.table(report);
