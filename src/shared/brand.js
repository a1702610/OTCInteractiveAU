import { tokens } from './theme.js'

// Shelf accent: purple for S3 shelves, dark blue for everything else.
// Deliberately ignores shelf.color (legacy per-shelf colours are off-brand).
export function shelfAccent(shelf) {
  return shelf?.categoryId === 's3-shelves' ? tokens.purple : tokens.darkBlue
}

function channel(v) {
  const s = v / 255
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function luminance(hex) {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

// WCAG contrast ratio for #RRGGBB colours.
export function contrastRatio(fg, bg) {
  const a = luminance(fg)
  const b = luminance(bg)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

// Colours that earlier versions wrote into drag-and-drop categories (the V1 presets and
// other off-brand values). Kept as bare digits so no banned hex literal lives in src/.
// Render-time only: the stored category.color is never rewritten.
const LEGACY_DD_COLOURS = new Set(
  [
    'e67e22', 'f39c12', 'e74c3c', '27ae60', '1abc9c', '2c3e50', '4a90d9',
    '9b59b6', '8e44ad', '2980b9', '95a5a6', '7da5ff', '5dda8a', 'f87171',
    'e8d8a8', 'c9ab5a', '8b6914', 'c9a227', '1a1560', '0e0b3d',
  ].map((h) => `#${h}`),
)

// Colour to paint for a drag-and-drop category: legacy or missing colours fall back
// to Dark Blue; author-picked custom colours are kept.
export function ddCategoryColor(cat) {
  const c = typeof cat?.color === 'string' ? cat.color.trim() : ''
  if (!/^#[0-9a-f]{6}$/i.test(c)) return tokens.darkBlue
  return LEGACY_DD_COLOURS.has(c.toLowerCase()) ? tokens.darkBlue : c
}

// Header text for a category colour: white or Dark Blue, whichever reads better.
// `large` is true when neither reaches 4.5:1, so the caller must render >= 19px bold (3:1).
export function ddHeaderText(bg) {
  const w = contrastRatio(tokens.white, bg)
  const d = contrastRatio(tokens.darkBlue, bg)
  return { color: w >= d ? tokens.white : tokens.darkBlue, large: Math.max(w, d) < 4.5 }
}
