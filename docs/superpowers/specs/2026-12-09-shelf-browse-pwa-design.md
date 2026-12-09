# Installable shelf browse (PWA): design

**Date:** 2026-12-09
**Size:** small change

## Intent
Students can save the shelf browse to their phone's home screen (Android and iPhone) and open it like an app, to explore the pharmacy shelves and read product packs. It costs nothing to run and involves no app stores.

## Goals
- A standalone page at `https://a1702610.github.io/OTCInteractiveAU/shelves.html` (a sibling of `builder.html`, so the shared components' relative image paths resolve unchanged) with only the shelf browse:
  - the shelf grid
  - opening a shelf
  - tapping a product to see its photo and zoom
- It installs to the home screen. On Android it gets an install prompt; on iPhone, Share → Add to Home Screen. It opens full screen with its own name and icon.
- Online only. Anything already viewed (page, shelf tiles, product photos) is kept on the phone, so it reloads fast and survives brief signal drops.
- The A1 brand matches the main site, including the logo and the `PRV14404 / CRICOS 04249J` footer.

## Non-goals
- Full offline use.
- App Store and Google Play listings.
- Scenarios, quiz and drag & drop.
- Smaller copies of the product photos.

## Anti-goals
- **Changing existing behaviour.** Any change to the existing player, builder, exported modules, or the root-to-builder redirect counts as a failure.
- **Breaking existing scope.** The service worker must not control or cache the existing pages.

## Constraints
- **Reuse, don't modify.** Reuse `ShelfBrowse`, `AppHeader` and `AppFooter` as they are. Don't edit them.
- **One shared-file change.** The only edit to a shared file is one added entry in `vite.config.js`'s `rollupOptions.input`. `deploy.yml` stays unchanged, because `dist/` already ships everything.
- **Image source.** Images load from the same source as the main site: the `VITE_IMAGE_BASE_URL` CDN on Pages, and local files in dev.
- **Service worker scope.** The worker's scope is `/OTCInteractiveAU/shelves` only, which prefix-matches just `shelves.html`.

## Approaches
1. **New page, hand-written manifest and small service worker, no new libraries. Chosen by the user.** This is the most isolated option and easy to read.
2. **The same page via `vite-plugin-pwa`.** It handles updates automatically, but it adds a dependency and build config that also runs for the existing builds. Not chosen.
3. **A separate repo or site copy.** The shelves would drift out of sync. Dropped.

## Design
- **Page.** New `shelves.html` at the repo root with a small entry, `src/shelves/main.jsx`. The entry renders `AppHeader` (app name "OTC Shelves"), then `ShelfBrowse`, then `AppFooter`, inside `MotionConfig reducedMotion="user"`. The page title is "OTC Shelves".
- **Manifest.** `public/shelves.webmanifest` sets:
  - name "OTC Shelf Browse" and short name "OTC Shelves"
  - start URL `./shelves.html`, scope `./shelves`
  - `display: standalone`
  - theme colour Dark Blue `#140F50` and background page grey `#F4F3F7`
  - icons at 192 and 512 px, plus a maskable 512, generated once from the university monogram (`docs/superpowers/specs/assets/monogram.jpg`)
  - The page also gets iPhone meta tags: `apple-touch-icon`, `apple-mobile-web-app-capable` and title.
- **Service worker.** `public/shelves-sw.js` (registered with scope `./shelves`), registered only by the new page.
  - Page and app code: network first, falling back to the cache, so updates arrive on the next visit.
  - Shelf tiles and product photos: cache first, kept in a capped cache (about 300 entries, oldest dropped first) so phones don't fill up.
  - Old cache versions are deleted on activate.
- **Sharing.** Add a README note with the link and the install steps for students. My call.

## Left to the builder
- Exact cache cap and cache names.
- Icon padding for the maskable version.
- Whether to show a small "Install" hint on Android using the `beforeinstallprompt` event. The default is no; the browser's own prompt is enough.
