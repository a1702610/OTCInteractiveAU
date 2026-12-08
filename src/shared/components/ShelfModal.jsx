import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { ShelfDisplay } from './ShelfDisplay.jsx'
import { tokens } from '../theme.js'
import { useDialog } from '../hooks.js'
import { btnPrimary } from './resultStyles.js'
import '../ui.css'

// Supports two modes:
// Single-shelf: pass `shelf` + `products`
// Multi-shelf:  pass `shelves` (array) + `allProducts`
export function ShelfModal({ shelf, shelves, products, allProducts, mode = 'browse', onClose, onSelect, selectedProductId, onConfirm }) {
  const isMulti = !shelf && Array.isArray(shelves) && shelves.length > 0
  const isOpen = isMulti || !!shelf
  const dialogRef = useDialog(isOpen, onClose)
  const titleId = React.useId()

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="shelf-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0,
            backgroundColor: 'rgba(20,15,80,0.5)',
            display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
            zIndex: 200,
            overflowY: 'auto', padding: '40px 20px 40px',
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: tokens.white,
              border: `1px solid ${tokens.border}`,
              borderRadius: tokens.radius, padding: 24,
              maxWidth: 720, width: '100%',
              position: 'relative',
            }}
          >
            <button
              type="button"
              className="otc-focus"
              onClick={onClose}
              aria-label="Close"
              style={{
                position: 'absolute', top: 16, right: 16,
                background: tokens.darkBlue, border: 'none', borderRadius: '50%',
                width: 34, height: 34, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: tokens.white,
              }}
            >
              <X size={18} aria-hidden="true" />
            </button>

            {isMulti ? (
              <>
                <h2 id={titleId} style={{ margin: '0 0 4px', fontFamily: tokens.fontHeadline, fontSize: 26, lineHeight: 1.15, color: tokens.text, fontWeight: 700 }}>
                  All Products
                </h2>
                <p style={{ margin: '0 0 20px', fontFamily: tokens.fontBody, fontSize: 12, color: tokens.textMuted }}>
                  {mode === 'select' ? 'Click a product to select it' : 'Click a product to zoom'}
                </p>
                {shelves.map((s) => {
                  const sProducts = (allProducts || []).filter((p) => p.category === s.id)
                  if (sProducts.length === 0) return null
                  return (
                    <div key={s.id} style={{ marginBottom: 28 }}>
                      <ShelfDisplay
                        shelf={s}
                        products={sProducts}
                        mode={mode}
                        selectedProductId={selectedProductId}
                        onSelect={onSelect}
                      />
                    </div>
                  )
                })}
              </>
            ) : (
              <>
                <h2 id={titleId} style={{ margin: '0 0 4px', fontFamily: tokens.fontHeadline, fontSize: 26, lineHeight: 1.15, color: tokens.text, fontWeight: 700 }}>
                  {shelf.label}
                </h2>
                <p style={{ margin: '0 0 20px', fontFamily: tokens.fontBody, fontSize: 12, color: tokens.textMuted }}>
                  {products.length} product{products.length !== 1 ? 's' : ''}
                  {mode === 'select' ? ' — click a product to select it' : ' — click a product to zoom'}
                </p>
                <ShelfDisplay
                  shelf={shelf}
                  products={products}
                  mode={mode}
                  selectedProductId={selectedProductId}
                  onSelect={onSelect}
                />
              </>
            )}

            {mode === 'select' && (
              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <button
                  type="button"
                  className="otc-focus"
                  onClick={onConfirm}
                  disabled={!selectedProductId}
                  onMouseEnter={(e) => { if (selectedProductId) e.currentTarget.style.background = tokens.brightBlue }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = selectedProductId ? tokens.darkBlue : tokens.pageBg }}
                  style={selectedProductId ? { ...btnPrimary, padding: '13px 40px' } : {
                    ...btnPrimary, padding: '13px 40px', background: tokens.pageBg, color: tokens.textMuted,
                    borderColor: tokens.border, cursor: 'not-allowed',
                  }}
                >
                  {selectedProductId ? 'Confirm selection' : 'Select a product first'}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
