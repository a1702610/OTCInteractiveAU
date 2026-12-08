import React from 'react'
import { UserRound, ListChecks, Move } from 'lucide-react'
import { useBuilder } from '../BuilderContext.jsx'
import { tokens } from '../../shared/theme.js'
import { shelfAccent } from '../../shared/brand.js'
import { Button, Warning } from '../ui.jsx'
import { stepBar, stepTitle } from '../uiStyles.js'
import { shelves as allShelves, getProductsByShelf, products as allProducts } from '../../data/products.js'
import { ScenarioEditor } from './authoring/ScenarioEditor.jsx'
import { QuizEditor } from './authoring/QuizEditor.jsx'
import { DragDropEditor } from './authoring/DragDropEditor.jsx'
import { ProductModal } from '../../shared/components/ProductModal.jsx'
import { ShelfModal } from '../../shared/components/ShelfModal.jsx'

export function Step2_Authoring() {
  const { state, dispatch, generateId } = useBuilder()
  const { selectedShelfIds, scenarios, quizQuestions, orphanedProductIds } = state

  const activeShelvesData = allShelves.filter((s) => selectedShelfIds.includes(s.id))
  const [activeShelfId, setActiveShelfId] = React.useState(activeShelvesData[0]?.id || null)
  const [activePanel, setActivePanel] = React.useState('scenarios')
  const [sidebarModalProduct, setSidebarModalProduct] = React.useState(null)
  const [shelfViewOpen, setShelfViewOpen] = React.useState(null)

  const hasOrphans = orphanedProductIds.size > 0

  const activeShelfProducts = activeShelfId ? getProductsByShelf(activeShelfId) : []
  const allSelectedProducts = allProducts.filter((p) => selectedShelfIds.includes(p.category))
  const dragDropQuestions = quizQuestions.filter((q) => q.type === 'dragdrop')

function addScenario() {
    const scenario = {
      id: generateId(),
      shelfId: activeShelfId,
      patient: { name: '', avatarEmoji: '👤', description: '' },
      bestChoiceProductId: null,
      acceptableProductIds: [],
      explanation: '',
      followUpQuestion: null,
    }
    dispatch({ type: 'ADD_SCENARIO', scenario })
  }

  const shelfScenarios = scenarios.filter((s) => s.shelfId === activeShelfId)
  const shelfQuizCount = quizQuestions.filter((q) => q.shelfId === activeShelfId && q.type !== 'dragdrop').length

  return (
    <div style={{ height: 'calc(100vh - var(--app-header-h, 73px) - 40px)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Step bar */}
      <div style={stepBar}>
        <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'SET_STEP', step: 1 })}>← Setup</Button>
        <h2 style={stepTitle}>Question authoring</h2>
        <Button size="sm" onClick={() => dispatch({ type: 'SET_STEP', step: 3 })} style={{ marginLeft: 'auto' }}>
          Preview →
        </Button>
      </div>

      {/* Orphan warning */}
      {hasOrphans && (
        <Warning style={{ padding: '10px 24px' }}>
          {orphanedProductIds.size} question{orphanedProductIds.size > 1 ? 's reference' : ' references'} products that no longer exist. Please update or delete them before exporting.
        </Warning>
      )}

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Shelf + product sidebar */}
        <div
          style={{
            width: 240,
            background: tokens.white,
            borderRight: `1px solid ${tokens.border}`,
            overflowY: 'auto',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Shelf list */}
          <div>
            <p style={{ fontFamily: tokens.fontHeadline, fontSize: 18, fontWeight: 700, color: tokens.text, margin: 0, padding: '14px 14px 6px' }}>
              Choose a shelf
            </p>
            {activeShelvesData.map((shelf) => {
              const scCount = scenarios.filter((s) => s.shelfId === shelf.id).length
              const qCount = quizQuestions.filter((q) => q.shelfId === shelf.id).length
              const isActive = shelf.id === activeShelfId
              const shelfProds = getProductsByShelf(shelf.id)
              const accent = shelfAccent(shelf)
              return (
                <div
                  key={shelf.id}
                  style={{
                    display: 'flex', alignItems: 'center',
                    margin: '2px 6px',
                    borderRadius: tokens.radius,
                    border: isActive ? `2px solid ${accent}` : '2px solid transparent',
                    background: isActive ? `${accent}1A` : 'transparent',
                    transition: 'all 0.15s',
                  }}
                >
                  <button
                    onClick={() => setActiveShelfId(shelf.id)}
                    style={{
                      flex: 1, textAlign: 'left',
                      padding: '12px 8px 12px 13px',
                      border: 'none', background: 'transparent', cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: 14, display: 'block', color: tokens.darkBlue, fontWeight: isActive ? 700 : 500 }}>{shelf.label}{shelf.shelfNumber > 1 ? ` ${shelf.shelfNumber}` : ''}</span>
                    <span style={{ fontSize: 12, color: tokens.textMuted }}>
                      {scCount} scenario{scCount !== 1 ? 's' : ''} · {qCount} question{qCount !== 1 ? 's' : ''}
                    </span>
                  </button>
                  {shelfProds.length > 0 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setShelfViewOpen(shelf)}
                      style={{ marginRight: 8, padding: '3px 8px', fontSize: 13, whiteSpace: 'nowrap' }}
                    >
                      View shelf
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Main panel */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {/* Panel switcher — always visible */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: tokens.white, borderRadius: tokens.radius, padding: 4, width: 'fit-content', border: `1px solid ${tokens.border}`, flexWrap: 'wrap' }}>
            {[
              { id: 'scenarios', icon: UserRound, label: `Scenarios (${shelfScenarios.length})` },
              { id: 'quiz', icon: ListChecks, label: `Quiz (${shelfQuizCount})` },
              { id: 'dragdrop', icon: Move, label: `Drag & drop (${dragDropQuestions.length})` },
            ].map(({ id, icon, label }) => (
              <button
                key={id}
                onClick={() => setActivePanel(id)}
                style={{
                  padding: '7px 18px', borderRadius: tokens.radius, border: 'none',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: activePanel === id ? tokens.darkBlue : 'transparent',
                  color: activePanel === id ? tokens.white : tokens.darkBlue,
                  fontFamily: tokens.fontHeadline, fontWeight: 700, fontSize: 16, cursor: 'pointer',
                }}
              >
                {React.createElement(icon, { size: 16, 'aria-hidden': true })}
                {label}
              </button>
            ))}
          </div>

          {!activeShelfId ? (
            <p style={{ color: tokens.textMuted }}>Select a shelf to start authoring.</p>
          ) : (
            <>

              {/* Scenarios panel */}
              {activePanel === 'scenarios' && (
                <div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 12 }}>
                    {shelfScenarios.map((scenario) => (
                      <ScenarioEditor
                        key={scenario.id}
                        scenario={scenario}
                        onUpdate={(updates) => dispatch({ type: 'UPDATE_SCENARIO', id: scenario.id, updates })}
                        onDelete={() => {
                          if (window.confirm('Delete this scenario?')) {
                            dispatch({ type: 'DELETE_SCENARIO', id: scenario.id })
                          }
                        }}
                      />
                    ))}
                  </div>
                  {shelfScenarios.length === 0 && (
                    <p style={{ color: tokens.textMuted, fontSize: 13 }}>No scenarios yet for this shelf.</p>
                  )}
                  <Button variant="secondary" onClick={addScenario}>+ Add scenario</Button>
                </div>
              )}

              {/* Quiz panel */}
              {activePanel === 'quiz' && (
                <QuizEditor shelfId={activeShelfId} />
              )}

              {/* Drag & Drop panel */}
              {activePanel === 'dragdrop' && (
                <div>
                  <p style={{ fontSize: 13, color: tokens.textMuted, margin: '0 0 12px' }}>
                    Drag & Drop questions use products from <strong style={{ color: tokens.text }}>all selected shelves</strong>.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 12 }}>
                    {dragDropQuestions.map((q) => (
                      <DragDropEditor
                        key={q.id}
                        question={q}
                        allProducts={allSelectedProducts}
                        onUpdate={(updates) => dispatch({ type: 'UPDATE_QUIZ_QUESTION', id: q.id, updates })}
                        onDelete={() => {
                          if (window.confirm('Delete this Drag & Drop question?')) {
                            dispatch({ type: 'DELETE_QUIZ_QUESTION', id: q.id })
                          }
                        }}
                      />
                    ))}
                  </div>
                  {dragDropQuestions.length === 0 && (
                    <p style={{ color: tokens.textMuted, fontSize: 13, margin: '0 0 12px' }}>No Drag & Drop questions yet.</p>
                  )}
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
                      dispatch({
                        type: 'ADD_QUIZ_QUESTION',
                        question: { id, type: 'dragdrop', shelfId: null, instruction: '', categories: [], productAssignments: [], explanation: '' },
                      })
                    }}
                  >
                    + Add drag & drop question
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Sidebar product zoom modal */}
      <ProductModal product={sidebarModalProduct} onClose={() => setSidebarModalProduct(null)} />

      {/* Shelf view modal */}
      {shelfViewOpen && (
        <ShelfModal
          shelf={shelfViewOpen}
          products={getProductsByShelf(shelfViewOpen.id)}
          mode="browse"
          onClose={() => setShelfViewOpen(null)}
        />
      )}
    </div>
  )
}
