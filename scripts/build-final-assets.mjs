import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.resolve("public/products");
await fs.rm(OUT_DIR, { recursive: true, force: true });
await fs.mkdir(OUT_DIR, { recursive: true });

const FINAL_ASSETS = [
  // Tees (5)
  { file: "tee-noir-hanger.webp", id: "8532616", page: "https://www.pexels.com/photo/8532616/", desc: "Black heavyweight crew tee on hanger against sunlit white wall" },
  { file: "tee-ivory-flatlay.webp", id: "12025472", page: "https://www.pexels.com/photo/12025472/", desc: "Plain white cotton tee flat lay on neutral studio background" },
  { file: "tee-dusty-rose.webp", id: "9558711", page: "https://www.pexels.com/photo/9558711/", desc: "Dusty rose relaxed tee hanging on minimalist white rack" },
  { file: "tee-atelier-white.webp", id: "7319172", page: "https://www.pexels.com/photo/7319172/", desc: "Crisp white tee displayed on minimalist boutique stand" },
  { file: "tee-oversized-noir.webp", id: "9195817", page: "https://www.pexels.com/photo/9195817/", desc: "Oversized black drop-shoulder tee editorial shot" },

  // Sneakers (4)
  { file: "snk-mesh-runner.webp", id: "2529148", page: "https://www.pexels.com/photo/2529148/", desc: "Floating grey, white & yellow mesh runner sneakers on studio grey" },
  { file: "snk-retro-high.webp", id: "2529157", page: "https://www.pexels.com/photo/2529157/", desc: "Retro mustard yellow, navy & crimson high-top sneakers" },
  { file: "snk-mocha-court.webp", id: "30313904", page: "https://www.pexels.com/photo/30313904/", desc: "Mocha brown, cream & gold low-top leather court sneakers" },
  { file: "snk-sprint-profile.webp", id: "2529147", page: "https://www.pexels.com/photo/2529147/", desc: "White & coral translucent runner sneaker profile on white studio" },

  // Caps (2)
  { file: "cap-panel-trucker.webp", id: "31162881", page: "https://www.pexels.com/photo/31162881/", desc: "Structured cream & black embroidered 6-panel trucker cap" },
  { file: "cap-noir-mono.webp", id: "14580231", page: "https://www.pexels.com/photo/14580231/", desc: "Monochrome matte black curved-brim baseball cap" },

  // Bottoms (3)
  { file: "btm-black-raw.webp", id: "30710034", page: "https://www.pexels.com/photo/30710034/", desc: "Washed black distressed raw-hem denim jeans close-up" },
  { file: "btm-indigo-stack.webp", id: "4109759", page: "https://www.pexels.com/photo/4109759/", desc: "Stacked raw indigo straight-leg denim on white background" },
  { file: "btm-vintage-relaxed.webp", id: "31146864", page: "https://www.pexels.com/photo/31146864/", desc: "Relaxed vintage-wash blue denim jeans editorial fit" },

  // Outerwear (2)
  { file: "out-sage-hoodie.webp", id: "9594679", page: "https://www.pexels.com/photo/9594679/", desc: "Sage green & blush heavyweight fleece hoodies on minimalist rack" },
  { file: "out-noir-hoodie.webp", id: "28701960", page: "https://www.pexels.com/photo/28701960/", desc: "Black heavyweight pullover hoodie on clean grey studio backdrop" },
];

const rows = [];
for (const item of FINAL_ASSETS) {
  const url = `https://images.pexels.com/photos/${item.id}/pexels-photo-${item.id}.jpeg?auto=compress&cs=tinysrgb&w=1000`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`Failed ${item.file} (${item.id}): HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const outPath = path.join(OUT_DIR, item.file);
  await sharp(buf)
    .resize(800, 1000, { fit: "cover", position: "center" })
    .webp({ quality: 84 })
    .toFile(outPath);
  const stat = await fs.stat(outPath);
  rows.push({ file: item.file, id: item.id, kb: Math.round(stat.size / 1024) });
}

console.table(rows);
