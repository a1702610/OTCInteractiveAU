# OTCInteractiveAU V2 Brand Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reskin the V1 OTC tool (player and builder) to the Adelaide University brand in the approved "A1" direction, without changing any game behaviour, and repoint hosting to the new repo.

**Architecture:**
- `src/shared/theme.js` becomes the single token source.
- New shared `AppHeader` and `AppFooter` components carry the logo and provider numbers on every screen.
- Components stop reading colours from data (`shelf.color`, `product.bgColor`) and derive them from tokens.
- Impeccable passes finish the polish.

**Tech Stack:** React 19, Vite 8, framer-motion, lucide-react, Vitest (new, unit tests for pure logic only), Playwright MCP for visual checks, Impeccable skills (installed in `.claude/`).

**Spec:** `docs/superpowers/specs/2026-12-08-v2-brand-redesign-design.md`. Read it first. The mockup is at `docs/superpowers/specs/assets/mockup-a1-a2.html`, card "A1".

## Global Constraints

- **No functional changes.** Do not change state logic, scoring, question flow, export format, data model, or builder steps. Only styling, markup and colour sources change.
- **Brand colours:**

  | Name | Hex |
  |---|---|
  | Dark Blue | `#140F50` |
  | White | `#FFFFFF` |
  | Purple | `#836BFF` |
  | Bright Blue | `#1448FF` |
  | Limestone | `#F8EFE0` |
  | Page grey | `#F4F3F7` |

- **Semantic colours:**
  - correct: `#1F7A4D`
  - incorrect, error, destructive: `#B3261E`
  - warning: Dark Blue text on Limestone with a 3px Purple left border and a lucide `AlertTriangle` icon.
- **Banned hex values** must not appear anywhere in `src/` or `scripts/`: `#E67E22 #F39C12 #E74C3C #27AE60 #1ABC9C #2C3E50 #4A90D9 #9B59B6 #8E44AD #2980B9 #95A5A6 #7da5ff #5dda8a #f87171 #e8d8a8 #c9ab5a #8b6914 #C9A227 #1a1560 #0e0b3d`.
- **No glass effects or gradients:** no `backdropFilter`, no `blur(`, and no `linear-gradient` in UI chrome.
- **No emojis** rendered in the UI. Emoji fields may stay in the data.
- **Fonts:**
  - Headlines: `'Barlow Condensed', 'Arial Narrow', Arial, sans-serif` (weights 500/700).
  - Body: `'Roboto Serif', Georgia, serif`.
  - Remove Inter.
  - Use sentence case.
- **Logo:**
  - Use the full horizontal logo only. Dark (`logo-dark.png`) goes on light surfaces.
  - Rendered height is at least 48px.
  - Never recolour it, stretch it, or use the purple variant.
  - It appears on every player screen and every builder step.
- **Footer:** every screen shows `PRV14404 / CRICOS 04249J`.
- **Page titles** stay `OTC Training` (index.html) and `OTC Builder` (builder.html).
- **Contrast:** every text/background pair passes WCAG AA (4.5:1 for body text).
- **Git:**
  - Commit after each task.
  - **Never push.** The user pushes or explicitly asks.
  - End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **The exported Netlify zip must contain the logo.**
   - `collectAssets` in `Step4_Export.jsx` copies only `entry.file` and `entry.css`, not `entry.assets`. An imported 37 KB logo PNG would therefore be missing from the zip.
   - Task 4 extracts the function and adds a test that includes `assets`.
2. **Opening an old V1 module or draft must still look on-brand.**
   - Old modules carry `#E67E22` and similar values in `shelf.color` and `product.bgColor`, and GitHub Pages serves V1 and V2 from the same origin, so old drafts load too.
   - Task 2 tests `shelfAccent` against stored rainbow colours.
3. **Grade badge colours must stay readable and distinct.**
   - Task 2 tests that `calculateGrade` returns only token colours and that each white-on-colour pair passes AA.
4. **Product photos must not show as white boxes on the Limestone shelf, and zoom and modal views must not be colour-shifted.**
   - Task 5 checks both in a Playwright screenshot.
5. **The GitHub Pages build must use the new base path and image CDN.**
   - Task 1 checks that the built `dist/index.html` references `/OTCInteractiveAU/assets/`.
   - Task 4's export check confirms the rewrite to `assets/`.

---

### Task 1: Repoint repo identity and hosting

**Files:**
- Modify: `vite.config.js:103` (`base`)
- Modify: `.github/workflows/deploy.yml` (`VITE_IMAGE_BASE_URL`)
- Modify: `package.json` (`name`)
- Modify: `README.md`
- Modify: `src/builder/steps/Step4_Export.jsx:131` (comment only)

- [ ] **Step 1:** In `vite.config.js`, set `base: process.env.GITHUB_PAGES ? '/OTCInteractiveAU/' : '/'`.
- [ ] **Step 2:** In `deploy.yml`, set `VITE_IMAGE_BASE_URL: https://raw.githubusercontent.com/a1702610/OTCInteractiveAU/master/public`.
- [ ] **Step 3:** Make the remaining identity changes:
  - `package.json`: set `"name": "otc-interactive-au"`.
  - `README.md`: replace every `OTCgames` with `OTCInteractiveAU`, and add a one-paragraph "V2: Adelaide University branded edition" note at the top.
  - `Step4_Export.jsx`: update the comment example to `/OTCInteractiveAU/assets/foo.js`.
- [ ] **Step 4: Verify.**
  - Run: `GITHUB_PAGES=true npm run build && grep -o '/OTCInteractiveAU/assets/[^"]*' dist/index.html | head -1`
    Expected: one match.
  - Run: `grep -rn "OTCgames" --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=docs .`
    Expected: no output.
- [ ] **Step 5: Commit.** Message: `chore: repoint repo identity and hosting to OTCInteractiveAU`

---

### Task 2: Design tokens, brand colour helpers, grade colours

**Files:**
- Modify: `package.json` (add devDependency `vitest`, script `"test": "vitest run"`)
- Rewrite: `src/shared/theme.js`
- Create: `src/shared/brand.js`
- Modify: `src/shared/utils/scoreUtils.js`
- Test: `src/shared/brand.test.js`, `src/shared/utils/scoreUtils.test.js`

**Interfaces:**
- Produces, in `theme.js`:
  - `export const tokens`, with keys:
    - colours: `darkBlue, white, purple, brightBlue, limestone, pageBg, text, textMuted, border, correct, incorrect`
    - fonts: `fontHeadline, fontBody`
    - shape: `radius` (4)
    - shadow: `plankShadow` (`'0 2px 0 rgba(20,15,80,0.10)'`)
  - Keep the `colors`, `playerTheme` and `builderTheme` exports, remapped to the new tokens with no gradients or rgba glass, so existing imports keep compiling.
- Produces, in `brand.js`:
  - `shelfAccent(shelf: {categoryId?: string}) => string`: returns `tokens.purple` when `categoryId === 's3-shelves'`, otherwise `tokens.darkBlue`. It ignores `shelf.color`.
  - `contrastRatio(fg: string, bg: string) => number`: WCAG relative-luminance ratio for `#RRGGBB`.
- Produces, in `scoreUtils.js`: `calculateGrade` keeps its signature. Colours change to:

  | Grade | `color` | `outline` |
  |---|---|---|
  | HD | darkBlue | — |
  | D | brightBlue | — |
  | C | purple | — |
  | P | limestone | `true` |
  | F | incorrect | — |

  For P, the badge renders as Dark Blue text with a Dark Blue border on Limestone.

- [ ] **Step 1: Write failing tests.**
  - In `brand.test.js`:

    ```js
    expect(shelfAccent({ categoryId: 's3-shelves', color: '#2C3E50' })).toBe('#836BFF')
    expect(shelfAccent({ categoryId: 'gastrointestinal', color: '#E67E22' })).toBe('#140F50')
    expect(shelfAccent({})).toBe('#140F50')
    expect(contrastRatio('#FFFFFF', '#140F50')).toBeGreaterThan(15)
    expect(contrastRatio('#140F50', '#F8EFE0')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#140F50', '#F4F3F7')).toBeGreaterThanOrEqual(4.5)
    ```

  - In `scoreUtils.test.js`:
    - For pct in `[95, 80, 70, 55, 10]`:
      - `calculateGrade(pct).color` is one of the brand/semantic token hexes.
      - The banned set does not contain it.
      - For non-outline grades, `contrastRatio('#FFFFFF', color) >= 4.5`.
    - `calculateGrade(55).outline === true`.
- [ ] **Step 2:** Run `npm i -D vitest && npm test`. Expected: FAIL (`brand.js` missing, colours wrong).
- [ ] **Step 3:** Implement `theme.js`, `brand.js` and the `scoreUtils` colours as above.
- [ ] **Step 4:** Run `npm test`. Expected: PASS. If `#1448FF` fails white-text AA (it should pass at about 5.9), report it rather than changing the brand colour.
- [ ] **Step 5:** Commit: `feat: brand design tokens, shelfAccent, on-brand grade colours`

---

### Task 3: Fonts, page background, favicon, brand assets

**Files:**
- Modify: `index.html`, `builder.html`
- Create: `src/shared/assets/brand/logo-dark.png`, `logo-white.png` (copied from `docs/superpowers/specs/assets/`)
- Create: `public/favicon.png` (converted from `monogram.jpg`)
- Delete: `public/favicon.svg` usage from both HTML files

- [ ] **Step 1:** In both HTML files:
  - Replace the Inter `<link>` with Google Fonts `Barlow+Condensed:wght@500;700` and `Roboto+Serif:opsz,wght@8..144,400;8..144,600`.
  - Set the body to `font-family: 'Roboto Serif', Georgia, serif; background: #F4F3F7; color: #140F50`.
  - Remove the gradient body background.
  - Add `h1,h2,h3,h4 { font-family: 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif; }`.
  - Point the favicon at `favicon.png`, using a relative `href` so the exported zip resolves it.
- [ ] **Step 2:** Copy the logos into `src/shared/assets/brand/`. Put them under `src/`, not `public/`, so Vite fingerprints them and they enter the manifest. Convert `monogram.jpg` to a 64×64 `public/favicon.png` with any available tool (for example `npx sharp-cli`). If no tool works, copy it as `favicon.jpg` and adjust the link.
- [ ] **Step 3: Verify.**
  - `npm run dev`, then open `/` and `/builder.html` with Playwright.
  - `getComputedStyle(document.body).fontFamily` starts with `"Roboto Serif"`.
  - The background is `rgb(244, 243, 247)`.
- [ ] **Step 4:** Commit: `feat: brand fonts, page background, favicon and logo assets`

---

### Task 4: Brand chrome on every screen, and the export includes it

**Files:**
- Create: `src/shared/components/AppHeader.jsx`, `src/shared/components/AppFooter.jsx`
- Create: `src/builder/services/exportAssets.js`; test `src/builder/services/exportAssets.test.js`
- Modify: `src/builder/steps/Step4_Export.jsx` (use `collectAssets` from the service)
- Modify: `src/player/PlayerApp.jsx` (header, footer)
- Modify: `src/builder/BuilderApp.jsx` (wrap `StepComponent` with header and footer)
- Modify: each `src/builder/steps/Step*.jsx` that renders its own top bar (remove the duplicated title bar and keep the step's page heading)

**Interfaces:**
- Produces: `AppHeader({ appName: string, subtitle?: string, right?: ReactNode })`.
  - White bar with a 1px `tokens.border` bottom border.
  - Dark logo at 48px height on the left, imported via `import logoDark from '../assets/brand/logo-dark.png'`.
  - On the right: `appName` above `subtitle`, in small muted body text, then `right`.
  - Sticky top.
- Produces: `AppFooter()`, with a hairline top border and the text `PRV14404 / CRICOS 04249J`, in muted 11px body font.
- Produces: `collectAssets(manifest: object, key: string, visited?: Set<string>) => string[]`. It returns `entry.file`, `entry.css[]` and `entry.assets[]`, recursing through `imports`.

- [ ] **Step 1: Write the failing test.** With manifest `{ 'index.html': { file: 'assets/main.js', css: ['assets/main.css'], assets: ['assets/logo-dark-abc.png'], imports: ['_shared'] }, '_shared': { file: 'assets/shared.js', assets: ['assets/x.png'] } }`, expect `collectAssets(m, 'index.html')` to equal `['assets/main.js','assets/main.css','assets/logo-dark-abc.png','assets/shared.js','assets/x.png']`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (module missing).
- [ ] **Step 3:** Move `collectAssets` into `exportAssets.js`, add `assets`, and import it in `Step4_Export.jsx`.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Build `AppHeader` and `AppFooter`.
  - In `PlayerApp`, replace the gradient header with `AppHeader appName="OTC Training" subtitle={moduleName}`. The score display (`Star`) and Demo Mode go in `right`, styled with tokens.
  - Add `AppFooter` at the bottom of the flex column.
  - In `BuilderApp`, render `AppHeader appName="OTC Builder" subtitle={state.moduleName}` and `AppFooter` around `StepComponent`.
  - Remove any per-step header bars that would now duplicate it.
- [ ] **Step 6: Verify.**
  - With Playwright, on `/` and every builder step (0–4): the logo `<img>` is visible with `naturalHeight > 0` and `getBoundingClientRect().height >= 48`, and the footer text is present.
  - Export round-trip:
    1. `npm run dev:builder`, then use the builder to create a minimal module and export it.
    2. Unzip into a scratch folder.
    3. Confirm a `logo-dark-*.png` exists in `assets/`.
    4. Serve with `npx serve` and confirm the logo renders in the exported player.
- [ ] **Step 7:** Commit: `feat: branded header and footer on every screen; export includes image assets`

---

### Task 5: A1 shelves and product display

**Files:**
- Modify: `src/shared/components/ShelfDisplay.jsx`, `ProductCard.jsx`, `ProductModal.jsx`, `ShelfModal.jsx`
- Modify: `src/player/tabs/ShelfBrowse.jsx`

**Interfaces:**
- Consumes: `tokens`, `shelfAccent` (Task 2).

- [ ] **Step 1:** Rebuild `ShelfDisplay` to match mockup A1.
  - **Heading:** remove the coloured gradient band and the emoji. Use a condensed bold heading `{shelf.label}{shelfNumber>1 ? ` · Bay ${shelfNumber}` : ''}` with a 3px `shelfAccent(shelf)` left rule. The product count sits right-aligned in muted text.
  - **Unit:** Limestone panel, radius 4, no border glow.
  - **Planks:** each row ends in a 6px white plank with `tokens.plankShadow`, inset 8px.
  - Keep all props, modes, drag handlers and the modal behaviour identical.
- [ ] **Step 2:** Update `ProductCard`.
  - Remove card chrome and the `bgColor` usage.
  - On shelves (`size="md"`), set the image to `mix-blend-mode: multiply`.
  - **Selected state:** 2px `tokens.brightBlue` outline with 2px offset.
  - **Hover:** a lift of up to 4px. Keep the framer-motion that already exists.
  - Keep the zoom button, but make it a Dark Blue round icon button using lucide.
- [ ] **Step 3:** `ProductModal` and `ShelfModal`:
  - White surface, radius 4, Dark Blue 50% scrim, no blur.
  - Images unblended (`mix-blend-mode: normal`).
  - Headings in condensed font.
- [ ] **Step 4:** `ShelfBrowse`: remove the glass and emojis, and use tokens for its labels and poster screenshots frame.
- [ ] **Step 5: Verify.**
  - Use Playwright screenshots of the Shelf Browse tab (demo module) and an open product modal.
  - On the shelf, product images have no visible white rectangles against Limestone.
  - In the modal, the image is unblended.
  - Run `grep -nE "backdropFilter|blur\(|linear-gradient" src/shared/components/Shelf* src/shared/components/Product* src/player/tabs/ShelfBrowse.jsx`. Expected: no output.
- [ ] **Step 6:** Commit: `feat: A1 limestone shelves and clean product display`

---

### Task 6: Player tabs and game components

**Files:**
- Modify: `src/shared/components/PillTabSwitcher.jsx` (keep the name and props, change the look)
- Modify: `src/player/PlayerApp.jsx` (the `ALL_TABS` labels lose their emojis: `Shelf browse`, `Scenarios`, `Quiz`, `Drag & drop`)
- Modify: `src/player/tabs/Quiz.jsx`, `Scenarios.jsx`, `DragDropTab.jsx`
- Modify: `src/shared/components/QuizEngine.jsx`, `DragDropQuestion.jsx`, `FillInBlanksPlayer.jsx`, `ScoreFloat.jsx`, `ProgressBar.jsx`

- [ ] **Step 1:** Restyle `PillTabSwitcher`:
  - White bar, condensed 500 labels, active tab with a 3px Purple underline, inactive at 60% opacity.
  - No pill backgrounds.
  - Keyboard and focus behaviour unchanged, with a visible Purple focus ring.
- [ ] **Step 2:** In each listed component:
  - Replace every hard-coded hex and rgba with a token.
  - Correct feedback uses `tokens.correct`; incorrect uses `tokens.incorrect`.
  - Shelf tints (`questionShelf.color` in `Quiz.jsx:96`) use `shelfAccent(questionShelf)`.
  - Grade badges read `grade.color` and `grade.outline` (Task 2).
  - Remove glass, blur and gradients.
  - Progress bar: Dark Blue fill on a Limestone track.
  - ScoreFloat: Dark Blue text.
- [ ] **Step 3: Verify.**
  - Using Playwright on the demo module, play one question in each tab (Scenarios, Quiz, Drag & drop, Fill in the blanks if present), answering one right and one wrong. Screenshot the feedback states and the final score screen.
  - Behaviour check: compare scores and grades against V1 (`A:\OTC Games`, `npm run dev`) for the same answers. They must be identical.
  - Run `grep -rnE "backdropFilter|blur\(|linear-gradient" src/player src/shared/components`. Expected: no output.
- [ ] **Step 4:** Commit: `feat: on-brand player tabs, feedback and scoring visuals`

---

### Task 7: Builder screens

**Files:**
- Modify: `src/builder/steps/Step0_Home.jsx`, `Step1_Setup.jsx`, `Step2_Authoring.jsx`, `Step3_Preview.jsx`, `Step4_Export.jsx`
- Modify: `src/builder/steps/authoring/*.jsx` (DragDrop, FillInBlanks, MCQ, Quiz, Scenario, TrueFalse editors)

- [ ] **Step 1:** In all builder files:
  - Use tokens for every colour.
  - Remove glass, blur and gradients.
  - Buttons:
    - Primary: Dark Blue fill, white text, hover Bright Blue.
    - Secondary: white with a Dark Blue 1px border.
    - Destructive: `tokens.incorrect` text and border.
  - Validation errors use `tokens.incorrect`.
  - Warnings use the warning style from Global Constraints.
- [ ] **Step 2:** Selected-shelf tints in `Step1_Setup.jsx:128-130` and `Step2_Authoring.jsx:103-105` use `shelfAccent(shelf)` (border, plus the same colour at about 10% alpha for the background) instead of `shelf.color`. Remove the shelf emojis from the chips.
- [ ] **Step 3:** Question-type chips in the editors use the neutral style (Dark Blue text on Limestone) and the matching lucide icon, with no per-type colours.
- [ ] **Step 4:** In `DragDropEditor`:
  - Keep the colour `<input>`.
  - Default new categories to `#140F50`.
  - Add a swatch row with Dark Blue, Purple, Bright Blue and Limestone (Limestone gets a Dark Blue border).
- [ ] **Step 5: Verify.**
  - Using Playwright, walk Step 0 → 4, creating a module with one of each question type.
  - Screenshot each step.
  - Trigger one validation error on Step 4 and screenshot it.
  - Run `grep -rnE "backdropFilter|blur\(|linear-gradient" src/builder`. Expected: no output.
- [ ] **Step 6:** Commit: `feat: on-brand builder screens`

---

### Task 8: Data colours

**Files:**
- Modify: `scripts/sync-library.mjs:29-37` (`CATEGORY_META` colours) and `:156` (fallback `#95A5A6`)
- Regenerate: `src/data/products.js` (via script only)
- Modify: `src/data/demoModule.js` (colour values only)

- [ ] **Step 1:** In `CATEGORY_META`:
  - Set every `color` to `#140F50`, except `'S3 shelves'`, which gets `#836BFF`.
  - Set the fallback to `#140F50`.
  - Leave the emojis in place.
- [ ] **Step 2:** Run `npm run sync`. If it needs the image library path and fails, run `npm run sync-library` with the local `public/medications` (check the script's argument handling). Do not hand-edit `products.js`.
- [ ] **Step 3:** In `demoModule.js`, replace the banned hex values in `color` and `bgColor` fields with `#140F50` (S3 shelves get `#836BFF`).
- [ ] **Step 4: Verify.** Run the banned-hex grep over `src/` and `scripts/`, case-insensitive, using the list in Global Constraints.
  Expected: no output. `npm test` and `npm run build` pass.
- [ ] **Step 5:** Commit: `chore: brand-safe category colours in data`

---

### Task 9: Impeccable polish and final verification

- [ ] **Step 1:** Run `/impeccable init`. Give it the spec's Intent, brand table and anti-goals as product context, so it writes `PRODUCT.md`.
- [ ] **Step 2:** Run `/critique`, then `/audit`, on the player (`/`) and the builder (`/builder.html`).
  - Apply fixes that stay inside the Global Constraints.
  - Reject any suggestion that changes behaviour, adds features, introduces non-brand colours, or adds decorative motion. List rejected suggestions in the commit message body.
- [ ] **Step 3:** Run `/polish` on the same pages, with the same filter.
- [ ] **Step 4: Final checks.**

  | Check | Expected |
  |---|---|
  | `npm run lint` | no errors |
  | `npm test` | PASS |
  | `GITHUB_PAGES=true npm run build` | OK |
  | Banned-hex grep | empty |
  | `grep -rnE "backdropFilter\|blur\(" src` | empty |
  | Emoji render check: Playwright `document.body.innerText` on every tab and step, matched against `/\p{Extended_Pictographic}/u` | no match |

  Then repeat the full export round-trip from Task 4 Step 6, and the V1/V2 score-parity check from Task 6 Step 3.
- [ ] **Step 5:** Commit: `polish: impeccable critique/audit/polish passes`
- [ ] **Step 6:** Report to the user with screenshots of the player shelf, a quiz feedback state, and builder Step 1 and Step 4. Remind them that nothing has been pushed, and that pushing to `master` triggers the GitHub Pages deploy.
