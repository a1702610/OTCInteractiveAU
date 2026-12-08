import React from 'react'
import { motion } from 'framer-motion'
import { ImageWithFallback } from '../utils/imageUtils.jsx'
import { ScoreFloat } from './ScoreFloat.jsx'
import { ProductModal } from './ProductModal.jsx'
import { Check, X, ZoomIn } from 'lucide-react'
import { tokens } from '../theme.js'
import { ddCategoryColor, ddHeaderText } from '../brand.js'
import '../ui.css'

const TRAY = 'unplaced'

export function DragDropQuestion({ question, products, onSubmit, submitted }) {
  const draggableProducts = question.productAssignments
    .map((a) => products.find((p) => p.id === a.productId))
    .filter(Boolean)

  const [placements, setPlacements] = React.useState(() => {
    const init = {}
    question.productAssignments.forEach((a) => { init[a.productId] = TRAY })
    return init
  })

  const [draggingId, setDraggingId] = React.useState(null)
  const [dragOverZone, setDragOverZone] = React.useState(null)
  const [floatKey, setFloatKey] = React.useState(0)
  const [floatDelta, setFloatDelta] = React.useState(null)
  const [zoomProduct, setZoomProduct] = React.useState(null)
  // Tap / keyboard path: select a card, then choose a zone
  const [selectedId, setSelectedId] = React.useState(null)
  const [announcement, setAnnouncement] = React.useState('')

  function zoneName(zoneId) {
    if (zoneId === TRAY) return 'the products tray'
    return question.categories.find((c) => c.id === zoneId)?.label || 'the group'
  }

  // Single write path for mouse drag and tap/keyboard placement
  function place(productId, zoneId) {
    if (!productId || submitted) return
    setPlacements((prev) => ({ ...prev, [productId]: zoneId }))
    const name = draggableProducts.find((p) => p.id === productId)?.name || 'Product'
    setAnnouncement(zoneId === TRAY ? `${name} returned to the products tray` : `${name} placed in ${zoneName(zoneId)}`)
  }

  function handleDrop(zoneId) {
    if (!draggingId || submitted) return
    place(draggingId, zoneId)
    setDraggingId(null)
    setDragOverZone(null)
    setSelectedId(null)
  }

  function handleZoneActivate(zoneId) {
    if (!selectedId || submitted) return
    place(selectedId, zoneId)
    setSelectedId(null)
  }

  function toggleSelect(productId) {
    if (submitted) return
    setSelectedId((prev) => (prev === productId ? null : productId))
  }

  function handleSubmit() {
    if (submitted) return
    const result = {}
    let allCorrect = true
    question.productAssignments.forEach((a) => {
      const placed = placements[a.productId]
      const correct = a.categoryId === null ? placed === TRAY : placed === a.categoryId
      if (!correct) allCorrect = false
      result[a.productId] = { correct, placed }
    })
    const delta = allCorrect ? 1 : 0
    setSelectedId(null)
    setFloatDelta(delta > 0 ? delta : null)
    setFloatKey((k) => k + 1)
    onSubmit?.({ placements: result, isAllCorrect: allCorrect, delta })
  }

  const unplacedProducts = draggableProducts.filter((p) => placements[p.id] === TRAY)
  const selectedName = selectedId ? draggableProducts.find((p) => p.id === selectedId)?.name : null
  const selectedIsPlaced = selectedId && placements[selectedId] !== TRAY

  function renderCard(p) {
    return (
      <DragCard
        key={p.id}
        product={p}
        dragging={draggingId === p.id}
        selected={selectedId === p.id}
        submitted={submitted}
        result={submitted?.placements?.[p.id]}
        onSelect={() => toggleSelect(p.id)}
        onDeselect={() => setSelectedId(null)}
        onDragStart={() => { if (!submitted) { setDraggingId(p.id); setSelectedId(null) } }}
        onDragEnd={() => setDraggingId(null)}
        onZoom={() => setZoomProduct(p)}
      />
    )
  }

  return (
    <div style={{ position: 'relative', background: tokens.white, border: `1px solid ${tokens.border}`, borderRadius: tokens.radius, minHeight: 480, padding: 24 }}>
      {floatDelta !== null && <ScoreFloat delta={floatDelta} id={`dd-score-${floatKey}`} />}

      <p style={{ fontWeight: 600, fontSize: 17, color: tokens.darkBlue, marginBottom: 6, marginTop: 4 }}>
        {question.instruction || 'Drag each product to the correct shelf'}
      </p>
      <p style={{ fontSize: 14, color: tokens.textMuted, margin: '0 0 18px' }}>
        Drag products, or select one then choose a group.
      </p>

      {/* Placement announcements for screen readers */}
      <p aria-live="polite" className="otc-sr-only">{announcement}</p>

      {/* Unplaced tray */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOverZone(TRAY) }}
        onDrop={() => handleDrop(TRAY)}
        onDragLeave={() => setDragOverZone(null)}
        style={{
          background: dragOverZone === TRAY ? tokens.limestone : tokens.pageBg,
          border: `2px dashed ${dragOverZone === TRAY ? tokens.purple : tokens.border}`,
          borderRadius: tokens.radius,
          padding: '14px 16px',
          marginBottom: 24,
          minHeight: 130,
          transition: 'background 0.15s, border 0.15s',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', margin: '0 0 12px' }}>
          <p style={{ fontFamily: tokens.fontHeadline, fontSize: 16, fontWeight: 500, color: tokens.darkBlue, margin: 0 }}>
            Products
          </p>
          {!submitted && selectedIsPlaced && (
            <button
              type="button"
              className="otc-dd-zone"
              onClick={() => handleZoneActivate(TRAY)}
              aria-label={`Return ${selectedName} to the products tray`}
              style={{
                background: tokens.white,
                border: `2px solid ${tokens.darkBlue}`,
                borderRadius: tokens.radius,
                color: tokens.darkBlue,
                fontFamily: tokens.fontBody,
                fontSize: 13,
                fontWeight: 600,
                padding: '6px 12px',
                minHeight: 32,
                cursor: 'pointer',
              }}
            >
              Return to tray
            </button>
          )}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {unplacedProducts.map(renderCard)}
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
          const catColor = ddCategoryColor(cat)
          const headText = ddHeaderText(catColor)
          const label = cat.label || '(unnamed)'
          return (
            <div
              key={cat.id}
              style={{ flex: '1 1 200px', minWidth: 180 }}
              onDragOver={(e) => { e.preventDefault(); setDragOverZone(cat.id) }}
              onDrop={() => handleDrop(cat.id)}
              onDragLeave={() => setDragOverZone(null)}
            >
              {/* Group header doubles as the tap/keyboard drop target */}
              <button
                type="button"
                className="otc-dd-zone"
                onClick={() => handleZoneActivate(cat.id)}
                disabled={!!submitted}
                // Inert until a card is selected (clicks are ignored by handleZoneActivate)
                aria-disabled={!submitted && !selectedId ? true : undefined}
                aria-label={selectedName ? `Place ${selectedName} in ${label}` : label}
                style={{
                  display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8,
                  width: '100%',
                  textAlign: 'left',
                  background: catColor,
                  border: `2px solid ${catColor}`,
                  borderRadius: `${tokens.radius}px ${tokens.radius}px 0 0`,
                  padding: '8px 14px',
                  fontFamily: tokens.fontHeadline,
                  fontWeight: 700, fontSize: headText.large ? 19 : 18, color: headText.color,
                  cursor: submitted ? 'default' : (selectedId ? 'pointer' : 'default'),
                }}
              >
                <span>{label}</span>
                {selectedId && !submitted && (
                  <span aria-hidden="true" style={{ fontFamily: tokens.fontBody, fontWeight: 600, fontSize: 12 }}>
                    Place here
                  </span>
                )}
              </button>
              <div style={{
                background: isOver ? tokens.limestone : tokens.white,
                // Longhands only: mixing `border` with `borderTop` warns when isOver re-renders
                borderLeft: `2px solid ${isOver ? tokens.purple : catColor}`,
                borderRight: `2px solid ${isOver ? tokens.purple : catColor}`,
                borderBottom: `2px solid ${isOver ? tokens.purple : catColor}`,
                borderRadius: `0 0 ${tokens.radius}px ${tokens.radius}px`,
                padding: '14px 12px 4px',
                minHeight: 140,
                transition: 'background 0.15s',
              }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginBottom: 10 }}>
                  {placedHere.map(renderCard)}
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
            type="button"
            className="otc-focus"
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

        {/* Always-present live region so the result is announced when it appears */}
        <div role="status">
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
                {submitted.isAllCorrect ? <Check size={16} aria-hidden="true" /> : <X size={16} aria-hidden="true" />}
                {submitted.isAllCorrect ? 'All correct.' : 'Some incorrect.'}
              </strong>
              {question.explanation ? ` ${question.explanation}` : ''}
            </motion.div>
          )}
        </div>
      </div>

      {/* Zoom modal */}
      <ProductModal product={zoomProduct} onClose={() => setZoomProduct(null)} />
    </div>
  )
}

function DragCard({ product, dragging, selected, submitted, result, onSelect, onDeselect, onDragStart, onDragEnd, onZoom }) {
  let borderColor = tokens.border
  let resultLabel = ''
  if (submitted) {
    if (result?.correct === true) { borderColor = tokens.correct; resultLabel = ', correct' }
    else if (result?.correct === false) { borderColor = tokens.incorrect; resultLabel = ', incorrect' }
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className="otc-dd-card"
        draggable={!submitted}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onClick={onSelect}
        onKeyDown={(e) => { if (e.key === 'Escape' && selected) { e.stopPropagation(); onDeselect() } }}
        aria-pressed={submitted ? undefined : selected}
        aria-disabled={submitted ? true : undefined}
        aria-label={`${product.name}${resultLabel}`}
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
          // Selected: Bright Blue ring, set inline so it replaces the plank shadow
          boxShadow: selected ? `0 0 0 3px ${tokens.brightBlue}` : tokens.plankShadow,
          transition: 'opacity 0.15s',
          fontFamily: tokens.fontBody,
        }}
      >
        <ImageWithFallback
          productId={product.id}
          side="front"
          alt=""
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
      </button>

      {/* Zoom button: 24px visual, about 32px hit area */}
      <button
        type="button"
        className="otc-icon-btn otc-hit"
        onClick={(e) => { e.stopPropagation(); onZoom() }}
        aria-label={`View ${product.name}`}
        style={{
          position: 'absolute', top: 4, right: 4,
          width: 24, height: 24, borderRadius: '50%',
          border: 'none', background: tokens.darkBlue,
          color: tokens.white, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 0,
        }}
      >
        <ZoomIn size={14} aria-hidden="true" />
      </button>

      {/* Result badge so correct/incorrect is not colour alone (the aria-label already says it) */}
      {submitted && result && typeof result.correct === 'boolean' && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute', bottom: 4, left: 4,
            width: 16, height: 16, borderRadius: '50%',
            background: result.correct ? tokens.correct : tokens.incorrect,
            color: tokens.white,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          {result.correct ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}
        </span>
      )}
    </div>
  )
}
