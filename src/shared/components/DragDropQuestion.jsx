import React from 'react'
import { motion } from 'framer-motion'
import { ImageWithFallback } from '../utils/imageUtils.jsx'
import { ScoreFloat } from './ScoreFloat.jsx'
import { ProductModal } from './ProductModal.jsx'
import { Check, X, ZoomIn } from 'lucide-react'
import { tokens } from '../theme.js'
import { contrastRatio } from '../brand.js'

// Category colours are author-chosen data: pick whichever of white or Dark Blue reads better.
function readableOn(bg) {
  try {
    return contrastRatio(tokens.white, bg) >= contrastRatio(tokens.darkBlue, bg) ? tokens.white : tokens.darkBlue
  } catch {
    return tokens.darkBlue
  }
}

export function DragDropQuestion({ question, products, onSubmit, submitted }) {
  const draggableProducts = question.productAssignments
    .map((a) => products.find((p) => p.id === a.productId))
    .filter(Boolean)

  const [placements, setPlacements] = React.useState(() => {
    const init = {}
    question.productAssignments.forEach((a) => { init[a.productId] = 'unplaced' })
    return init
  })

  const [draggingId, setDraggingId] = React.useState(null)
  const [dragOverZone, setDragOverZone] = React.useState(null)
  const [floatKey, setFloatKey] = React.useState(0)
  const [floatDelta, setFloatDelta] = React.useState(null)
  const [zoomProduct, setZoomProduct] = React.useState(null)

  function handleDrop(zoneId) {
    if (!draggingId || submitted) return
    setPlacements((prev) => ({ ...prev, [draggingId]: zoneId }))
    setDraggingId(null)
    setDragOverZone(null)
  }

  function handleSubmit() {
    if (submitted) return
    const result = {}
    let allCorrect = true
    question.productAssignments.forEach((a) => {
      const placed = placements[a.productId]
      const correct = a.categoryId === null ? placed === 'unplaced' : placed === a.categoryId
      if (!correct) allCorrect = false
      result[a.productId] = { correct, placed }
    })
    const delta = allCorrect ? 1 : 0
    setFloatDelta(delta > 0 ? delta : null)
    setFloatKey((k) => k + 1)
    onSubmit?.({ placements: result, isAllCorrect: allCorrect, delta })
  }

  const unplacedProducts = draggableProducts.filter((p) => placements[p.id] === 'unplaced')

  return (
    <div style={{ position: 'relative', background: tokens.white, border: `1px solid ${tokens.border}`, borderRadius: tokens.radius, minHeight: 480, padding: 24 }}>
      {floatDelta !== null && <ScoreFloat delta={floatDelta} id={`dd-score-${floatKey}`} />}

      <p style={{ fontWeight: 600, fontSize: 17, color: tokens.darkBlue, marginBottom: 18, marginTop: 4 }}>
        {question.instruction || 'Drag each product to the correct shelf'}
      </p>

      {/* Unplaced tray */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOverZone('unplaced') }}
        onDrop={() => handleDrop('unplaced')}
        onDragLeave={() => setDragOverZone(null)}
        style={{
          background: dragOverZone === 'unplaced' ? tokens.limestone : tokens.pageBg,
          border: `2px dashed ${dragOverZone === 'unplaced' ? tokens.purple : tokens.border}`,
          borderRadius: tokens.radius,
          padding: '14px 16px',
          marginBottom: 24,
          minHeight: 130,
          transition: 'background 0.15s, border 0.15s',
        }}
      >
        <p style={{ fontSize: 12, color: tokens.textMuted, margin: '0 0 12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Products: drag to a shelf below
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {unplacedProducts.map((p) => (
            <DragCard
              key={p.id}
              product={p}
              dragging={draggingId === p.id}
              submitted={submitted}
              result={submitted?.placements?.[p.id]}
              onDragStart={() => !submitted && setDraggingId(p.id)}
              onDragEnd={() => setDraggingId(null)}
              onZoom={() => setZoomProduct(p)}
            />
          ))}
          {unplacedProducts.length === 0 && (
            <p style={{ color: tokens.textMuted, fontSize: 13, margin: 0 }}>All products placed</p>
          )}
        </div>
      </div>

      {/* Shelf drop zones */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {question.categories.map((cat) => {
          const placedHere = draggableProducts.filter((p) => placements[p.id] === cat.id)
          const isOver = dragOverZone === cat.id
          return (
            <div
              key={cat.id}
              style={{ flex: '1 1 200px', minWidth: 180 }}
              onDragOver={(e) => { e.preventDefault(); setDragOverZone(cat.id) }}
              onDrop={() => handleDrop(cat.id)}
              onDragLeave={() => setDragOverZone(null)}
            >
              <div style={{
                background: cat.color || tokens.darkBlue,
                borderRadius: `${tokens.radius}px ${tokens.radius}px 0 0`,
                padding: '10px 16px',
                fontFamily: tokens.fontHeadline,
                fontWeight: 700, fontSize: 18, color: readableOn(cat.color || tokens.darkBlue),
              }}>
                {cat.label || '(unnamed)'}
              </div>
              <div style={{
                background: isOver ? tokens.limestone : tokens.white,
                border: `2px solid ${isOver ? tokens.purple : (cat.color || tokens.darkBlue)}`,
                borderTop: 'none',
                borderRadius: `0 0 ${tokens.radius}px ${tokens.radius}px`,
                padding: '14px 12px 4px',
                minHeight: 140,
                transition: 'background 0.15s',
              }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 10 }}>
                  {placedHere.map((p) => (
                    <DragCard
                      key={p.id}
                      product={p}
                      dragging={draggingId === p.id}
                      submitted={submitted}
                      result={submitted?.placements?.[p.id]}
                      onDragStart={() => !submitted && setDraggingId(p.id)}
                      onDragEnd={() => setDraggingId(null)}
                      onZoom={() => setZoomProduct(p)}
                    />
                  ))}
                </div>
                {/* Limestone shelf plank */}
                <div style={{
                  height: 10, margin: '4px 0 2px',
                  background: tokens.limestone,
                  border: `1px solid ${tokens.border}`,
                  borderRadius: 2,
                  boxShadow: tokens.plankShadow,
                }} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Submit + feedback */}
      <div style={{ marginTop: 22 }}>
        {!submitted && (
          <button
            onClick={handleSubmit}
            style={{
              padding: '12px 36px',
              background: tokens.darkBlue,
              color: tokens.white,
              border: 'none', borderRadius: tokens.radius, fontFamily: tokens.fontHeadline, fontWeight: 700, fontSize: 17,
              cursor: 'pointer',
            }}
          >
            Submit
          </button>
        )}

        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '14px 18px', background: tokens.limestone,
              borderRadius: tokens.radius, fontSize: 14, color: tokens.darkBlue, lineHeight: 1.6,
              border: `2px solid ${submitted.isAllCorrect ? tokens.correct : tokens.incorrect}`,
            }}
          >
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: submitted.isAllCorrect ? tokens.correct : tokens.incorrect }}>
              {submitted.isAllCorrect ? <Check size={16} /> : <X size={16} />}
              {submitted.isAllCorrect ? 'All correct.' : 'Some incorrect.'}
            </strong>
            {question.explanation ? ` ${question.explanation}` : ''}
          </motion.div>
        )}
      </div>

      {/* Zoom modal */}
      <ProductModal product={zoomProduct} onClose={() => setZoomProduct(null)} />
    </div>
  )
}

function DragCard({ product, dragging, submitted, result, onDragStart, onDragEnd, onZoom }) {
  let borderColor = tokens.border
  if (submitted) {
    if (result?.correct === true) borderColor = tokens.correct
    else if (result?.correct === false) borderColor = tokens.incorrect
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <div
        draggable={!submitted}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        style={{
          width: 100,
          background: tokens.white,
          border: `2.5px solid ${borderColor}`,
          borderRadius: tokens.radius,
          padding: 10,
          cursor: submitted ? 'default' : 'grab',
          opacity: dragging ? 0.4 : 1,
          userSelect: 'none',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
          boxShadow: tokens.plankShadow,
          transition: 'opacity 0.15s',
        }}
      >
        <ImageWithFallback
          productId={product.id}
          side="front"
          alt={product.name}
          style={{ width: 76, height: 76, borderRadius: tokens.radius }}
        />
        <span style={{
          fontSize: 12, color: tokens.darkBlue, fontWeight: 700,
          textAlign: 'center', lineHeight: 1.2,
          overflow: 'hidden', display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          width: '100%',
        }}>
          {product.name}
        </span>
      </div>

      {/* Zoom button */}
      <button
        onClick={(e) => { e.stopPropagation(); onZoom() }}
        aria-label={`View ${product.name}`}
        style={{
          position: 'absolute', top: 4, right: 4,
          width: 22, height: 22, borderRadius: '50%',
          border: 'none', background: tokens.darkBlue,
          color: tokens.white, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 0,
        }}
      >
        <ZoomIn size={12} />
      </button>
    </div>
  )
}
