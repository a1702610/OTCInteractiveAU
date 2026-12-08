import React from 'react'
import { shelves as ALL_SHELVES, products as ALL_PRODUCTS } from '../../data/products.js'
import { ProductModal } from '../../shared/components/ProductModal.jsx'
import { ProductCard } from '../../shared/components/ProductCard.jsx'
import { X } from 'lucide-react'
import { tokens } from '../../shared/theme.js'
import { shelfAccent } from '../../shared/brand.js'

// Same CDN base as medication images — VITE_IMAGE_BASE_URL set by GitHub Pages workflow
const SCREENSHOT_BASE = import.meta.env.VITE_IMAGE_BASE_URL || '.'

// Ordered grid of screens — 5 per row
// shelfId: null = non-clickable (no product data yet)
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

export function ShelfBrowse() {
  const [activeScreen, setActiveScreen] = React.useState(null)
  const [activeProduct, setActiveProduct] = React.useState(null)

  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 10,
          padding: '4px 0 16px',
        }}
      >
        {SCREENS.map((screen) => {
          const clickable = screen.shelfId !== null
          return (
            <div
              key={screen.file}
              onClick={clickable ? () => setActiveScreen(screen) : undefined}
              style={{
                borderRadius: tokens.radius,
                overflow: 'hidden',
                cursor: clickable ? 'pointer' : 'default',
                border: `1px solid ${tokens.border}`,
                background: tokens.white,
                position: 'relative',
                transition: 'transform 0.14s, border-color 0.14s',
              }}
              onMouseEnter={(e) => {
                if (!clickable) return
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.borderColor = tokens.purple
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = ''
                e.currentTarget.style.borderColor = tokens.border
              }}
            >
              {/* Label bar above the screenshot */}
              <div
                style={{
                  padding: '6px 6px 5px',
                  background: tokens.white,
                  borderBottom: `1px solid ${tokens.border}`,
                  textAlign: 'center',
                  fontFamily: tokens.fontHeadline,
                  fontSize: 15,
                  fontWeight: 700,
                  color: clickable ? tokens.text : tokens.textMuted,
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
        padding: '24px 16px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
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
            <div style={{ fontFamily: tokens.fontHeadline, fontWeight: 700, color: tokens.text, fontSize: 26, lineHeight: 1.15 }}>
              {shelf?.shelfName ?? screen.label}
            </div>
            <div style={{ fontFamily: tokens.fontBody, fontSize: 13, color: tokens.textMuted, marginTop: 2 }}>
              {shelfProducts.length} product{shelfProducts.length !== 1 ? 's' : ''}
            </div>
          </div>
          <button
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
        <div style={{ padding: '0 20px 24px' }}>
          <div style={{ background: tokens.limestone, borderRadius: tokens.radius, padding: '12px 12px 4px' }}>
          {rows.length === 0 ? (
            <p style={{ color: tokens.textMuted, fontSize: 14, textAlign: 'center', padding: '24px 0' }}>
              Products for this shelf are coming soon.
            </p>
          ) : (
            rows.map(([row, rowProducts]) => (
              <div key={row}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {rowProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onClick={() => onProductClick(product)}
                      size="xl"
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
