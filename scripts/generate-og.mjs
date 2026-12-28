// Generates the OG image (1200x630) and the simple G monogram icons with Playwright + sharp.
// No paid tools, no external network: fonts come from node_modules.
// If Graphic Designer's og-base.png is present, the OG image is composed on top of it;
// otherwise a self-contained gradient composition is rendered.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { existsSync, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const url = (p) => pathToFileURL(path.join(root, p)).href;

const serif = url("node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2");
const serifItalic = url("node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2");
const sans = url("node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2");
const mono = url("node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2");

const fontCss = `
  @font-face { font-family: "Instrument Serif"; src: url("${serif}") format("woff2"); font-weight: 400; font-style: normal; }
  @font-face { font-family: "Instrument Serif"; src: url("${serifItalic}") format("woff2"); font-weight: 400; font-style: italic; }
  @font-face { font-family: "Manrope"; src: url("${sans}") format("woff2"); font-weight: 200 800; font-style: normal; }
  @font-face { font-family: "JetBrains Mono"; src: url("${mono}") format("woff2"); font-weight: 400; font-style: normal; }
`;

await mkdir(path.join(root, "public/og"), { recursive: true });
await mkdir(path.join(root, "public/icons"), { recursive: true });

const basePath = "C:/Users/Gozno/OpenBot/Shared/gnzk-site-demo/design/og-base.png";
const baseUrl = existsSync(basePath) ? `data:image/png;base64,${readFileSync(basePath).toString("base64")}` : null;

const browser = await chromium.launch();

// --- OG image -------------------------------------------------------------
const ogPage = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await ogPage.setContent(`<!doctype html><html><head><style>
${fontCss}
* { box-sizing: border-box; }
html, body { margin: 0; width: 1200px; height: 630px; background: #0B0A08; color: #F1E8D6; font-family: "Manrope", sans-serif; overflow: hidden; }
.stage { position: relative; width: 1200px; height: 630px; padding: 58px 72px; overflow: hidden;
  ${baseUrl
    ? `background: #0B0A08 url("${baseUrl}") center / cover no-repeat;`
    : `background: radial-gradient(520px circle at 88% 42%, rgba(224,178,74,.2), transparent 66%), radial-gradient(380px circle at 12% 100%, rgba(37,217,180,.08), transparent 70%), linear-gradient(135deg, #12100C, #0B0A08 60%);`}
}
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(241,232,214,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(241,232,214,.04) 1px, transparent 1px); background-size: 66px 66px; -webkit-mask-image: radial-gradient(ellipse 70% 85% at 28% 50%, #000 20%, transparent 80%); }
.scrim { position: absolute; inset: 0; ${baseUrl ? "background: linear-gradient(90deg, rgba(11,10,8,.92) 0%, rgba(11,10,8,.78) 38%, rgba(11,10,8,0) 66%);" : "display:none;"} }
.noise { position: absolute; inset: 0; opacity: .06; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
.brand { position: relative; display: flex; align-items: center; justify-content: space-between; }
.wordmark { font-family: "Instrument Serif", serif; font-size: 42px; letter-spacing: .09em; line-height: 1; }
.wordmark span { color: #E0B24A; }
.copy { position: relative; margin-top: 72px; max-width: 640px; }
.eyebrow { font-family: "JetBrains Mono", monospace; font-size: 11.5px; letter-spacing: .2em; text-transform: uppercase; color: #C9BEA8; display: flex; align-items: center; gap: 10px; margin-bottom: 24px; }
.eyebrow i { width: 7px; height: 7px; border-radius: 50%; background: #E0B24A; box-shadow: 0 0 0 4px rgba(224,178,74,.16); }
h1 { margin: 0; font-family: "Instrument Serif", serif; font-weight: 400; font-size: 92px; line-height: .93; letter-spacing: -.025em; }
h1 em { color: #E0B24A; font-style: italic; }
p { margin: 26px 0 0; max-width: 520px; font-size: 19px; line-height: 1.55; color: #C4B8A2; font-weight: 400; }
.foot { position: absolute; left: 72px; right: 72px; bottom: 42px; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(241,232,214,.16); padding-top: 20px; }
.products { display: flex; gap: 26px; font-family: "JetBrains Mono", monospace; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: #C9BEA8; }
.products span { display: inline-flex; align-items: center; gap: 9px; }
.products i { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
.meta { font-family: "JetBrains Mono", monospace; font-size: 11px; letter-spacing: .15em; text-transform: uppercase; color: #A79C86; }
</style></head><body><div class="stage">
<div class="scrim"></div><div class="grid"></div><div class="noise"></div>
<div class="brand"><div class="wordmark">GNZ<span>K</span></div></div>
<div class="copy"><div class="eyebrow"><i></i>Independent software studio</div><h1>Small tools that<br/>do <em>real work.</em></h1><p>Focused tools for testing, automation and running AI on hardware you already own.</p></div>
<div class="foot"><div class="products"><span><i style="background:#25D9B4"></i>HYDRA</span><span><i style="background:#E8A05C"></i>Antiphon</span></div><div class="meta">gnzk.dev</div></div>
</div></body></html>`);
await ogPage.evaluate(() => document.fonts.ready);
await ogPage.waitForTimeout(150);
const ogRaw = await ogPage.screenshot({ type: "png" });
// A raw 1200x630 PNG of this gradient/noise artwork weighs ~1.1 MB. Palette
// quantisation keeps the PNG format and the exact look at roughly 330 kB.
const ogOut = path.join(root, "public/og/gnzk-og.png");
await sharp(ogRaw)
  .png({ compressionLevel: 9, effort: 10, palette: true, quality: 80, colours: 256, dither: 0.5 })
  .toFile(ogOut);
const ogBytes = (await import("node:fs")).statSync(ogOut).size;

// --- Monogram G icons ------------------------------------------------------
const iconPage = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
await iconPage.setContent(`<!doctype html><html><head><style>
${fontCss}
* { box-sizing: border-box; }
html, body { margin: 0; width: 512px; height: 512px; background: transparent; }
.icon { width: 512px; height: 512px; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 34% 26%, #211C15, #0B0A08 72%); position: relative; overflow: hidden; }
.ring { position: absolute; inset: 22px; border-radius: 86px; border: 1px solid rgba(224,178,74,.35); }
.g { position: relative; font-family: "Instrument Serif", serif; font-size: 330px; line-height: 1; color: #F1E8D6; transform: translateY(-10px); }
.g span { color: #E0B24A; }
.dot { position: absolute; right: 112px; bottom: 112px; width: 24px; height: 24px; border-radius: 50%; background: #E0B24A; box-shadow: 0 0 0 10px rgba(224,178,74,.14); }
</style></head><body><div class="icon"><div class="ring"></div><div class="g">G<span>.</span></div><div class="dot"></div></div></body></html>`);
await iconPage.evaluate(() => document.fonts.ready);
const icon512 = await iconPage.screenshot({ type: "png" });
await sharp(icon512).resize(512, 512).png().toFile(path.join(root, "public/icons/icon-512.png"));
await sharp(icon512).resize(192, 192).png().toFile(path.join(root, "public/icons/icon-192.png"));
await sharp(icon512).resize(180, 180).png().toFile(path.join(root, "public/icons/apple-touch-icon.png"));

await browser.close();
console.log(`Generated public/og/gnzk-og.png (${baseUrl ? "on Designer og-base" : "built-in gradient"}, ${Math.round(ogBytes / 1024)} kB) and public/icons/*.png`);
