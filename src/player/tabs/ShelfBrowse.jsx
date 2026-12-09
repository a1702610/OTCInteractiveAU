import React from 'react'
import { shelves as ALL_SHELVES, products as ALL_PRODUCTS } from '../../data/products.js'
import { ProductModal } from '../../shared/components/ProductModal.jsx'
import { ProductCard } from '../../shared/components/ProductCard.jsx'
import { X } from 'lucide-react'
import { tokens } from '../../shared/theme.js'
import { shelfAccent } from '../../shared/brand.js'
import { useDialog, useMediaQuery } from '../../shared/hooks.js'
import { SCREENS, PROMO_FILE } from './shelfScreens.js'
import { SHELF_TILE_SIZES } from './shelfTileSizes.js'
import '../../shared/ui.css'

// Same CDN base as medication images — VITE_IMAGE_BASE_URL set by GitHub Pages workflow
const SCREENSHOT_BASE = import.meta.env.VITE_IMAGE_BASE_URL || '.'

function screenshotUrl(file) {
  return `${SCREENSHOT_BASE}/shelf-screenshots/${encodeURIComponent(file)}`
}

// Condensed label header shared by every tile
function tileHeaderStyle(muted) {
  return {
    display: 'block',
    padding: '6px 6px 5px',
    background: tokens.white,
    borderBottom: `1px solid ${tokens.border}`,
    textAlign: 'center',
    fontFamily: tokens.fontHeadline,
    fontSize: 15,
    fontWeight: 700,
    color: muted ? tokens.textMuted : tokens.text,
    lineHeight: 1.2,
    overflowWrap: 'anywhere',
  }
}

const tileFrame = {
  borderRadius: tokens.radius,
  overflow: 'hidden',
  border: `1px solid ${tokens.border}`,
  background: tokens.white,
}

// Every tile body takes the promo artwork's proportions (603 × 1079), so all
// shelves are the same size. Short shelves continue the Limestone panel below
// their last row; taller shelves scale down to fit, top-aligned.
const TILE_ASPECT = '603 / 1079'
const tileBody = {
  aspectRatio: TILE_ASPECT,
  background: tokens.limestone,
  overflow: 'hidden',
}
const tileImage = {
  width: '100%',
  height: '100%',
  display: 'block',
  objectFit: 'contain',
  objectPosition: 'top center',
}

export function ShelfBrowse() {
  const [activeScreen, setActiveScreen] = React.useState(null)
  const [activeProduct, setActiveProduct] = React.useState(null)

  return (
    <>
      {/* V1 arrangement: 5 columns on desktop, fewer on narrower screens (ui.css),
          every tile the same size as the promo panel */}
      <div className="otc-shelf-grid">
        {SCREENS.map((screen) => {
          // The university promo tile keeps its sanctioned artwork and is not interactive.
          if (screen.file === PROMO_FILE) {
            return (
              <div key={screen.file} style={{ ...tileFrame, position: 'relative' }}>
                <div style={tileHeaderStyle(true)}>{screen.label}</div>
                <div style={{ ...tileBody, background: tokens.white }}>
                  <img
                    src={screenshotUrl(screen.file)}
                    alt={screen.label}
                    style={{ ...tileImage, objectFit: 'cover' }}
                    loading="lazy"
                  />
                </div>
              </div>
            )
          }

          if (screen.shelfId === null) {
            return (
              <div key={screen.file} style={{ ...tileFrame, border: `1px dashed ${tokens.border}` }}>
                <div style={tileHeaderStyle(true)}>{screen.label}</div>
                <div
                  style={{
                    aspectRatio: TILE_ASPECT,
                    background: tokens.pageBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: tokens.fontBody,
                    fontSize: 13,
                    color: tokens.textMuted,
                  }}
                >
                  Coming soon
                </div>
              </div>
            )
          }

          // Tile image: an A1 capture of the whole shelf (scripts/capture-shelf-tiles.mjs)
          const size = SHELF_TILE_SIZES[screen.file]
          return (
            <button
              key={screen.file}
              type="button"
              className="otc-tile"
              onClick={() => setActiveScreen(screen)}
              style={{ ...tileFrame, padding: 0, display: 'block', width: '100%', cursor: 'pointer', textAlign: 'center' }}
            >
              <span style={tileHeaderStyle(false)}>{screen.label}</span>
              <span style={{ ...tileBody, display: 'block' }}>
                <img
                  src={screenshotUrl(screen.file)}
                  alt=""
                  width={size?.width}
                  height={size?.height}
                  loading="lazy"
                  decoding="async"
                  style={tileImage}
                />
              </span>
            </button>
          )
        })}
      </div>

      {activeScreen && (
        <ShelfModal
          screen={activeScreen}
          onClose={() => setActiveScreen(null)}
          onProductClick={setActiveProduct}
        />
      )}

      {activeProduct && (
        <ProductModal product={activeProduct} onClose={() => setActiveProduct(null)} />
      )}
    </>
  )
}

function ShelfModal({ screen, onClose, onProductClick }) {
  // shelf may be null if products haven't been added yet (e.g. S3-e)
  const shelf = ALL_SHELVES.find((s) => s.id === screen.shelfId) ?? null
  const shelfProducts = ALL_PRODUCTS.filter((p) => p.category === screen.shelfId)
  const dialogRef = useDialog(true, onClose)
  const titleId = React.useId()
  // Phones: smaller packshots so 2-3 share each plank
  const narrow = useMediaQuery('(max-width: 599px)')

  const byRow = {}
  shelfProducts.forEach((p) => {
    const row = p.row ?? 1
    if (!byRow[row]) byRow[row] = []
    byRow[row].push(p)
  })
  const rows = Object.entries(byRow).sort(([a], [b]) => Number(a) - Number(b))

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(20,15,80,0.5)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: narrow ? '16px 8px' : '24px 16px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{
          background: tokens.white,
          borderRadius: tokens.radius,
          overflow: 'hidden',
          width: '100%',
          maxWidth: 860,
          border: `1px solid ${tokens.border}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 24px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <div style={{ borderLeft: `3px solid ${shelfAccent(shelf)}`, paddingLeft: 12 }}>
            <h2 id={titleId} style={{ margin: 0, fontFamily: tokens.fontHeadline, fontWeight: 700, color: tokens.text, fontSize: 26, lineHeight: 1.15 }}>
              {shelf?.shelfName ?? screen.label}
            </h2>
            <div style={{ fontFamily: tokens.fontBody, fontSize: 13, color: tokens.textMuted, marginTop: 2 }}>
              {shelfProducts.length} product{shelfProducts.length !== 1 ? 's' : ''}
            </div>
          </div>
          <button
            type="button"
            className="otc-focus"
            onClick={onClose}
            aria-label="Close"
            style={{
              background: tokens.darkBlue, border: 'none',
              borderRadius: '50%', width: 36, height: 36,
              cursor: 'pointer', color: tokens.white,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Products by row */}
        <div style={{ padding: narrow ? '0 12px 16px' : '0 20px 24px' }}>
          <div style={{ background: tokens.limestone, borderRadius: tokens.radius, padding: '12px 12px 4px' }}>
          {rows.length === 0 ? (
            <p style={{ color: tokens.textMuted, fontSize: 14, textAlign: 'center', padding: '24px 0' }}>
              Products for this shelf are coming soon.
            </p>
          ) : (
            rows.map(([row, rowProducts]) => (
              <div key={row}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: narrow ? 4 : 12 }}>
                  {rowProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onClick={() => onProductClick(product)}
                      size={narrow ? 'md' : 'xl'}
                    />
                  ))}
                </div>
                <div style={{ height: 6, margin: '4px 0 8px', background: tokens.white, boxShadow: tokens.plankShadow }} />
              </div>
            ))
          )}
          </div>
        </div>
      </div>
    </div>
  )
}
