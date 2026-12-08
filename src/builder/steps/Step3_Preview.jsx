import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { useBuilder } from '../BuilderContext.jsx'
import { tokens } from '../../shared/theme.js'
import { Button } from '../ui.jsx'
import { PlayerApp } from '../../player/PlayerApp.jsx'
import { shelves as allShelves, products as allProducts } from '../../data/products.js'

function buildModuleDataFromContext(state) {
  const { moduleName, description, selectedShelfIds, scenarios, quizQuestions } = state
  const selectedShelves = allShelves.filter((s) => selectedShelfIds.includes(s.id))
  const selectedProducts = allProducts.filter((p) => selectedShelfIds.includes(p.category))
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    module: { name: moduleName, description, selectedShelfIds },
    shelves: selectedShelves,
    products: selectedProducts,
    scenarios,
    quizQuestions,
  }
}

export function Step3_Preview() {
  const { state, dispatch } = useBuilder()
  const moduleData = buildModuleDataFromContext(state)

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Preview banner. Not sticky, so it never covers the player header and logo. */}
      <div
        style={{
          background: tokens.limestone,
          borderLeft: `3px solid ${tokens.purple}`,
          borderBottom: `1px solid ${tokens.border}`,
          color: tokens.darkBlue,
          padding: '8px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          fontFamily: tokens.fontHeadline,
          fontWeight: 700,
          fontSize: 17,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <AlertTriangle size={18} aria-hidden="true" />
          Preview mode: this is not the student view
        </span>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'SET_STEP', step: 2 })}>
            ← Back to authoring
          </Button>
          <Button size="sm" onClick={() => dispatch({ type: 'SET_STEP', step: 4 })}>
            Export →
          </Button>
        </div>
      </div>
      {/* Player rendered inside builder */}
      <PlayerApp moduleData={moduleData} isDemoMode={false} isPreviewMode={true} />
    </div>
  )
}
