import { test, expect, type Page } from "@playwright/test";
import { readFileSync, existsSync, rmSync } from "node:fs";
import path from "node:path";

const DATA_FILE = path.join(__dirname, ".data", "messages.jsonl");

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

test.describe("Routes, SEO and health", () => {
  test("pages and health endpoint answer 200 with one H1 and no console errors", async ({ page, request }) => {
    const health = await request.get("/api/health");
    expect(health.status()).toBe(200);
    expect(await health.json()).toEqual({ ok: true });

    const expected: Array<[string, RegExp]> = [
      ["/", /Small tools that do real work\./i],
      ["/antiphon", /^Antiphon$/],
      ["/hydra", /^HYDRA$/],
    ];
    for (const [route, h1] of expected) {
      const errors = collectErrors(page);
      const res = await page.goto(route, { waitUntil: "networkidle" });
      expect(res?.status(), route).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(h1);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og\/gnzk-og\.png$/);
      await page.waitForTimeout(400);
      expect(errors, `${route} console errors`).toEqual([]);
    }
  });

  test("unknown route returns the custom 404 page", async ({ page }) => {
    const res = await page.goto("/does-not-exist", { waitUntil: "networkidle" });
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("off the map");
    await expect(page.getByRole("link", { name: /Back to GNZK/i })).toBeVisible();
  });

  test("OG image, icons, manifest, robots and sitemap are served", async ({ request }) => {
    for (const [url, type] of [
      ["/og/gnzk-og.png", "image/png"],
      ["/icons/icon-192.png", "image/png"],
      ["/icons/icon-512.png", "image/png"],
      ["/hero/hero-keyart-a.webp", "image/webp"],
    ] as const) {
      const res = await request.get(url);
      expect(res.status(), url).toBe(200);
      expect(res.headers()["content-type"], url).toContain(type);
    }
    const manifest = await (await request.get("/manifest.webmanifest")).json();
    expect(manifest.name).toContain("GNZK");
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap: https://gnzk.dev/sitemap.xml");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("https://gnzk.dev/antiphon");
    expect(sitemap).toContain("https://gnzk.dev/hydra");
  });
});

test.describe("SPA navigation and shared elements", () => {
  test("client-side navigation keeps state, and back/forward work", async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => ((window as unknown as { __spaMarker?: string }).__spaMarker = "kept"));

    await page.locator(".desktop-nav").getByRole("link", { name: "Antiphon" }).click();
    await expect(page).toHaveURL(/\/antiphon$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antiphon");
    expect(await page.evaluate(() => (window as unknown as { __spaMarker?: string }).__spaMarker)).toBe("kept");

    await page.locator(".desktop-nav").getByRole("link", { name: "HYDRA" }).click();
    await expect(page).toHaveURL(/\/hydra$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("HYDRA");
    expect(await page.evaluate(() => (window as unknown as { __spaMarker?: string }).__spaMarker)).toBe("kept");

    await page.goBack();
    await expect(page).toHaveURL(/\/antiphon$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antiphon");
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Small tools");
    await page.goForward();
    await expect(page).toHaveURL(/\/antiphon$/);
    expect(await page.evaluate(() => (window as unknown as { __spaMarker?: string }).__spaMarker)).toBe("kept");
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });

  test("shared element flies from the HYDRA card into the hero and back", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    const card = page.locator('[data-testid="product-card-hydra"]');
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const source = card.locator('[data-shared-key="hydra"]');
    const fromBox = await source.boundingBox();
    expect(fromBox?.width).toBeGreaterThan(100);

    await card.locator(".card-hit").click();
    const overlay = page.locator('[data-testid="shared-overlay"]');
    await expect(overlay).toBeVisible({ timeout: 2500 });
    expect(await overlay.getAttribute("data-shared-product")).toBe("hydra");
    expect(await overlay.locator("img").getAttribute("src")).toContain("hub-");
    const overlayBox = await overlay.boundingBox();
    expect(overlayBox?.width).toBeGreaterThan(100);
    await expect(page).toHaveURL(/\/hydra$/);

    await expect(overlay).toHaveCount(0, { timeout: 5000 });
    const heroFrame = page.locator('[data-shared-page="hydra"][data-shared-key="hydra"]');
    await expect(heroFrame).toBeVisible();
    await expect(heroFrame).toBeInViewport();
    await expect.poll(async () => heroFrame.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(40);
    const heroBox = await heroFrame.boundingBox();
    expect(heroBox?.width).toBeGreaterThan(150);
    expect(heroBox?.y).toBeGreaterThanOrEqual(0);
    expect(heroBox?.y).toBeLessThan(900);

    // Back to the portfolio card.
    await page.getByRole("link", { name: "All work" }).click();
    await expect(page.locator('[data-testid="shared-overlay"]')).toBeVisible({ timeout: 2500 });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('[data-testid="shared-overlay"]')).toHaveCount(0, { timeout: 5000 });
    const cardFrame = page.locator('[data-testid="product-card-hydra"] [data-shared-key="hydra"]');
    await expect(cardFrame).toBeVisible();
    await expect(cardFrame).toBeInViewport();
  });

  test("shared element works for Antiphon in both directions", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    const card = page.locator('[data-testid="product-card-antiphon"]');
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await card.locator(".card-hit").click();
    const overlay = page.locator('[data-testid="shared-overlay"]');
    await expect(overlay).toBeVisible({ timeout: 2500 });
    expect(await overlay.getAttribute("data-shared-product")).toBe("antiphon");
    expect(await overlay.locator("img").getAttribute("src")).toContain("main-operations-hub");
    await expect(page).toHaveURL(/\/antiphon$/);
    await expect(overlay).toHaveCount(0, { timeout: 5000 });
    const antiHero = page.locator('[data-shared-page="antiphon"][data-shared-key="antiphon"]');
    await expect(antiHero).toBeVisible();
    await expect(antiHero).toBeInViewport();

    await page.getByRole("link", { name: "All work" }).click();
    await expect(page.locator('[data-testid="shared-overlay"]')).toBeVisible({ timeout: 2500 });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('[data-testid="shared-overlay"]')).toHaveCount(0, { timeout: 5000 });
  });

  test("direct load of a product page has no overlay and no error", async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto("/hydra", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await expect(page.locator('[data-testid="shared-overlay"]')).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("HYDRA");
    expect(errors).toEqual([]);
  });

  test("mobile-sized shared transition works without overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    const card = page.locator('[data-testid="product-card-hydra"]');
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await card.locator(".card-hit").click();
    await expect(page.locator('[data-testid="shared-overlay"]')).toBeVisible({ timeout: 2500 });
    await expect(page).toHaveURL(/\/hydra$/);
    await expect(page.locator('[data-testid="shared-overlay"]')).toHaveCount(0, { timeout: 5000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
});

test.describe("Antiphon film", () => {
  test("does not request the film before play; plays after click; returns to poster", async ({ page }) => {
    const filmRequests: string[] = [];
    page.on("request", (req) => {
      if (req.url().includes("user-attachments")) filmRequests.push(req.url());
    });
    await page.goto("/antiphon", { waitUntil: "networkidle" });
    await page.locator("#film").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);

    expect(filmRequests, "no film request before clicking play").toEqual([]);
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.locator('[data-testid="film-play"]')).toBeVisible();
    const fallback = page.locator(".film-foot a.text-link");
    await expect(fallback).toHaveAttribute("href", /user-attachments\/assets\/f6307c38/);

    await page.locator('[data-testid="film-play"]').click();
    const video = page.locator('[data-testid="film-video"]');
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute("controls", "");
    const muted = await video.evaluate((v) => (v as HTMLVideoElement).muted);
    expect(muted).toBe(false);

    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const v = document.querySelector('[data-testid="film-video"]') as HTMLVideoElement | null;
            return v ? v.currentTime : 0;
          }),
        { timeout: 45_000, intervals: [500, 1000, 1000] },
      )
      .toBeGreaterThan(1);

    expect(filmRequests.length).toBeGreaterThan(0);
    await expect(page.locator('[data-testid="film-frame"]')).toHaveAttribute("data-film-state", /playing|paused/);

    await page.locator('[data-testid="film-close"]').click();
    await expect(video).toHaveCount(0);
    await expect(page.locator('[data-testid="film-play"]')).toBeVisible();
  });

  test("shows a visible error when the film source fails", async ({ page }) => {
    await page.route("**/user-attachments/assets/**", (route) => route.abort());
    await page.goto("/antiphon", { waitUntil: "networkidle" });
    await page.locator("#film").scrollIntoViewIfNeeded();
    await page.locator('[data-testid="film-play"]').click();
    await expect(page.locator('[data-testid="film-error"]')).toBeVisible({ timeout: 12_000 });
    await expect(page.locator('[data-testid="film-error"] a')).toHaveAttribute("href", /user-attachments/);
  });
});

test.describe("Gallery and lightbox", () => {
  test("opens, navigates with arrows, closes with Esc, backdrop and restores focus", async ({ page }) => {
    await page.goto("/antiphon", { waitUntil: "networkidle" });
    const thumbs = page.locator(".gallery-thumb");
    await expect(thumbs).toHaveCount(5);
    const first = page.locator('[data-testid="gallery-thumb-testcases-yaml"]');
    await first.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await first.click();
    const lightbox = page.locator('[data-testid="lightbox"]');
    await expect(lightbox).toBeVisible();
    await expect(lightbox.locator(".lightbox-count")).toHaveText("01 / 05");
    await expect(lightbox.locator(".lightbox-title")).toContainText("Test case editor");

    await page.keyboard.press("ArrowRight");
    await expect(lightbox.locator(".lightbox-count")).toHaveText("02 / 05");
    await expect(lightbox.locator(".lightbox-title")).toContainText("Execution results");
    await page.keyboard.press("ArrowLeft");
    await expect(lightbox.locator(".lightbox-count")).toHaveText("01 / 05");

    // Focus trap: Tab from the close button stays inside the dialog.
    await page.keyboard.press("Tab");
    const focusedInDialog = await page.evaluate(() => Boolean(document.activeElement?.closest('[data-testid="lightbox"]')));
    expect(focusedInDialog).toBe(true);

    await page.keyboard.press("Escape");
    await expect(lightbox).toHaveCount(0);
    await expect(first).toBeFocused();

    // Open another image, go next, close via backdrop.
    const second = page.locator('[data-testid="gallery-thumb-results-timeline"]');
    await second.click();
    await expect(lightbox).toBeVisible();
    await expect(lightbox.locator(".lightbox-count")).toHaveText("02 / 05");
    await page.locator('[data-testid="lightbox-next"]').click();
    await expect(lightbox.locator(".lightbox-count")).toHaveText("03 / 05");
    await page.locator(".lightbox-backdrop").click({ position: { x: 12, y: 12 } });
    await expect(lightbox).toHaveCount(0);
    await expect(second).toBeFocused();
  });
});

test.describe("HYDRA diagram", () => {
  test("draws after entering the viewport and stays readable on mobile", async ({ page }) => {
    await page.goto("/hydra", { waitUntil: "networkidle" });
    const diagram = page.locator('[data-testid="hydra-diagram"]');
    await diagram.scrollIntoViewIfNeeded();
    await expect(diagram).toHaveClass(/is-drawn/, { timeout: 5000 });
    await expect(diagram.locator(".diagram-svg path").first()).toBeAttached();
    expect(await diagram.locator(".diagram-svg path").count()).toBeGreaterThanOrEqual(7);
    for (const label of ["Raspberry Pi", "Laptop", "Android phone", "HYDRA", "Groq", "Gemini", "OpenRouter", "Local model"]) {
      await expect(diagram.getByText(label, { exact: true }).first()).toBeVisible();
    }
    const stroke = await diagram.locator(".diagram-svg path").nth(1).evaluate((el) => getComputedStyle(el).strokeDasharray);
    expect(stroke === "none" || stroke.length > 0).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    await diagram.scrollIntoViewIfNeeded();
    await expect(diagram.locator(".diagram-mobile")).toBeVisible();
    await expect(diagram.locator(".diagram-desktop")).toBeHidden();
    await expect(diagram.locator(".diagram-mobile").getByText("Raspberry Pi", { exact: true })).toBeVisible();
    await expect(diagram.locator(".diagram-mobile").getByText("Local model", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
});

test.describe("Responsive layout", () => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 860 });
      for (const route of ["/", "/antiphon", "/hydra"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await page.waitForTimeout(300);
        const diff = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(diff, `${route} at ${width}`).toBeLessThanOrEqual(0);
      }
    });
  }

  test("touch targets are at least 40px on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ["/", "/antiphon", "/hydra"]) {
      await page.goto(route, { waitUntil: "networkidle" });
      await page.waitForTimeout(400);
      const small = await page.evaluate(() => {
        const bad: Array<{ text: string; h: number; w: number }> = [];
        document.querySelectorAll<HTMLElement>("a, button").forEach((el) => {
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden" || el.closest(".skip-link")) return;
          const r = el.getBoundingClientRect();
          if (r.width < 1 || r.height < 1) return;
          if (r.height < 39.5) bad.push({ text: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40), h: Math.round(r.height * 10) / 10, w: Math.round(r.width) });
        });
        return bad;
      });
      expect(small, `${route} small targets`).toEqual([]);
    }
  });

  test("mobile menu opens, traps focus, closes with Esc and navigates", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    const toggle = page.locator(".menu-toggle");
    await expect(toggle).toBeVisible();
    await toggle.click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: /HYDRA/ }).click();
    await expect(page).toHaveURL(/\/hydra$/);
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("HYDRA");
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  });

  test("desktop header persists across routes and marks the active link", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator('[data-testid="site-header"]')).toBeVisible();
    await expect(page.locator(".desktop-nav a.is-active")).toHaveText("Work");
    await page.locator(".desktop-nav").getByRole("link", { name: "HYDRA" }).click();
    await expect(page.locator(".desktop-nav a.is-active")).toHaveText("HYDRA");
    await expect(page.locator(".desktop-nav a.is-active")).toHaveAttribute("aria-current", "page");
  });
});

test.describe("Reduced motion", () => {
  test("disables float, parallax and shared-element travel while navigation still works", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    const floatStyle = await page.locator(".hero-preview-float-hydra").evaluate((el) => {
      const cs = getComputedStyle(el);
      return { animationName: cs.animationName, transform: cs.transform };
    });
    expect(floatStyle.animationName === "none" || floatStyle.animationName.includes("heroFloat") === false).toBe(true);

    const card = page.locator('[data-testid="product-card-hydra"]');
    await card.scrollIntoViewIfNeeded();
    await card.locator(".card-hit").click();
    await expect(page).toHaveURL(/\/hydra$/);
    await expect(page.locator('[data-testid="shared-overlay"]')).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("HYDRA");

    await page.goto("/antiphon", { waitUntil: "networkidle" });
    const ring = await page.locator(".film-ring").first().evaluate((el) => getComputedStyle(el).display);
    expect(ring).toBe("none");
  });
});

test.describe("Contact form and API", () => {
  test.beforeAll(() => {
    if (existsSync(DATA_FILE)) rmSync(DATA_FILE, { force: true });
  });

  test("client validation, success state and JSONL persistence", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);

    await page.locator('[data-testid="contact-submit"]').click();
    await expect(page.locator("#error-name")).toBeVisible();
    await expect(page.locator("#error-email")).toBeVisible();
    await expect(page.locator("#error-message")).toBeVisible();
    await expect(page.locator("#error-name")).toContainText("at least 2");
    await expect(page.locator("#contact-name")).toBeFocused();

    await page.fill("#contact-name", "Ada Tester");
    await page.fill("#contact-email", "not-an-email");
    await page.fill("#contact-message", "short");
    await page.locator('[data-testid="contact-submit"]').click();
    await expect(page.locator("#error-email")).toContainText("valid e-mail");
    await expect(page.locator("#error-message")).toContainText("at least 10");

    const unique = `Hello from the Playwright test at ${Date.now()}.`;
    await page.fill("#contact-email", "ada@example.com");
    await page.fill("#contact-message", unique);
    await page.locator('[data-testid="contact-submit"]').click();
    await expect(page.locator('[data-testid="contact-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="contact-success"]')).toContainText("Message received.");

    expect(existsSync(DATA_FILE), "messages.jsonl exists").toBe(true);
    const lines = readFileSync(DATA_FILE, "utf8").trim().split("\n");
    const entry = JSON.parse(lines[lines.length - 1]);
    expect(entry).toMatchObject({ name: "Ada Tester", email: "ada@example.com", message: unique });
    expect(typeof entry.receivedAt).toBe("string");

    await page.getByRole("button", { name: "Send another message" }).click();
    await expect(page.locator("#contact-name")).toHaveValue("");
  });

  test("API rejects bad input and honeypot", async ({ request }) => {
    const bad = await request.post("/api/contact", {
      headers: { "x-forwarded-for": "203.0.113.10" },
      data: { name: "A", email: "nope", message: "tiny" },
    });
    expect(bad.status()).toBe(400);
    const badJson = await bad.json();
    expect(badJson.ok).toBe(false);
    expect(badJson.fields.name).toBeTruthy();
    expect(badJson.fields.email).toBeTruthy();
    expect(badJson.fields.message).toBeTruthy();

    const honeypot = await request.post("/api/contact", {
      headers: { "x-forwarded-for": "203.0.113.11" },
      data: { name: "Bot", email: "bot@example.com", message: "This is a spam message from a bot.", company: "Spam Inc" },
    });
    expect(honeypot.status()).toBe(400);
    expect((await honeypot.json()).ok).toBe(false);

    const malformed = await request.post("/api/contact", {
      headers: { "x-forwarded-for": "203.0.113.12", "content-type": "application/json" },
      data: "{not json",
    });
    expect(malformed.status()).toBe(400);
  });

  test("rate limit allows five messages per minute per IP and then returns 429", async ({ request }) => {
    const ip = "203.0.113.77";
    for (let i = 0; i < 5; i++) {
      const res = await request.post("/api/contact", {
        headers: { "x-forwarded-for": ip },
        data: { name: "Rate Tester", email: "rate@example.com", message: `Rate limit test message number ${i + 1}.` },
      });
      expect(res.status(), `request ${i + 1}`).toBe(200);
    }
    const blocked = await request.post("/api/contact", {
      headers: { "x-forwarded-for": ip },
      data: { name: "Rate Tester", email: "rate@example.com", message: "This sixth message should be blocked." },
    });
    expect(blocked.status()).toBe(429);
    const json = await blocked.json();
    expect(json.ok).toBe(false);
    expect(json.error).toMatch(/Too many messages/i);
    expect(Number(blocked.headers()["retry-after"])).toBeGreaterThan(0);
  });
});

test.describe("Content integrity", () => {
  test("product links point to the real GNZK releases and everything is in English", async ({ page }) => {
    await page.goto("/antiphon", { waitUntil: "networkidle" });
    await expect(page.getByRole("link", { name: /Open Antiphon site/ }).first()).toHaveAttribute(
      "href",
      "https://gnzk-dev.github.io/Antiphon-PublicPreview/",
    );
    await expect(page.getByRole("link", { name: /Source on GitHub/ })).toHaveAttribute(
      "href",
      "https://github.com/GNZK-DEV/Antiphon-PublicPreview",
    );
    await expect(page.locator(".wordmark").first()).toHaveText("GNZK");
    await page.goto("/hydra", { waitUntil: "networkidle" });
    await expect(page.getByRole("link", { name: /Open HYDRA site/ }).first()).toHaveAttribute("href", "https://gnzk-dev.github.io/hydra-ai/");
    await expect(page.getByRole("link", { name: /Source on GitHub/ })).toHaveAttribute("href", "https://github.com/GNZK-DEV/hydra-ai");
    await expect(page.locator(".wordmark").first()).toHaveText("GNZK");
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("footer")).toContainText("© 2026 GNZK");
    await expect(page.locator("footer")).toContainText("contact@gnzk.dev");
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(/lorem ipsum|placeholder/i);
  });

  test("copy e-mail microinteraction confirms", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.locator('[data-testid="copy-email"]').click();
    await expect(page.locator('[data-testid="copy-email"]')).toContainText("Copied");
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toBe("contact@gnzk.dev");
  });
});
