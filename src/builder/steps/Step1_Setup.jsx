import React from 'react'
import { motion } from 'framer-motion'
import { shelves } from '../../data/products.js'
import { useBuilder } from '../BuilderContext.jsx'
import { tokens } from '../../shared/theme.js'
import { shelfAccent } from '../../shared/brand.js'
import { Button } from '../ui.jsx'
import { field, label as labelStyle, stepBar, stepTitle } from '../uiStyles.js'

// Group shelves by category label
const shelfGroups = shelves.reduce((acc, shelf) => {
  const key = shelf.label
  if (!acc[key]) acc[key] = []
  acc[key].push(shelf)
  return acc
}, {})

export function Step1_Setup() {
  const { state, dispatch } = useBuilder()
  const { moduleName, description, selectedShelfIds } = state
  const [nameError, setNameError] = React.useState(false)

  function handleNext() {
    if (!moduleName.trim()) { setNameError(true); return }
    if (selectedShelfIds.length === 0) return
    dispatch({ type: 'SET_STEP', step: 2 })
  }

  function handleBack() {
    dispatch({ type: 'SET_STEP', step: 0 })
  }

  const nextDisabled = !moduleName.trim() || selectedShelfIds.length === 0

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Step bar */}
      <div style={{
        ...stepBar,
        position: 'sticky', top: 'var(--app-header-h, 73px)', zIndex: 10,
      }}>
        <Button variant="secondary" size="sm" onClick={handleBack}>← Back</Button>
        <h2 style={stepTitle}>Module setup</h2>
        <span style={{ marginLeft: 'auto', color: tokens.textMuted, fontSize: 14 }}>Step 1 of 4</span>
      </div>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 24px' }}>
        {/* Module name */}
        <div style={{ marginBottom: 24 }}>
          <label htmlFor="module-name" style={labelStyle}>
            Module name <span style={{ color: tokens.incorrect }}>*</span>
          </label>
          <input
            id="module-name"
            type="text"
            value={moduleName}
            onChange={(e) => { dispatch({ type: 'SET_MODULE_NAME', value: e.target.value }); setNameError(false) }}
            placeholder="e.g. Cold & Flu Management"
            style={{ ...field, border: `1px solid ${nameError ? tokens.incorrect : tokens.textMuted}` }}
          />
          {nameError && <p style={{ margin: '6px 0 0', fontSize: 13, color: tokens.incorrect }}>Module name is required</p>}
        </div>

        {/* Description */}
        <div style={{ marginBottom: 32 }}>
          <label htmlFor="module-desc" style={labelStyle}>
            Description <span style={{ color: tokens.textMuted, fontWeight: 500 }}>(optional)</span>
          </label>
          <textarea
            id="module-desc"
            value={description}
            onChange={(e) => dispatch({ type: 'SET_DESCRIPTION', value: e.target.value })}
            placeholder="Brief description of this module's learning objectives"
            rows={3}
            style={{ ...field, resize: 'vertical' }}
          />
        </div>

        {/* Shelf selection */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span id="shelf-group-label" style={{ ...labelStyle, marginBottom: 0 }}>
              Select shelves <span style={{ color: tokens.incorrect }} aria-hidden="true">*</span>
              <span className="otc-sr-only"> (required, choose at least one)</span>
            </span>
            <span aria-live="polite" style={{ fontSize: 14, color: tokens.textMuted, fontWeight: 600 }}>
              {selectedShelfIds.length} selected
            </span>
          </div>

          <div role="group" aria-labelledby="shelf-group-label" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {Object.entries(shelfGroups).map(([groupLabel, groupShelves]) => (
              <div key={groupLabel}>
                <p style={{ margin: '0 0 8px', fontFamily: tokens.fontHeadline, fontSize: 16, color: tokens.textMuted, fontWeight: 700 }}>
                  {groupLabel}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {groupShelves.map((shelf) => {
                    const isSelected = selectedShelfIds.includes(shelf.id)
                    const accent = shelfAccent(shelf)
                    return (
                      <motion.button
                        key={shelf.id}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        aria-pressed={isSelected}
                        onClick={() => dispatch({ type: 'TOGGLE_SHELF', shelfId: shelf.id })}
                        style={{
                          padding: '8px 16px',
                          borderRadius: tokens.radius,
                          border: `${isSelected ? 2 : 1}px solid ${isSelected ? accent : tokens.textMuted}`,
                          background: isSelected ? `${accent}1A` : tokens.white,
                          color: tokens.darkBlue,
                          fontFamily: tokens.fontBody,
                          fontWeight: isSelected ? 700 : 500,
                          fontSize: 14,
                          cursor: 'pointer',
                        }}
                      >
                        {shelf.label}{shelf.shelfNumber > 1 ? ` ${shelf.shelfNumber}` : ''}
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shelf Browse shortcut: only requires a module name */}
        <Button
          variant="secondary"
          disabled={!moduleName.trim()}
          onClick={() => {
            if (!moduleName.trim()) return
            dispatch({ type: 'BROWSE_EXPORT_SETUP', moduleName: moduleName.trim(), selectedShelfIds: [] })
          }}
          style={{ width: '100%', marginBottom: 12 }}
        >
          Create shelf browse
        </Button>

        {/* Next button */}
        <Button
          variant="primary"
          onClick={handleNext}
          disabled={nextDisabled}
          aria-describedby={nextDisabled ? 'next-hint' : undefined}
          style={{ width: '100%' }}
        >
          Next: question authoring →
        </Button>
        {nextDisabled && (
          <p id="next-hint" style={{ margin: '8px 0 0', fontSize: 14, color: tokens.textMuted }}>
            Add a module name and choose at least one shelf to continue
          </p>
        )}
      </div>
    </div>
  )
}
