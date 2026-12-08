# OTCInteractiveAU (V2): Adelaide University brand redesign

**Date:** 2026-12-08
**Repo:** https://github.com/a1702610/OTCInteractiveAU (local: `A:\OTCInteractiveAU`)
**Forked from:** OTCgames V1 at commit `b8d34dc`

## Intent

V1 works well, but it looks generic and "AI-made". It has rainbow category colours, orange accents, emojis, glass and blur effects, and gold shelf planks. V2 is the same tool reskinned to Adelaide University's brand, so it can be shared with pharmacy programs at other Australian universities. The brand use is signed off by the university.

## Goals

- Follow the Adelaide University brand (Marketing Guide for Agents and Partners, July 2025) throughout both apps: the student player (`index.html`) and the lecturer builder (`builder.html`).
- Show the full horizontal Adelaide University logo on every screen of both apps.
- Show the provider numbers on every screen. Use the short form `PRV14404 / CRICOS 04249J` in footers.
- Make the shelves look like clean, believable pharmacy fixtures (direction "A1", below).
- Remove every orange from the UI, along with the other off-brand colours (`#E67E22`, `#F39C12`, `#E74C3C`, `#27AE60`, `#1ABC9C`, `#2C3E50`, `#4A90D9`, `#9B59B6`, `#8E44AD`, `#2980B9`, `#95A5A6`).
- Hosting stays the same as V1:
  - The Builder is on GitHub Pages at `https://a1702610.github.io/OTCInteractiveAU/` (redirects or links to `builder.html`, as V1 does), open to anyone.
  - The builder's Export step produces a zip that can be dropped onto Netlify.

## Non-goals

- No change to game functionality, scoring rules, question types, the authoring flow, the export format, or the data model.
- No new features.
- The medication image library and folder structure stay as they are.

## Anti-goals (failures even if it "works")

- Any game behaviour changing: drag and drop, quiz, scenarios, shelf browse, fill-in-the-blanks, the builder steps, export.
- Still looking AI-generated: gradient glows, glassmorphism, emoji icons, rainbow category chips, purple-to-blue gradient headers.
- Using the logo off-guideline. That means the purple logo, the monogram alone in place of the full logo, recolouring, stretching, going below the minimum size (48px tall on digital) or breaking clear space.

## Brand constraints (from the guide)

| Token | Hex | Role |
|---|---|---|
| Dark Blue | `#140F50` | dominant: text, header text, primary buttons |
| White | `#FFFFFF` | dominant: surfaces |
| North Terrace Purple | `#836BFF` | accent: active tab underline, focus, highlights (sparingly) |
| Bright Blue | `#1448FF` | highlight: links, primary call-to-action hover/emphasis (sparingly) |
| South East Limestone | `#F8EFE0` | alternate background: shelf units |
| Page grey (V2 addition) | `#F4F3F7` | app page background (chosen by the user) |

- **Logo.** Use the full horizontal lockup only: Dark Blue on light surfaces, White on dark surfaces. Assets are the user-supplied files in `docs/superpowers/specs/assets/` (`logo-dark.png`, `logo-white.png`, `monogram.jpg`). Copy them into `public/brand/`. The monogram is for the favicon only (convert it to PNG).
- **Fonts.** Headlines use National 2 Condensed, which is a commercial font that isn't available. The fallback is a free condensed sans that looks close: **Barlow Condensed** (500/700) from Google Fonts, with `'Arial Narrow', Arial, sans-serif` behind it. Body text uses **Roboto Serif** (Google Fonts), with Georgia behind it. Inter, from V1, is removed. If the university later supplies National 2 files, they should drop in through a single font-family token.
- **Case.** Use sentence case everywhere.

## Chosen visual direction: "A1"

The user approved this from the mockups.

- **Page:** soft grey `#F4F3F7`.
- **Header:** white bar with a hairline bottom border. The Dark Blue logo sits on the left. On the right, small text gives the app name ("OTC Training" in the player, "OTC Builder" in the builder) and the module name. Page titles stay `OTC Training` / `OTC Builder`.
- **Tabs / step nav:** white bar, condensed medium labels. The active tab has a 3px purple underline and the inactive ones are at 60% opacity. No pills, no gradients.
- **Shelf unit:** a flat Limestone panel with a 4px radius. Products stand on thin white planks (about 6px, with a 2px dark-blue-at-10% shadow line underneath). Products show as photos with no card chrome. **My call:** the library photos are JPG packshots on white backgrounds, and the image library can't change. So product images on the Limestone shelf use `mix-blend-mode: multiply`, which makes their white backgrounds melt into the shelf. The product modal and zoom views show the original image unblended.
- **Shelf heading:** condensed bold, for example "Cold & Flu · Bay 1", with the product count in muted body text on the right. The coloured gradient header band and the emoji go.
- **Footer:** hairline top border and the short provider-number line, on every screen.
- The mockup files are kept at `docs/superpowers/specs/assets/` (see "Reference mockups").

## Semantic colours (builder's call, stated here)

The game needs right/wrong feedback and grade badges. Without some distinct colours these become unreadable, so:

- **Correct:** a muted green, `#1F7A4D`, used only for correct-answer feedback.
- **Incorrect / error / destructive:** a muted red, `#B3261E`. Used for incorrect-answer feedback, Fail, builder validation errors (for example export-blocking errors in Step4_Export), and delete actions.
- **Warning / caution (my call):** no orange, no yellow. Dark Blue text on a Limestone panel, with a 3px Purple left border and an alert icon (lucide).
- **Builder type labels** (for example the orange "Drag & Drop" chip in the authoring editors): neutral chips with Dark Blue text on Limestone. Question types are told apart by their label text and lucide icon, not by colour.
- **Grade badges** (`scoreUtils.calculateGrade`):
  - HD: Dark Blue
  - D: Bright Blue
  - C: Purple
  - P: Dark Blue outline on Limestone
  - F: muted red
- No orange anywhere.
- Every text/background pair meets WCAG AA contrast.

## Category colours and emojis

Category colours and emojis come from `CATEGORY_META` in `scripts/sync-library.mjs`, which generates `src/data/products.js`.

- Remove the emojis from all UI. They can stay in the data, so the export format is unchanged.
- Replace the category colours with brand-safe values. Every category uses Dark Blue `#140F50` as its colour, except **S3 shelves**, which use Purple `#836BFF`. That flags Pharmacist-Only stock, and it matches the S2/S3 visual language in the mockups.
- Change the `CATEGORY_META` colours in the sync script and regenerate `products.js` with `npm run sync`. Hand edits to `products.js` are not allowed, because it is auto-generated.
- **Rendering ignores stored colours (my call).** Module JSON, `src/data/demoModule.js`, V1 exports and old builder drafts all carry the old `color`, `bgColor` and `emoji` values. Old V1 drafts can be in localStorage too, because GitHub Pages serves V1 and V2 from the same origin. So the UI must never paint `shelf.color` or `product.bgColor` from data. It derives the colour from the theme instead, with a helper such as `shelfAccent(shelf)`: Purple when `categoryId === 's3-shelves'` (check the real id), otherwise Dark Blue. The stored fields stay in the data, so the export format is unchanged. Also update `demoModule.js` colour values to the brand ones, so the leftover-hex check can pass.
- Builder screens that currently tint selected shelves with `shelf.color` + alpha (Step1_Setup, Step2_Authoring, Quiz) use the new token instead.
- Drag-and-drop categories have a user-editable colour in `DragDropEditor`. Keep the picker, but default it to brand colours and offer a brand swatch row.

## Approaches considered

1. **Central design tokens plus restyled shared components (chosen).**
   - Grow `src/shared/theme.js` into the single source of truth: colours, fonts, radii, spacing, shadows, semantic tokens.
   - Remove the roughly 700 hard-coded hex values and every glass/blur effect from the components.
   - Rebuild ShelfDisplay, ProductCard, the headers, tabs (PillTabSwitcher), footer and modals in the A1 style.
   - Then run Impeccable's `/critique`, `/audit` and `/polish` passes.
   - Most work, but the result is consistent and future changes happen in one place.
2. **In-place colour swap.** Find and replace off-brand hex values and restyle the shelves only. Rejected because it leaves the AI look (glass, gradients, emojis) and the scattered colours.
3. **Rewrite on Tailwind or a component library.** Rejected because it means rewriting every component, which risks the "functionality unchanged" goal.

## Repo and hosting changes

- `vite.config.js`: change `base` from `/OTCgames/` to `/OTCInteractiveAU/`.
- `.github/workflows/deploy.yml`: set `VITE_IMAGE_BASE_URL` to `https://raw.githubusercontent.com/a1702610/OTCInteractiveAU/master/public`.
- `Step4_Export.jsx`: update the comment example path. Its logic strips the base path generically, so check the export still rewrites `/OTCInteractiveAU/assets/...` to `assets/...`.
- `README.md`: rename `OTCgames` to `OTCInteractiveAU` throughout, and add a V2 note.
- `package.json` `name`: `otc-interactive-au`.
- The new repo **must be public**. Exported Netlify sites load images from raw.githubusercontent.com, and GitHub Pages on a free account requires a public repo.
- GitHub Pages must be enabled with the source set to "GitHub Actions" in the new repo's settings. This is a user action.
- **No pushing without the user's explicit go-ahead.** That is a standing user rule.
- The `.claude/` folder (Impeccable install) is gitignored and stays local.

## Verification

- Run `npm run build` and the lint with no errors.
- Click through every player tab and every builder step in the browser (Playwright), checking the logo, footer, A1 shelves, and that no orange is visible.
- Do an export round-trip: export a module from the builder, unzip it, serve it statically, and confirm the player works with images.
- Behaviour parity: run the same module through V1 and V2 and get the same scoring outcomes.
- Grep `src/` and `scripts/` for the old off-brand hex values. None should be left.

## Left to the builder

- Exact spacing, radii and type scale within the A1 direction.
- How the shared components are split.
- Motion. Keep it subtle, keep framer-motion where it already exists, and add no new motion flourishes.
- Modal and empty-state styling that follows the tokens.

## Reference mockups

The A1 mockup HTML and the logo PNGs are copied into `docs/superpowers/specs/assets/` for reference.
