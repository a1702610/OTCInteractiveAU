# Installable Shelf Browse (PWA) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A standalone, installable `shelves.html` page that contains only the shelf browse, for students' phones.

**Architecture:**
- A third Vite entry, `shelves.html`, renders the existing `AppHeader`, `ShelfBrowse` and `AppFooter` unchanged.
- A hand-written web app manifest and a small service worker, both in `public/` and both scoped to `/shelves`, make the page installable and cache what students have already viewed.

**Tech Stack:** React 19, Vite 8, plain service worker (no Workbox), Vitest, Playwright MCP for checks.

**Spec:** `docs/superpowers/specs/2026-12-09-shelf-browse-pwa-design.md`

## Global Constraints
- **Do not modify:**
  - `src/player/**`
  - `src/builder/**`
  - `src/shared/**`
  - `index.html`
  - `builder.html`
  - `.github/workflows/deploy.yml`

  The only shared-file edit allowed is one added `shelves` entry in `vite.config.js` `rollupOptions.input`.
- **Page title:** `OTC Shelves`. AppHeader `appName="OTC Shelves"`. The footer shows `PRV14404 / CRICOS 04249J` (it comes from AppFooter).
- **Manifest:**
  - `name` "OTC Shelf Browse", `short_name` "OTC Shelves"
  - `start_url` "./shelves.html", `scope` "./shelves"
  - `display` "standalone"
  - `theme_color` "#140F50", `background_color` "#F4F3F7"
- **Service worker:**
  - file `public/shelves-sw.js`, registered only from the shelves entry, with `{ scope: './shelves' }`
  - image cache cap: 300 entries, oldest evicted first
- **Brand:** no new colours beyond brand tokens. No gradients, glass or emoji.
- **Git:** commit after each task. Never push. End commits with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Windows note:** run npm and vitest from `A:\OTCInteractiveAU` with an uppercase drive letter. Vitest fails to load from a lowercase `a:` cwd.

## Review Focus
1. **The service worker must never control the existing pages.** `/OTCInteractiveAU/` (the redirect to the builder), `index.html`, `builder.html` and exported modules must show `navigator.serviceWorker.controller === null`. Covered by the Task 2 Step 5 check.
2. **New deploys reach installed phones.** The HTML and JS are network-first, so a student gets the new version on the next online open, not a stale cached copy forever. Covered by Task 2 Step 1 (the `strategyFor` test).
3. **Cross-origin CDN images must not be cached as opaque responses.** Chrome counts every opaque response as about 7 MB of quota, so 300 of them would exhaust phone storage. The worker re-fetches them with `mode: 'cors'`, and raw.githubusercontent.com sends `Access-Control-Allow-Origin: *`. It caches only `response.ok`. Covered by Task 2 Step 1.
4. **Signal drop after browsing.** The page, the tiles and any already-opened shelf photos still render offline. Covered by Task 2 Step 5.
5. **iPhone standalone mode has no browser back button.** Every modal must close by its X button and by tapping the backdrop, which the existing `ShelfBrowse` already does. Covered by Task 1 Step 4.

---

### Task 1: The `shelves.html` page

**Files:**
- Create: `shelves.html` (copy the `<head>` fonts and style block of `index.html` verbatim; title `OTC Shelves`; `<div id="root">`; `<script type="module" src="/src/shelves/main.jsx">`)
- Create: `src/shelves/main.jsx`
- Modify: `vite.config.js`, adding `shelves: resolve(__dirname, 'shelves.html'),` in `rollupOptions.input`

**Interfaces:**
- Consumes: `AppHeader({ appName, subtitle?, right? })` and `AppFooter()` from `src/shared/components/`, `ShelfBrowse()` from `src/player/tabs/ShelfBrowse.jsx`, and `MotionConfig` from framer-motion.
- Produces: the `shelves` build entry, which emits `dist/shelves.html`. Task 2 adds the service-worker registration to `src/shelves/main.jsx`.

- [ ] **Step 1: Implement `src/shelves/main.jsx`.**
  - It renders `<MotionConfig reducedMotion="user">` around a full-height flex column: `<AppHeader appName="OTC Shelves" subtitle="Shelf browse" />`, then `<main>` containing a visually-hidden `<h1>OTC Shelf Browse</h1>` and `<ShelfBrowse />` inside a container with 16px side padding (`maxWidth` 1700 and centred), then `<AppFooter />`.
- [ ] **Step 2: Add the `vite.config.js` input entry.**
- [ ] **Step 3: Build and check the output.**
  - Run `npm run build`. Expected: success, and `dist/shelves.html` exists.
  - `dist/index.html` and `dist/builder.html` still exist and are otherwise unchanged.
  - Run `git diff --stat` and confirm only the three files above changed.
- [ ] **Step 4: Check in Playwright.**
  - Use your own context. Start `npm run dev -- --port 5179 --strictPort`, open `http://localhost:5179/shelves.html` at 390×844 and at 1280×800.
  - Expected:
    - the logo is at least 48px tall and its `naturalHeight` is above 0
    - the footer text is present
    - the shelf tile images load (`naturalHeight` > 0, so relative image paths resolve)
    - tapping a tile opens the shelf modal
    - tapping a product opens the product modal
    - each modal closes via its X button and via a backdrop tap
    - no console errors
    - `http://localhost:5179/` still shows the demo player locally (the redirect only applies on github.io)
  - Stop the server when done.
- [ ] **Step 5: Run `npm test`.** Expected: 17/17 pass.
- [ ] **Step 6: Commit.** Message: `feat: standalone shelves.html shelf browse page`

### Task 2: Installable (manifest, icons, service worker)

**Files:**
- Create: `public/shelves.webmanifest` with the values from Global Constraints and `icons`:
  - `shelves-icon-192.png` (192×192)
  - `shelves-icon-512.png` (512×512)
  - `shelves-icon-maskable-512.png` (512×512, `purpose: "maskable"`)
- Create the icon PNGs listed above in `public/`. Generate them once from `docs/superpowers/specs/assets/monogram.jpg` with `npx --yes sharp-cli` or ffmpeg. The maskable icon has the monogram centred in the inner 80% on a `#FFFFFF` background.
- Create: `public/shelves-sw-policy.js`. This is a classic script (no import/export) that defines `self.shelvesSwPolicy = { strategyFor, CACHE_CAP }`.
- Create: `public/shelves-sw.js`. It calls `importScripts('./shelves-sw-policy.js')` and has `install`, `activate` and `fetch` handlers.
- Modify: `shelves.html`. Add:
  - `<link rel="manifest" href="shelves.webmanifest">`
  - `<meta name="theme-color" content="#140F50">`
  - `<link rel="apple-touch-icon" href="shelves-icon-192.png">`
  - `<meta name="apple-mobile-web-app-capable" content="yes">`
  - `<meta name="apple-mobile-web-app-title" content="OTC Shelves">`
- Modify: `src/shelves/main.jsx`. Register `./shelves-sw.js` with `{ scope: './shelves' }` after `load`, only when `'serviceWorker' in navigator && import.meta.env.PROD`.
- Test: `src/shelves/swPolicy.test.js`. Keep tests out of `public/` so they never ship. The test reads `public/shelves-sw-policy.js` with `fs` and evaluates it with a fake `self` (`const self = {}; new Function('self', code)(self)`), then destructures `self.shelvesSwPolicy`.

**Interfaces:**
- Produces:
  - `strategyFor(url: string, scopeOrigin: string): 'network-first' | 'image-cache' | 'passthrough'`
  - `CACHE_CAP: 300`

- [ ] **Step 1: Write the failing tests in `src/shelves/swPolicy.test.js`.**

  ```js
  const o = 'https://a1702610.github.io'
  expect(strategyFor(o + '/OTCInteractiveAU/shelves.html', o)).toBe('network-first')
  expect(strategyFor(o + '/OTCInteractiveAU/assets/shelves-abc.js', o)).toBe('network-first')
  expect(strategyFor(o + '/OTCInteractiveAU/assets/main-abc.css', o)).toBe('network-first')
  expect(strategyFor('https://raw.githubusercontent.com/a1702610/OTCInteractiveAU/master/public/shelf-screenshots/Eyes.png', o)).toBe('image-cache')
  expect(strategyFor('https://raw.githubusercontent.com/a1702610/OTCInteractiveAU/master/public/medications/Eyes/x/front.jpg', o)).toBe('image-cache')
  expect(strategyFor(o + '/OTCInteractiveAU/shelf-screenshots/Eyes.png', o)).toBe('image-cache')
  expect(strategyFor('https://fonts.gstatic.com/s/x.woff2', o)).toBe('passthrough')
  expect(strategyFor('https://example.com/other.png', o)).toBe('passthrough')
  expect(CACHE_CAP).toBe(300)
  ```

- [ ] **Step 2: Run the tests.** Run `npx vitest run src/shelves/swPolicy.test.js`. Expected: FAIL (the policy file is missing).
- [ ] **Step 3: Implement the policy and the worker.**
  - **`strategyFor`:**
    - `image-cache`: `.png`, `.jpg`, `.jpeg` or `.webp` from the page origin or from `raw.githubusercontent.com/a1702610/OTCInteractiveAU/`.
    - `network-first`: same-origin requests otherwise.
    - `passthrough`: everything else.
  - **Worker cache names:** `shelves-shell-v1` and `shelves-images-v1`.
  - **`network-first`:** fetch, put a clone of an ok response in the shell cache, and fall back to the cache on failure.
  - **`image-cache`:**
    - Match the cache first.
    - On a miss, fetch `new Request(url, { mode: 'cors' })`.
    - Cache only when `response.ok` and `response.type !== 'opaque'`.
    - Then trim to `CACHE_CAP`, deleting the oldest keys first.
    - If the CORS fetch throws, fall back to `fetch(event.request)` without caching.
  - **`install`:** `skipWaiting()`.
  - **`activate`:** delete caches starting with `shelves-` that aren't current, then `clients.claim()`.
  - Only handle GET requests.
- [ ] **Step 4: Run `npm test`.** Expected: all pass (17 existing plus the new ones).
- [ ] **Step 5: Check the preview build in Playwright.**
  - Run `npm run build`, then `npx vite preview --port 4179 --strictPort`. Use your own context.
  - Open `/shelves.html`, then reload once. Expected:
    - `navigator.serviceWorker.controller` is not null
    - the manifest parses: `fetch('shelves.webmanifest').then(r=>r.json())` has the constraint values, and every icon returns 200
  - Open one shelf so its photos load. Set the context offline and reload. Expected: the grid tiles and that shelf's photos still render.
  - Go back online and open `/index.html` and `/builder.html`. Expected: `navigator.serviceWorker.controller === null` on both.
  - Stop the preview.
- [ ] **Step 6: Commit.** Message: `feat: installable shelves page (manifest, icons, scoped service worker)`

### Task 3: Student instructions

**Files:**
- Modify: `README.md`. Add a short "Shelf browse on your phone" section:
  - the link `https://a1702610.github.io/OTCInteractiveAU/shelves.html`
  - Android: open in Chrome → menu → Install app / Add to Home screen
  - iPhone: open in Safari → Share → Add to Home Screen
  - It needs an internet connection; shelves already viewed load faster.

- [ ] **Step 1: Add the README section.**
- [ ] **Step 2: Final checks.**
  - `npm test`: pass.
  - `GITHUB_PAGES=true npm run build`: success, and `dist/shelves.html` references `/OTCInteractiveAU/assets/`.
  - `git diff master --stat`: only the files listed in this plan, plus the spec and plan docs.
- [ ] **Step 3: Commit.** Message: `docs: student install steps for the shelf browse app`
