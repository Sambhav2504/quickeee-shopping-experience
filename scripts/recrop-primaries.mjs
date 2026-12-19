import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.resolve("public/products");

// Only update the 6 primary crops that showed head/face/hair or needed tighter cap framing.
// All 16 lifestyle images stay completely untouched.
const RECROPS = [
  {
    slug: "tee-stone-boxy",
    dl: "https://images.pexels.com/photos/18584221/pexels-photo-18584221.jpeg?cs=srgb&dl=pexels-jimmy-chen-746816442-18584221.jpg&fm=jpg",
    crop: { cx: 0.50, cy: 0.56, wFrac: 0.44 },
  },
  {
    slug: "tee-heather-back",
    dl: "https://images.pexels.com/photos/6311551/pexels-photo-6311551.jpeg?cs=srgb&dl=pexels-gabby-k-6311551.jpg&fm=jpg",
    crop: { cx: 0.50, cy: 0.57, wFrac: 0.50 },
  },
  {
    slug: "cap-chalk-dad",
    dl: "https://images.pexels.com/photos/9558777/pexels-photo-9558777.jpeg?cs=srgb&dl=pexels-mart-production-9558777.jpg&fm=jpg",
    crop: { cx: 0.50, cy: 0.11, wFrac: 0.36 },
  },
  {
    slug: "cap-matte-black",
    dl: "https://images.pexels.com/photos/9558255/pexels-photo-9558255.jpeg?cs=srgb&dl=pexels-mart-production-9558255.jpg&fm=jpg",
    crop: { cx: 0.24, cy: 0.11, wFrac: 0.48 },
  },
  {
    slug: "out-cocoa-hoodie",
    dl: "https://images.pexels.com/photos/16983058/pexels-photo-16983058.jpeg?cs=srgb&dl=pexels-alina-rossoshanska-338724645-16983058.jpg&fm=jpg",
    crop: { cx: 0.44, cy: 0.49, wFrac: 0.42 },
  },
  {
    slug: "out-noir-leather",
    dl: "https://images.pexels.com/photos/33847264/pexels-photo-33847264.jpeg?cs=srgb&dl=pexels-sandiyp-33847264.jpg&fm=jpg",
    crop: { cx: 0.50, cy: 0.55, wFrac: 0.50 },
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
  let h = Math.round(w * 1.25);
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

for (const item of RECROPS) {
  const res = await fetch(item.dl, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`Failed ${item.slug}: HTTP ${res.status}`);
  const origBuf = Buffer.from(await res.arrayBuffer());
  const oriented = await sharp(origBuf).rotate().toBuffer();
  const meta = await sharp(oriented).metadata();
  const rect = computeCropRect(meta.width, meta.height, item.crop);
  await applyGrade(sharp(oriented).extract(rect).resize(800, 1000))
    .webp({ quality: 80 })
    .toFile(path.join(OUT_DIR, `${item.slug}-primary.webp`));
  console.log("Recropped", item.slug, rect);
}

// Build full 16-card primary-only contact sheet
const allPrimaries = (await fs.readdir(OUT_DIR))
  .filter((f) => f.endsWith("-primary.webp"))
  .sort();
const cols = 4, tw = 200, th = 250, pad = 10, labelH = 26;
const rows = Math.ceil(allPrimaries.length / cols);
const W = cols * (tw + pad) + pad;
const H = rows * (th + labelH + pad) + pad;
const composites = [];
for (let i = 0; i < allPrimaries.length; i++) {
  const f = allPrimaries[i];
  const col = i % cols, row = Math.floor(i / cols);
  const x = pad + col * (tw + pad), y = pad + row * (th + labelH + pad);
  const thumb = await sharp(path.join(OUT_DIR, f)).resize(tw, th).toBuffer();
  const labelSvg = Buffer.from(
    `<svg width="${tw}" height="${labelH}"><rect width="100%" height="100%" fill="#191919"/><text x="8" y="17" fill="#F7F6F2" font-family="sans-serif" font-size="11" font-weight="bold">${f.replace("-primary.webp", "")}</text></svg>`
  );
  composites.push({ input: thumb, left: x, top: y });
  composites.push({ input: labelSvg, left: x, top: y + th });
}
await sharp({
  create: { width: W, height: H, channels: 4, background: { r: 247, g: 246, b: 242, alpha: 1 } },
})
  .composite(composites)
  .png()
  .toFile("tmp_primary_sheet.png");
console.log("Saved tmp_primary_sheet.png with", allPrimaries.length, "primaries");
