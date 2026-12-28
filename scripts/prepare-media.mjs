// Builds optimized WebP assets for public/media from the local, approved sources.
// Usage: npm run media:prepare
import sharp from "sharp";
import { mkdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const work = "C:/Users/Gozno/OpenBot/Agents/agent-6620a28f-c537-43c4-8a4a-8487d3ac9f86/work";
const antiphon = path.join(work, "antiphon-transfer/media");
const hydra = path.join(work, "hydra-transfer/hydra-ai/docs/img");
const designer = "C:/Users/Gozno/OpenBot/Shared/gnzk-site-demo/design";
const out = path.join(root, "public/media");

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function convert(src, dest, width, quality = 80) {
  if (!(await exists(src))) {
    console.warn(`skip (missing source): ${src}`);
    return;
  }
  const target = path.join(out, dest);
  await mkdir(path.dirname(target), { recursive: true });
  const info = await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality, effort: 5 }).toFile(target);
  console.log(`${dest}: ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} kB`);
}

// Antiphon
await convert(path.join(antiphon, "main-operations-hub.png"), "antiphon/main-operations-hub-800.webp", 800, 80);
await convert(path.join(antiphon, "main-operations-hub.png"), "antiphon/main-operations-hub-1400.webp", 1400, 80);

const gallery = ["testcases-yaml", "results-timeline", "night-run", "results-logs", "first-run-welcome"];
for (const name of gallery) {
  await convert(path.join(antiphon, `${name}.png`), `antiphon/${name}-800.webp`, 800, 76);
  await convert(path.join(antiphon, `${name}.png`), `antiphon/${name}-1400.webp`, 1400, 80);
}

const posterCandidates = [
  "C:/Users/Gozno/AppData/Local/Temp/opencode/promo-poster.jpg",
  path.join(root, "design/promo-poster.jpg"),
];
for (const p of posterCandidates) {
  if (await exists(p)) {
    await convert(p, "antiphon/promo-poster.webp", 1600, 82);
    break;
  }
}

// HYDRA
await convert(path.join(hydra, "hub.png"), "hydra/hub-540.webp", 540, 84);
await convert(path.join(hydra, "hub.png"), "hydra/hub-900.webp", 900, 84);
await convert(path.join(hydra, "github-social-preview.png"), "hydra/social-preview.webp", 1200, 82);

// Key visual A from Graphic Designer -> hero (desktop + a portrait crop for small screens)
const keyart = path.join(designer, "hero-keyart-a.png");
if (await exists(keyart)) {
  await mkdir(path.join(root, "public/hero"), { recursive: true });
  const desktop = await sharp(keyart).resize({ width: 1400 }).webp({ quality: 82, effort: 5 }).toFile(path.join(root, "public/hero/hero-keyart-a.webp"));
  console.log(`hero/hero-keyart-a.webp: ${desktop.width}x${desktop.height} ${(desktop.size / 1024).toFixed(0)} kB`);
  const mobile = await sharp(keyart).resize({ width: 900, height: 1100, fit: "cover", position: "centre" }).webp({ quality: 80, effort: 5 }).toFile(path.join(root, "public/hero/hero-keyart-a-mobile.webp"));
  console.log(`hero/hero-keyart-a-mobile.webp: ${mobile.width}x${mobile.height} ${(mobile.size / 1024).toFixed(0)} kB`);
}
