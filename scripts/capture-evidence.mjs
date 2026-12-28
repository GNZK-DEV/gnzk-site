// Captures the evidence for the GNZK demo: screenshots at 1440x900 and 390x844,
// plus a 20-40 s WebM (and MP4 when ffmpeg is available) walkthrough.
// Usage: npm run build && node scripts/capture-evidence.mjs
import { chromium } from "@playwright/test";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync, rmSync, existsSync, copyFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = "C:/Users/Gozno/OpenBot/Shared/gnzk-site-demo/qa/builder";
const shots = path.join(out, "screenshots");
const videoDir = path.join(out, "_video-tmp");
const dataDir = path.join(root, "tests", ".data-evidence");
const PORT = 3200;
const BASE = `http://127.0.0.1:${PORT}`;

rmSync(shots, { recursive: true, force: true });
rmSync(videoDir, { recursive: true, force: true });
rmSync(dataDir, { recursive: true, force: true });
mkdirSync(shots, { recursive: true });
mkdirSync(videoDir, { recursive: true });
mkdirSync(dataDir, { recursive: true });

const server = spawn("npm run start", {
  cwd: root,
  shell: true,
  env: { ...process.env, PORT: String(PORT), DATA_DIR: dataDir },
  stdio: "ignore",
});

async function waitForHealth() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {
      // not ready yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Server did not become healthy");
}

function stopServer() {
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    server.kill("SIGTERM");
  }
}

async function settleHero(page, ms = 1200) {
  await page.waitForTimeout(ms);
}

async function scrollToSection(page, selector, offset = -88, wait = 850) {
  await page.evaluate(
    ({ sel, off }) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY + off;
      window.scrollTo(0, Math.max(0, y));
    },
    { sel: selector, off: offset },
  );
  await page.waitForTimeout(wait);
}

async function scrollToCard(page, testId, offset = -110, wait = 850) {
  await page.evaluate(
    ({ id, off }) => {
      const el = document.querySelector(`[data-testid="${id}"]`);
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY + off;
      window.scrollTo(0, Math.max(0, y));
    },
    { id: testId, off: offset },
  );
  await page.waitForTimeout(wait);
}

async function fillContactSuccess(page, tag) {
  await scrollToSection(page, "#contact", -70, 700);
  await page.fill("#contact-name", "QA Evidence");
  await page.fill("#contact-email", "qa@example.com");
  await page.fill("#contact-message", `Screenshot evidence ${tag}: a short message stored locally by the demo server.`);
  await page.locator('[data-testid="contact-submit"]').click();
  await page.locator('[data-testid="contact-success"]').waitFor({ state: "visible" });
  await page.waitForTimeout(900);
}

async function captureDesktop(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  const shot = async (name) => {
    await page.screenshot({ path: path.join(shots, `${name}.png`) });
    console.log("shot", name);
  };

  // Home
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await settleHero(page, 1500);
  await shot("desktop-01-home-hero");
  await scrollToSection(page, "#work", -70, 1000);
  await shot("desktop-02-home-portfolio");
  await scrollToCard(page, "product-card-antiphon", -120, 1000);
  await shot("desktop-03-home-portfolio-antiphon");
  await fillContactSuccess(page, "desktop");
  await shot("desktop-04-home-contact-success");

  // Home -> HYDRA via the shared-element card, capturing a frame mid-flight
  await scrollToCard(page, "product-card-hydra", -110, 900);
  await page.locator('[data-testid="product-card-hydra"] .card-hit').click();
  await page.locator('[data-testid="shared-overlay"]').waitFor({ state: "visible" });
  await page.waitForTimeout(230);
  await shot("desktop-05-shared-transition-hydra");
  await page.waitForTimeout(900);

  // HYDRA
  await shot("desktop-06-hydra-hero");
  await scrollToSection(page, ".diagram-panel", -112, 2000);
  await shot("desktop-07-hydra-diagram");
  await scrollToSection(page, "#capability", -70, 900);
  await shot("desktop-08-hydra-capability");
  await scrollToSection(page, "#deployment", -70, 1000);
  await shot("desktop-09-hydra-deployment");

  // Antiphon
  await page.goto(`${BASE}/antiphon`, { waitUntil: "networkidle" });
  await settleHero(page, 1300);
  await shot("desktop-10-antiphon-hero");
  await scrollToSection(page, "#film", -70, 900);
  await shot("desktop-11-antiphon-film-before");
  await page.locator('[data-testid="film-play"]').click();
  await page.waitForFunction(() => {
    const v = document.querySelector('[data-testid="film-video"]');
    return v && v.currentTime > 1.4 && !v.paused;
  }, null, { timeout: 45000 });
  await page.waitForTimeout(350);
  await shot("desktop-12-antiphon-film-playing");
  await page.locator('[data-testid="film-close"]').click();
  await page.waitForTimeout(500);
  await scrollToSection(page, "#gallery", -70, 1000);
  await shot("desktop-13-antiphon-gallery");
  await page.locator('[data-testid="gallery-thumb-results-timeline"]').click();
  await page.locator('[data-testid="lightbox"]').waitFor({ state: "visible" });
  await page.waitForTimeout(900);
  await shot("desktop-14-antiphon-lightbox");
  await page.keyboard.press("Escape");

  await ctx.close();
}

async function captureMobile(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "no-preference",
  });
  const page = await ctx.newPage();
  const shot = async (name) => {
    await page.screenshot({ path: path.join(shots, `${name}.png`) });
    console.log("shot", name);
  };

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await settleHero(page, 1500);
  await shot("mobile-01-home-hero");

  // Mobile menu
  await page.locator(".menu-toggle").click();
  await page.locator("#mobile-menu").waitFor({ state: "visible" });
  await page.waitForTimeout(900);
  await shot("mobile-02-home-menu");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);

  await scrollToCard(page, "product-card-hydra", -80, 900);
  await shot("mobile-03-home-portfolio-hydra");
  await scrollToCard(page, "product-card-antiphon", -80, 900);
  await shot("mobile-04-home-portfolio-antiphon");
  await fillContactSuccess(page, "mobile");
  await shot("mobile-05-home-contact-success");

  await page.goto(`${BASE}/hydra`, { waitUntil: "networkidle" });
  await settleHero(page, 1300);
  await shot("mobile-06-hydra-hero");
  await scrollToSection(page, ".diagram-panel", -88, 2200);
  await shot("mobile-07-hydra-diagram");
  await scrollToSection(page, "#deployment", -70, 1000);
  await shot("mobile-08-hydra-deployment");

  await page.goto(`${BASE}/antiphon`, { waitUntil: "networkidle" });
  await settleHero(page, 1300);
  await shot("mobile-09-antiphon-hero");
  await scrollToSection(page, "#film", -70, 900);
  await shot("mobile-10-antiphon-film-before");
  await page.locator('[data-testid="film-play"]').click();
  await page.waitForFunction(() => {
    const v = document.querySelector('[data-testid="film-video"]');
    return v && v.currentTime > 1.2;
  }, null, { timeout: 45000 });
  await page.waitForTimeout(300);
  await shot("mobile-11-antiphon-film-playing");
  await page.locator('[data-testid="film-close"]').click();
  await page.waitForTimeout(450);
  await scrollToSection(page, "#gallery", -70, 900);
  await shot("mobile-12-antiphon-gallery");
  await page.locator('[data-testid="gallery-thumb-testcases-yaml"]').click();
  await page.locator('[data-testid="lightbox"]').waitFor({ state: "visible" });
  await page.waitForTimeout(900);
  await shot("mobile-13-antiphon-lightbox");
  await page.keyboard.press("Escape");

  await ctx.close();
}

async function captureVideo(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  const t0 = Date.now();
  const wait = (ms) => page.waitForTimeout(ms);
  const elapsed = () => ((Date.now() - t0) / 1000).toFixed(1);

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await wait(2200); // hero entrance

  // Scroll to the portfolio with the mouse wheel.
  for (let i = 0; i < 7; i++) {
    await page.mouse.wheel(0, 240);
    await wait(130);
  }
  await wait(700);
  console.log("video: at portfolio", elapsed());

  // Hover the HYDRA card so tilt and cursor glow are visible.
  const hydraCard = page.locator('[data-testid="product-card-hydra"]');
  const hb = await hydraCard.boundingBox();
  if (hb) {
    await page.mouse.move(hb.x + hb.width * 0.45, hb.y + hb.height * 0.4, { steps: 12 });
    await wait(500);
    await page.mouse.move(hb.x + hb.width * 0.7, hb.y + hb.height * 0.55, { steps: 14 });
    await wait(700);
  }

  // Card -> HYDRA shared element.
  await hydraCard.locator(".card-hit").click();
  await page.waitForURL(/\/hydra$/);
  await wait(1300);
  console.log("video: on hydra", elapsed());

  // Scroll to the diagram and let it draw.
  for (let i = 0; i < 8; i++) {
    await page.mouse.wheel(0, 240);
    await wait(110);
  }
  await wait(2600);

  // Back to the portfolio via the shared element.
  for (let i = 0; i < 10; i++) {
    await page.mouse.wheel(0, -320);
    await wait(70);
  }
  await wait(500);
  await page.getByRole("link", { name: "All work" }).click();
  await page.waitForURL(/\/$/);
  await wait(1400);
  console.log("video: back home", elapsed());

  // Antiphon card -> shared element.
  const antiphonCard = page.locator('[data-testid="product-card-antiphon"]');
  await antiphonCard.scrollIntoViewIfNeeded();
  await wait(600);
  const ab = await antiphonCard.boundingBox();
  if (ab) {
    await page.mouse.move(ab.x + ab.width * 0.6, ab.y + ab.height * 0.45, { steps: 10 });
    await wait(500);
  }
  await antiphonCard.locator(".card-hit").click();
  await page.waitForURL(/\/antiphon$/);
  await wait(1300);
  console.log("video: on antiphon", elapsed());

  // Scroll to the film and play it.
  await page.evaluate(() => {
    const el = document.querySelector("#film");
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70);
  });
  await wait(900);
  await page.locator('[data-testid="film-play"]').click();
  await page.waitForFunction(() => {
    const v = document.querySelector('[data-testid="film-video"]');
    return v && v.currentTime > 3.2;
  }, null, { timeout: 45000 });
  await wait(600);
  console.log("video: film played", elapsed());
  await page.locator('[data-testid="film-close"]').click();
  await wait(600);

  // Scroll to the next-project link and go to the second product.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await wait(1200);
  await page.locator(".next-project").click();
  await page.waitForURL(/\/hydra$/);
  await wait(1700);
  console.log("video: next project hydra", elapsed());

  const video = page.video();
  await ctx.close();
  if (video) {
    const src = await video.path();
    const dest = path.join(out, "gnzk-demo-1440.webm");
    copyFileSync(src, dest);
    console.log("video saved", dest);
    const ffmpeg = spawnSync("ffmpeg", ["-y", "-i", dest, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "21", "-movflags", "+faststart", "-an", path.join(out, "gnzk-demo-1440.mp4")], { encoding: "utf8" });
    if (ffmpeg.status === 0) {
      console.log("mp4 saved");
    } else {
      console.log("ffmpeg mp4 conversion skipped/failed:", (ffmpeg.stderr || "").split("\n").slice(-3).join(" "));
    }
  }
}

let exitCode = 0;
try {
  await waitForHealth();
  const browser = await chromium.launch();
  await captureDesktop(browser);
  await captureMobile(browser);
  await captureVideo(browser);
  await browser.close();
  console.log("Evidence saved to", out);
} catch (err) {
  console.error("Evidence capture failed:", err);
  exitCode = 1;
} finally {
  stopServer();
  rmSync(videoDir, { recursive: true, force: true });
  await new Promise((r) => setTimeout(r, 800));
  // The server is stopped; exit after stdio flushes.
  process.exit(exitCode);
}
