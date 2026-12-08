import React from 'react'
import { Trash2, Star, Check, ChevronUp, ChevronDown, User } from 'lucide-react'
import { getProductsByShelf } from '../../../data/products.js'
import { ImageWithFallback } from '../../../shared/utils/imageUtils.jsx'
import { ProductModal } from '../../../shared/components/ProductModal.jsx'
import { tokens } from '../../../shared/theme.js'
import { IconButton } from '../../ui.jsx'
import { card, field, fieldSm, label as labelStyle } from '../../uiStyles.js'

// The stored value stays the emoji (data shape unchanged); the UI shows text labels only.
const AVATAR_OPTIONS = [
  { value: '👨', label: 'Man' },
  { value: '👩', label: 'Woman' },
  { value: '👴', label: 'Older man' },
  { value: '👵', label: 'Older woman' },
  { value: '👦', label: 'Boy' },
  { value: '👧', label: 'Girl' },
  { value: '🧑', label: 'Adult' },
  { value: '👨‍⚕️', label: 'Male pharmacist' },
  { value: '👩‍⚕️', label: 'Female pharmacist' },
]

const tierBtn = {
  display: 'inline-flex', alignItems: 'center', gap: 4,
  fontFamily: tokens.fontHeadline, fontSize: 15, padding: '3px 12px',
  borderRadius: tokens.radius, cursor: 'pointer', whiteSpace: 'nowrap',
}

export function ScenarioEditor({ scenario, onUpdate, onDelete }) {
  const shelfProducts = getProductsByShelf(scenario.shelfId)
  const [expanded, setExpanded] = React.useState(true)
  const [modalProduct, setModalProduct] = React.useState(null)
  const showFollowUp = !!scenario.followUpQuestion

  function updatePatient(field, value) {
    onUpdate({ patient: { ...scenario.patient, [field]: value } })
  }

  function toggleProductTier(productId, tier) {
    if (tier === 'best') {
      const current = scenario.bestChoiceProductIds || (scenario.bestChoiceProductId ? [scenario.bestChoiceProductId] : [])
      const isAlready = current.includes(productId)
      onUpdate({ bestChoiceProductIds: isAlready ? current.filter((id) => id !== productId) : [...current, productId], bestChoiceProductId: null })
    } else if (tier === 'acceptable') {
      const current = scenario.acceptableProductIds || []
      const isAlready = current.includes(productId)
      onUpdate({ acceptableProductIds: isAlready ? current.filter((id) => id !== productId) : [...current, productId] })
    }
  }

  function toggleFollowUp() {
    if (showFollowUp) {
      onUpdate({ followUpQuestion: null })
    } else {
      onUpdate({
        followUpQuestion: { question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' }
      })
    }
  }

  function updateFollowUp(field, value) {
    onUpdate({ followUpQuestion: { ...scenario.followUpQuestion, [field]: value } })
  }

  return (
    <div style={{ ...card, overflow: 'hidden' }}>
      {/* Header */}
      <div
        style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: tokens.darkBlue, cursor: 'pointer' }}
        onClick={() => setExpanded(!expanded)}
        role="button"
        className="otc-focus-inset"
        tabIndex={0}
        aria-expanded={expanded}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded(!expanded) }
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: tokens.fontHeadline, fontWeight: 700, fontSize: 19, color: tokens.white }}>
          <User size={17} aria-hidden="true" />
          {scenario.patient?.name || 'Unnamed scenario'}
        </span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <IconButton
            label="Delete scenario"
            color={tokens.white}
            onClick={(e) => { e.stopPropagation(); onDelete() }}
          >
            <Trash2 size={15} />
          </IconButton>
          <span style={{ color: tokens.white, display: 'inline-flex' }} aria-hidden="true">
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </span>
        </div>
      </div>

      {expanded && (
        <div style={{ padding: 16 }}>
          {/* Avatar picker */}
          <div style={{ marginBottom: 16 }}>
            <p style={{ ...labelStyle, margin: '0 0 2px' }}>Patient avatar</p>
            <p style={{ margin: '0 0 8px', fontSize: 13, color: tokens.textMuted }}>Stored with the module; not shown to students</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {AVATAR_OPTIONS.map(({ value, label }) => {
                const selected = scenario.patient?.avatarEmoji === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => updatePatient('avatarEmoji', value)}
                    aria-pressed={selected}
                    style={{
                      padding: '6px 12px',
                      border: `${selected ? 2 : 1}px solid ${selected ? tokens.darkBlue : tokens.textMuted}`,
                      borderRadius: tokens.radius,
                      background: selected ? tokens.limestone : tokens.white,
                      color: tokens.darkBlue,
                      fontFamily: tokens.fontHeadline, fontWeight: selected ? 700 : 500, fontSize: 15,
                      cursor: 'pointer',
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Patient name */}
          <div style={{ marginBottom: 14 }}>
            <label htmlFor={`pn-${scenario.id}`} style={labelStyle}>Patient name</label>
            <input
              id={`pn-${scenario.id}`}
              type="text"
              value={scenario.patient?.name || ''}
              onChange={(e) => updatePatient('name', e.target.value)}
              placeholder="e.g. Mrs Chen"
              style={field}
            />
          </div>

          {/* Patient description */}
          <div style={{ marginBottom: 20 }}>
            <label htmlFor={`pd-${scenario.id}`} style={labelStyle}>Presenting complaint</label>
            <textarea
              id={`pd-${scenario.id}`}
              value={scenario.patient?.description || ''}
              onChange={(e) => updatePatient('description', e.target.value)}
              placeholder="Describe the patient's symptoms and relevant history…"
              rows={4}
              style={{ ...field, resize: 'vertical' }}
            />
          </div>

          {/* Product selection + tier */}
          <div style={{ marginBottom: 20 }}>
            <p style={{ ...labelStyle, margin: '0 0 10px' }}>
              Product tiers <span style={{ fontWeight: 500, color: tokens.textMuted }}>(click image to zoom)</span>
            </p>
            {shelfProducts.map((product) => {
              const bestIds = scenario.bestChoiceProductIds || (scenario.bestChoiceProductId ? [scenario.bestChoiceProductId] : [])
              const isBest = bestIds.includes(product.id)
              const isAcceptable = scenario.acceptableProductIds?.includes(product.id)
              return (
                <div
                  key={product.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 8,
                    padding: '8px 10px',
                    borderRadius: tokens.radius,
                    background: tokens.white,
                    border: isBest
                      ? `2px solid ${tokens.correct}`
                      : isAcceptable
                      ? `2px solid ${tokens.purple}`
                      : `1px solid ${tokens.border}`,
                  }}
                >
                  <button
                    onClick={() => setModalProduct(product)}
                    title={`View ${product.name}`}
                    aria-label={`View ${product.name}`}
                    style={{
                      flexShrink: 0, width: 64, height: 64,
                      border: `1px solid ${tokens.border}`, borderRadius: tokens.radius, padding: 4,
                      background: tokens.white,
                      cursor: 'zoom-in', overflow: 'hidden',
                    }}
                  >
                    <ImageWithFallback
                      productId={product.id}
                      side="front"
                      alt={product.name}
                      style={{ width: '100%', height: '100%' }}
                    />
                  </button>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: tokens.text, wordBreak: 'break-word' }}>
                      {product.name}
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        aria-pressed={isBest}
                        onClick={() => toggleProductTier(product.id, 'best')}
                        style={{
                          ...tierBtn,
                          border: `1px solid ${isBest ? tokens.correct : tokens.textMuted}`,
                          background: isBest ? tokens.correct : tokens.white,
                          color: isBest ? tokens.white : tokens.darkBlue,
                          fontWeight: isBest ? 700 : 500,
                        }}
                      >
                        <Star size={13} aria-hidden="true" /> Best
                      </button>
                      <button
                        type="button"
                        aria-pressed={!!isAcceptable}
                        onClick={() => toggleProductTier(product.id, 'acceptable')}
                        style={{
                          ...tierBtn,
                          border: `1px solid ${isAcceptable ? tokens.purple : tokens.textMuted}`,
                          background: isAcceptable ? tokens.limestone : tokens.white,
                          color: tokens.darkBlue,
                          fontWeight: isAcceptable ? 700 : 500,
                        }}
                      >
                        <Check size={13} aria-hidden="true" /> OK
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Explanation */}
          <div style={{ marginBottom: 20 }}>
            <label htmlFor={`ex-${scenario.id}`} style={labelStyle}>Explanation</label>
            <textarea
              id={`ex-${scenario.id}`}
              value={scenario.explanation || ''}
              onChange={(e) => onUpdate({ explanation: e.target.value })}
              placeholder="Explain the correct product choice and reasoning…"
              rows={4}
              style={{ ...field, resize: 'vertical' }}
            />
          </div>

          {/* Follow-up MCQ toggle */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 32, cursor: 'pointer', fontSize: 14, color: tokens.text, fontWeight: 600 }}>
              <input type="checkbox" checked={showFollowUp} onChange={toggleFollowUp} style={{ accentColor: tokens.darkBlue }} />
              Add follow-up MCQ question
            </label>

            {showFollowUp && scenario.followUpQuestion && (
              <div style={{ marginTop: 12, padding: 12, background: tokens.limestone, borderRadius: tokens.radius }}>
                <textarea
                  aria-label="Follow-up question"
                  value={scenario.followUpQuestion.question || ''}
                  onChange={(e) => updateFollowUp('question', e.target.value)}
                  placeholder="Follow-up question…"
                  rows={2}
                  style={{ ...fieldSm, fontSize: 14, resize: 'vertical', marginBottom: 8 }}
                />
                {(scenario.followUpQuestion.options || ['','','','']).map((opt, i) => (
                  <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'center' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, flexShrink: 0, cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name={`fu-correct-${scenario.id}`}
                        checked={scenario.followUpQuestion.correctIndex === i}
                        onChange={() => updateFollowUp('correctIndex', i)}
                        aria-label={`Mark option ${i + 1} as correct`}
                        style={{ width: 18, height: 18, margin: 0, accentColor: tokens.darkBlue }}
                      />
                    </label>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const opts = [...(scenario.followUpQuestion.options || ['','','',''])]
                        opts[i] = e.target.value
                        updateFollowUp('options', opts)
                      }}
                      aria-label={`Option ${i + 1}`}
                      placeholder={`Option ${i + 1}`}
                      style={{ ...fieldSm, flex: 1, width: 'auto' }}
                    />
                  </div>
                ))}
                <textarea
                  aria-label="Follow-up explanation"
                  value={scenario.followUpQuestion.explanation || ''}
                  onChange={(e) => updateFollowUp('explanation', e.target.value)}
                  placeholder="Follow-up explanation…"
                  rows={2}
                  style={{ ...fieldSm, fontSize: 14, resize: 'vertical' }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      <ProductModal product={modalProduct} onClose={() => setModalProduct(null)} />
    </div>
  )
}
