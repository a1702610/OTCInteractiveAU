import React from 'react'
import { motion } from 'framer-motion'
import { ProductCard } from './ProductCard.jsx'
import { ProductModal } from './ProductModal.jsx'
import { tokens } from '../theme.js'
import { shelfAccent } from '../brand.js'

const PRODUCTS_PER_ROW = 4

function chunk(arr, size) {
  const result = []
  for (let i = 0; i < arr.length; i += size) result.push(arr.slice(i, i + size))
  return result
}

/** Group products by their row number. Falls back to chunk-by-4 if no row data. */
function groupByRow(products) {
  const hasRows = products.some((p) => p.row != null)
  if (!hasRows) return chunk(products, PRODUCTS_PER_ROW)

  const rowMap = new Map()
  for (const p of products) {
    const key = p.row ?? 0
    if (!rowMap.has(key)) rowMap.set(key, [])
    rowMap.get(key).push(p)
  }
  return [...rowMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([, prods]) => prods)
}

export function ShelfDisplay({ shelf, products, mode = 'browse', selectedProductId, onSelect, dragState, onDragStart, onDragEnd }) {
  // mode: 'browse' | 'select' | 'dragdrop'
  const [modalProduct, setModalProduct] = React.useState(null)

  function handleProductClick(product) {
    if (mode === 'browse') {
      setModalProduct(product)
    } else if (mode === 'select') {
      onSelect?.(product.id)
    }
  }

  const rows = groupByRow(products)

  return (
    <div style={{ width: '100%', minWidth: 0 }}>
      {/* Shelf header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 8,
        }}
      >
        <h3
          style={{
            margin: 0,
            minWidth: 0,
            fontFamily: tokens.fontHeadline,
            fontWeight: 700,
            fontSize: 22,
            lineHeight: 1.15,
            color: tokens.text,
            borderLeft: `3px solid ${shelfAccent(shelf)}`,
            paddingLeft: 10,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {shelf.label}{shelf.shelfNumber > 1 ? ` · Bay ${shelf.shelfNumber}` : ''}
        </h3>
        <small style={{ fontFamily: tokens.fontBody, fontSize: 12, color: tokens.textMuted, flexShrink: 0 }}>
          {products.length} {products.length === 1 ? 'product' : 'products'}
        </small>
      </div>

      {/* Shelf unit */}
      <div
        style={{
          background: tokens.limestone,
          borderRadius: tokens.radius,
          padding: '4px 0',
          minHeight: 80,
        }}
      >
        {products.length === 0 ? (
          <p style={{ color: tokens.textMuted, fontSize: 12, margin: '8px 0', textAlign: 'center' }}>
            Empty shelf.
          </p>
        ) : (
          rows.map((rowProducts, rowIndex) => (
            <div key={rowIndex}>
              {/* Product row */}
              <div style={{ display: 'flex', gap: 6, padding: '10px 12px 0', justifyContent: 'flex-start', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                {rowProducts.map((product) => {
                  const isDragging = dragState?.draggingId === product.id
                  const isSelected = mode === 'select' && selectedProductId === product.id

                  if (mode === 'dragdrop') {
                    return (
                      <motion.div
                        key={product.id}
                        draggable
                        onDragStart={() => onDragStart?.(product.id)}
                        onDragEnd={() => onDragEnd?.()}
                        style={{ opacity: isDragging ? 0.4 : 1, cursor: 'grab', flexShrink: 0 }}
                        whileHover={{ scale: 1.05, y: -4 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <ProductCard product={product} size="md" />
                      </motion.div>
                    )
                  }

                  return (
                    <div key={product.id} style={{ flexShrink: 0 }}>
                      <ProductCard
                        product={product}
                        isSelected={isSelected}
                        onClick={() => handleProductClick(product)}
                        onZoom={mode !== 'browse' ? (p) => setModalProduct(p) : undefined}
                        size="md"
                      />
                    </div>
                  )
                })}
              </div>

              {/* Shelf plank */}
              <div
                style={{
                  height: 6,
                  margin: '4px 8px 6px',
                  background: tokens.white,
                  boxShadow: tokens.plankShadow,
                }}
              />
            </div>
          ))
        )}
      </div>

      {/* Modal — available in all modes */}
      <ProductModal product={modalProduct} onClose={() => setModalProduct(null)} />
    </div>
  )
}
