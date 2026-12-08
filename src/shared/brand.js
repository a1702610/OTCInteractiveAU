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
