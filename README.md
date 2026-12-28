# GNZK — portfolio demo (`demo/portfolio`)

A working demo of the GNZK studio site: a living, animated portfolio for **HYDRA** and **Antiphon**. It is built as a Next.js App Router application with real client-side route transitions, a shared-element hand-off from each product card to its page, the Antiphon film, a HYDRA architecture diagram, a screenshot lightbox, and a contact form with a small backend.

> **Demo only.** This branch is not deployed to `gnzk.dev`, not merged into `main`, and does not change the existing site or either product repository. Content is in English.

## Quick start

Requirements: Node 24 and npm 11.

```bash
npm ci
npm run dev          # development server on http://localhost:3000
```

Production build locally:

```bash
npm run build
npm start            # http://localhost:3000 (PORT=3100 npm start for another port)
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run lint` | ESLint with `eslint-config-next` (flat config) |
| `npm run test:e2e` | Playwright suite on port 3100; starts the production server itself (run `npm run build` first) |
| `npm run media:prepare` | Rebuilds `public/media/**` WebP files and the key visual from the approved local sources (see comments in the script) |
| `npm run og:generate` | Rebuilds `public/og/gnzk-og.png` and `public/icons/*.png` from local fonts and assets |
| `node scripts/capture-evidence.mjs` | Starts a temporary production server and writes QA screenshots + a WebM/MP4 walkthrough to the shared `qa/builder` folder (run `npm run build` first) |

## Routes

| Route | What is there |
| --- | --- |
| `/` | Hero with the key visual and floating product cards, principles bar, **Selected work** cards, **Approach**, **Contact** form |
| `/antiphon` | Product hero, film (`01 / Film`), capability bento (`02 / Capability`), screenshot gallery with lightbox (`03 / Gallery`), closing CTA, next project |
| `/hydra` | Product hero, animated architecture diagram (`01 / Architecture`), capability bento (`02 / Capability`), deployment section (`03 / Deployment`), closing CTA, next project |
| `/api/health` | `GET` → `{ "ok": true }` |
| `/api/contact` | `POST` contact form endpoint, see below |
| anything else | Styled 404 page |

Also generated: `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/og/gnzk-og.png`, `/icons/icon-192.png`, `/icons/icon-512.png`.

## What is animated (and how)

- **Route transitions:** internal links use a small client `SmartLink` + `router.push`; Next keeps the root layout (header, footer, scroll progress) mounted. The new view fades/slides in, and a thin route-progress sweep appears on the top edge. Back/forward and direct URLs work normally.
- **Shared element:** each product image frame registers itself (`SharedFrame`). On a card click, a `motion` overlay clones the image rectangle and animates it to the product hero frame (and back from `All work`), then swaps to the real frame. It also works for browser back/forward and on 390 px. Under `prefers-reduced-motion: reduce`, no overlay is created.
- **`whileInView` reveals:** section copy and cards rise 26 px and fade in once. The HYDRA diagram draws its SVG lines with `pathLength`, then runs small pulses along them.
- **Pointer effects:** the hero visual and product cards tilt and parallax on fine pointers only; the accent glow on cards follows the cursor through CSS variables. Touch devices get a stable composition.
- **Film:** before pressing play there is no `<video>` element and no request to the film URL. On play, a `<video controls autoplay>` with sound is mounted; on error a visible message and fallback link appear; “Back to poster” removes the player.
- **Gallery:** clicking a thumbnail opens a `layoutId` lightbox; `Esc` and arrows work; focus is trapped and returns to the thumbnail.
- **Mobile menu:** full-screen overlay, staggered links, focus trap, `Esc` closes and returns focus to the toggle, body scroll is locked.
- **Reduced motion:** global CSS and JS checks disable floating, parallax, shared-element travel and ring pulses; content and navigation stay fully usable.

## Backend (demo)

### `GET /api/health`

Returns `{ "ok": true }`.

### `POST /api/contact`

JSON body: `{ "name": string, "email": string, "message": string, "company": string }` (the last field is a hidden honeypot).

- Validation: name 2–80 characters, valid e-mail address (max 254), message 10–4000 characters.
- Control characters are stripped and values are trimmed. The JSONL writer uses `JSON.stringify`, so newlines in a message stay inside one JSON object.
- Honeypot `company`: if filled, the request is rejected with `400`.
- Rate limit: 5 requests per minute per IP (`x-forwarded-for` / `x-real-ip`), in memory, no external dependency. The 6th returns `429` with a `Retry-After` header and a readable error.
- Valid messages are appended to `DATA_DIR/messages.jsonl` (default `./data/messages.jsonl`). `data/` is git-ignored.
- Responses: `{ "ok": true }` or `{ "ok": false, "error": "…", "fields"?: { … } }` with status `400`, `429` or `500`.

**No e-mail is sent in this demo.** Messages stay in the JSONL file on the server.

Next step for a real deployment (e.g. on Dell): read new entries and send them through Zoho SMTP (`smtp.zoho.eu`, port 465/587) using an app-specific password stored only in environment variables. Keep `contact@gnzk.dev` as the sender and set a `Reply-To` from the form. That integration is intentionally not implemented here.

## Docker

Files: `Dockerfile` (multi-stage, `node:24-alpine`, `output: "standalone"`, runtime drops to the unprivileged `nextjs` user), `docker-compose.yml`, `docker-entrypoint.sh`, `.dockerignore`.

```bash
cp .env.example .env      # optional; NEXT_PUBLIC_SITE_URL is only for metadata
docker compose config     # validate the compose file
docker compose up --build -d
curl http://localhost:3000/api/health
docker compose logs -f web
```

- Service `web` publishes `3000:3000`, mounts `./data:/app/data` and uses `restart: unless-stopped`.
- The entrypoint fixes ownership of the bind-mounted `./data` directory, then drops privileges with `su-exec nextjs`.
- The image builds with `NEXT_STANDALONE=1`, which enables `output: "standalone"` in `next.config.ts`. Local `npm run build && npm start` uses the regular Next server, so `npm start` works outside Docker too.
- **Verification note:** Docker was not installed on the build machine, so the image build and `docker compose up` were not executed there. The compose file and entrypoint were checked statically; build and run the image on the Dell host before relying on it.

## Project layout

```text
app/
  layout.tsx            root layout, fonts, metadata, persistent header/footer
  page.tsx              home (passes whether the key visual exists)
  antiphon/page.tsx     Antiphon route + metadata
  hydra/page.tsx        HYDRA route + metadata
  not-found.tsx         404
  api/health/route.ts
  api/contact/route.ts
  manifest.ts robots.ts sitemap.ts globals.css
components/
  TransitionProvider.tsx  shared-element overlay, scroll snapshots, route progress
  SmartLink.tsx           anchor + client navigation + optional shared transition
  SharedFrame.tsx         registers image frames
  SiteHeader.tsx SiteFooter.tsx ScrollProgress.tsx Reveal.tsx
  HomeView.tsx HomeHeroVisual/FallbackHeroArt/ProductCard
  AntiphonView.tsx AntiphonFilm.tsx Gallery.tsx
  HydraView.tsx HydraDiagram.tsx
  ContactSection.tsx icons.tsx
lib/content.ts          links, products, copy, gallery metadata
public/
  media/**              optimized WebP screenshots from Antiphon and HYDRA
  hero/**               key visual A (desktop + mobile crop)
  og/gnzk-og.png        social image (1200×630)
  icons/**              simple G monogram (192/512/apple)
scripts/
  prepare-media.mjs     WebP pipeline (sharp) from local sources
  generate-og.mjs       OG image and icons (Playwright + sharp)
tests/site.spec.ts      Playwright end-to-end checks
```

## Assets and credits

- **Key visual:** Graphic Designer's recommended variant A, `hero-keyart-a.png` (1400×1400), converted to `public/hero/hero-keyart-a.webp` (≈86 kB) plus a portrait crop for screens ≤720 px. Variants B/C and `og-base.png` remain in the shared design folder and are not committed here.
- **OG image:** `scripts/generate-og.mjs` composes the wordmark and headline on top of Designer's `og-base.png` when that file is present; otherwise it draws a self-contained gradient fallback.
- **Antiphon screenshots and poster:** from the Antiphon Public Preview media folder and `promo-poster.jpg`; only WebP derivatives are committed.
- **HYDRA screenshots:** `hub.png` and `github-social-preview.png` from the HYDRA repository docs; WebP derivatives committed.
- **Film:** streamed from the GitHub user-attachments URL given in the brief; it is never bundled into the repository.
- **Fonts:** `@fontsource/instrument-serif`, `@fontsource-variable/manrope`, `@fontsource/jetbrains-mono` (self-hosted by Next, no Google Fonts request at runtime).
- **Icons:** own inline SVG line set; no icon library.
- No logo, mascot, invented clients, testimonials or metrics were added. The wordmark is typographic `GNZK` with the `K` in gold.

### Replacing the key visual

1. Drop the new square artwork over `C:\Users\Gozno\OpenBot\Shared\gnzk-site-demo\design\hero-keyart-a.png` (or update the path in `scripts/prepare-media.mjs`).
2. Run `npm run media:prepare` to regenerate `public/hero/hero-keyart-a.webp` and `hero-keyart-a-mobile.webp`.
3. If `public/hero/hero-keyart-a.webp` is missing, the home page automatically shows the built-in SVG/CSS fallback art, so the site never depends on the file being present.

## Accessibility and performance notes

- Semantic landmarks, one `h1` per page, descriptive English `alt` text, skip link, visible `:focus-visible`.
- Mobile menu and lightbox trap focus and close on `Esc`; lightbox also supports arrow keys and backdrop click.
- Contrast on the dark palette was chosen for body text ≥4.5:1; accents are used for large text, labels and decoration.
- Screenshots are pre-resized to WebP (most 15–95 kB); hero images use `fetchPriority="high"`, the rest lazy-load. No runtime image optimizer is required.
- The only animation library is `motion`; everything else is custom CSS.

## Deliberately out of scope

- E-mail delivery through Zoho SMTP, CRM or newsletter signup.
- Deployment to `gnzk.dev`, DNS changes, GitHub Pages configuration.
- Admin panel or CMS; content lives in `lib/content.ts` and components.
- User accounts, payments, analytics/telemetry, blog.
- Any changes to the Antiphon or HYDRA repositories.
