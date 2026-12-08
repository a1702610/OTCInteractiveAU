import React from 'react'
import { shelves as ALL_SHELVES, products as ALL_PRODUCTS } from '../../data/products.js'
import { ProductModal } from '../../shared/components/ProductModal.jsx'
import { ProductCard } from '../../shared/components/ProductCard.jsx'
import { ImageWithFallback } from '../../shared/utils/imageUtils.jsx'
import { X } from 'lucide-react'
import { tokens } from '../../shared/theme.js'
import { shelfAccent } from '../../shared/brand.js'
import { useDialog, useMediaQuery } from '../../shared/hooks.js'
import '../../shared/ui.css'

// Same CDN base as medication images — VITE_IMAGE_BASE_URL set by GitHub Pages workflow
const SCREENSHOT_BASE = import.meta.env.VITE_IMAGE_BASE_URL || '.'

const PROMO_FILE = 'Adelaide University.png'

// Ordered grid of shelves. Tiles render a live mini bay from the shelf data;
// shelfId: null = non-clickable (no product data yet).
const SCREENS = [
  { file: 'Adelaide University.png',  label: 'Adelaide University',  shelfId: null },
  { file: 'Cold and Flu 1.png',       label: 'Cold & Flu 1',         shelfId: 'cold-and-flu-1' },
  { file: 'Cold and Flu 2.png',       label: 'Cold & Flu 2',         shelfId: 'cold-and-flu-2' },
  { file: 'ENT.png',                  label: 'Ear, Nose & Throat',   shelfId: 'ent' },
  { file: 'Eyes.png',                 label: 'Eyes',                 shelfId: 'eyes' },
  { file: 'Gastrointestinal.png',     label: 'Gastrointestinal 1',   shelfId: 'gastrointestinal-1' },
  { file: 'Gastrointestinal 2.png',   label: 'Gastrointestinal 2',   shelfId: 'gastrointestinal-2' },
  { file: 'Gastrointestinal 3.png',   label: 'Gastrointestinal 3',   shelfId: 'gastrointestinal-3' },
  { file: 'Hayfever.png',             label: 'Hayfever',             shelfId: 'hayfever' },
  { file: 'Pain Management.png',      label: 'Pain Management 1',    shelfId: 'pain-management-1' },
  { file: 'Pain Management 2.png',    label: 'Pain Management 2',    shelfId: 'pain-management-2' },
  { file: 'Skin 1.png',               label: 'Skin 1',               shelfId: 'skin-1' },
  { file: 'Skin 2.png',               label: 'Skin 2',               shelfId: 'skin-2' },
  { file: 'Skin 3.png',               label: 'Skin 3',               shelfId: null },
  { file: 'Smoking Cessation.png',    label: 'Smoking Cessation',    shelfId: 'smoking-cessation' },
  { file: 'Urinary.png',              label: 'Urinary',              shelfId: null },
  { file: 'S3 - Fridge.png',          label: 'S3 — Fridge',          shelfId: 'fridge' },
  { file: 'S3 - b.png',               label: 'S3 — B',               shelfId: 's3-a' },
  { file: 'S3 - c.png',               label: 'S3 — C',               shelfId: 's3-b' },
  { file: 'S3 - d.png',               label: 'S3 — D',               shelfId: 's3-c' },
  { file: 'S3 - e.png',               label: 'S3 — E',               shelfId: 's3-d' },
]

function screenshotUrl(file) {
  return `${SCREENSHOT_BASE}/shelf-screenshots/${encodeURIComponent(file)}`
}

const TILE_PACKSHOTS = 6
const TILE_PER_ROW = 3

function productsForShelf(shelfId) {
  return ALL_PRODUCTS
    .filter((p) => p.category === shelfId)
    .sort((a, b) => (a.row ?? 1) - (b.row ?? 1))
}

const tileLabelStyle = {
  fontFamily: tokens.fontHeadline,
  fontSize: 16,
  fontWeight: 700,
  lineHeight: 1.15,
  textAlign: 'center',
  overflowWrap: 'anywhere',
}

// A miniature A1 bay: Limestone panel, packshots multiplied onto it, white planks.
function MiniBay({ shelfId }) {
  const shots = productsForShelf(shelfId).slice(0, TILE_PACKSHOTS)
  const rows = []
  for (let i = 0; i < shots.length; i += TILE_PER_ROW) rows.push(shots.slice(i, i + TILE_PER_ROW))
  return (
    <div
      aria-hidden="true"
      style={{
        background: tokens.limestone,
        borderRadius: tokens.radius,
        padding: '2px 0 1px',
        aspectRatio: '4 / 3',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      {rows.map((row) => (
        <div key={row[0].id}>
          <div style={{ display: 'flex', gap: 4, padding: '4px 6px 0', alignItems: 'flex-end' }}>
            {row.map((p) => (
              <div key={p.id} style={{ flex: '1 1 0', minWidth: 0, display: 'flex', justifyContent: 'center' }}>
                <ImageWithFallback
                  productId={p.id}
                  side="front"
                  alt=""
                  sizes="48px"
                  style={{ width: '100%', height: 40, borderRadius: 0, mixBlendMode: 'multiply' }}
                />
              </div>
            ))}
          </div>
          <div style={{ height: 3, margin: '2px 4px 3px', background: tokens.white, boxShadow: tokens.plankShadow }} />
        </div>
      ))}
    </div>
  )
}

export function ShelfBrowse() {
  const [activeScreen, setActiveScreen] = React.useState(null)
  const [activeProduct, setActiveProduct] = React.useState(null)

  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: 12,
          alignItems: 'start',
          padding: '4px 0 16px',
        }}
      >
        {SCREENS.map((screen) => {
          // The university promo tile keeps its sanctioned artwork and is not interactive.
          if (screen.file === PROMO_FILE) {
            return (
              <div
                key={screen.file}
                style={{
                  borderRadius: tokens.radius,
                  overflow: 'hidden',
                  border: `1px solid ${tokens.border}`,
                  background: tokens.white,
                  position: 'relative',
                  // Portrait artwork: span two rows so it doesn't stretch the first row
                  gridRow: 'span 2',
                }}
              >
                <div
                  style={{
                    padding: '6px 6px 5px',
                    background: tokens.white,
                    borderBottom: `1px solid ${tokens.border}`,
                    textAlign: 'center',
                    fontFamily: tokens.fontHeadline,
                    fontSize: 15,
                    fontWeight: 700,
                    color: tokens.textMuted,
                    lineHeight: 1.2,
                  }}
                >
                  {screen.label}
                </div>
                <img
                  src={screenshotUrl(screen.file)}
                  alt={screen.label}
                  style={{ width: '100%', display: 'block', objectFit: 'cover' }}
                  loading="lazy"
                />
              </div>
            )
          }

          if (screen.shelfId === null) {
            return (
              <div
                key={screen.file}
                style={{
                  border: `1px dashed ${tokens.border}`,
                  borderRadius: tokens.radius,
                  background: tokens.white,
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    background: tokens.pageBg,
                    borderRadius: tokens.radius,
                    aspectRatio: '4 / 3',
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
                <div style={{ ...tileLabelStyle, color: tokens.textMuted }}>{screen.label}</div>
              </div>
            )
          }

          return (
            <button
              key={screen.file}
              type="button"
              className="otc-tile"
              onClick={() => setActiveScreen(screen)}
              style={{
                border: `1px solid ${tokens.border}`,
                borderRadius: tokens.radius,
                background: tokens.white,
                padding: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                cursor: 'pointer',
                color: tokens.text,
                textAlign: 'center',
              }}
            >
              <MiniBay shelfId={screen.shelfId} />
              <span style={tileLabelStyle}>{screen.label}</span>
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
