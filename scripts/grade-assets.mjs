import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const DIR = path.resolve("public/products");
const files = (await fs.readdir(DIR)).filter((f) => f.endsWith(".webp")).sort();

const cols = 4;
const tw = 240;
const th = 300;
const pad = 12;
const labelH = 28;
const rows = Math.ceil(files.length / cols);
const W = cols * (tw + pad) + pad;
const H = rows * (th + labelH + pad) + pad;
const composites = [];

const summary = [];
for (let i = 0; i < files.length; i++) {
  const f = files[i];
  const fullPath = path.join(DIR, f);
  const inputBuf = await fs.readFile(fullPath);

  // Subtle cohesive warm-editorial colour grade applied identically to every product
  // Keeps natural colour while adding soft warmth and gentle contrast so the catalogue feels like one shoot
  const warmBuf = await sharp(inputBuf)
    .resize(800, 1000, { fit: "cover", position: "center" })
    .modulate({ saturation: 0.93, brightness: 1.01 })
    .linear(1.02, -2)
    .recomb([
      [1.01, 0.01, 0.0],
      [0.0, 1.0, 0.0],
      [0.0, 0.01, 0.97],
    ])
    .webp({ quality: 80 })
    .toBuffer();

  await fs.writeFile(fullPath, warmBuf);
  summary.push({ file: f, kb: Math.round(warmBuf.length / 1024) });

  const col = i % cols;
  const row = Math.floor(i / cols);
  const x = pad + col * (tw + pad);
  const y = pad + row * (th + labelH + pad);
  const thumb = await sharp(warmBuf).resize(tw, th, { fit: "cover" }).toBuffer();
  const labelSvg = Buffer.from(
    `<svg width="${tw}" height="${labelH}"><rect width="100%" height="100%" fill="#191919"/><text x="8" y="19" fill="#F7F6F2" font-family="sans-serif" font-size="12" font-weight="bold">${f.replace(".webp", "")}</text></svg>`
  );
  composites.push({ input: thumb, left: x, top: y });
  composites.push({ input: labelSvg, left: x, top: y + th });
}

await sharp({
  create: {
    width: W,
    height: H,
    channels: 4,
    background: { r: 247, g: 246, b: 242, alpha: 1 },
  },
})
  .composite(composites)
  .png()
  .toFile("tmp_graded_sheet.png");

console.table(summary);
