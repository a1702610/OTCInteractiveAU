import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '../PlayerContext.jsx'
import { ShelfModal } from '../../shared/components/ShelfModal.jsx'
import { QuizEngine } from '../../shared/components/QuizEngine.jsx'
import { ProgressBar } from '../../shared/components/ProgressBar.jsx'
import { ResultCard } from '../../shared/components/ResultCard.jsx'
import { btnPrimary, btnSecondary } from '../../shared/components/resultStyles.js'
import { tokens } from '../../shared/theme.js'
import '../../shared/ui.css'
import { shelfAccent } from '../../shared/brand.js'
import { Check, X, AlertTriangle, User } from 'lucide-react'
import { formatScore } from '../../shared/utils/scoreUtils.js'

export function Scenarios({ onNavigateToQuiz }) {
  const { moduleData, addScore } = usePlayer()
  const scenarios = moduleData?.scenarios || []

  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [phase, setPhase] = React.useState('presenting') // presenting | feedback | followup
  const [pendingProductId, setPendingProductId] = React.useState(null)
  const [selectedProductId, setSelectedProductId] = React.useState(null)
  const [selectionResult, setSelectionResult] = React.useState(null)
  const [followupAnswered, setFollowupAnswered] = React.useState(null)
  const [completed, setCompleted] = React.useState(false)
  const [scenarioScore, setScenarioScore] = React.useState(0)
  const [shelfOpen, setShelfOpen] = React.useState(false)
  // Confirm unmounts both the selection dialog and its trigger, so move focus
  // to the feedback block (also announces it to screen readers).
  const feedbackRef = React.useRef(null)
  React.useEffect(() => {
    if (phase === 'feedback') feedbackRef.current?.focus()
  }, [phase])

  if (scenarios.length === 0) {
    return <p style={{ color: tokens.textMuted, fontSize: 14 }}>No patient scenarios in this module.</p>
  }

  const scenarioMaxScore = scenarios.reduce((sum, s) => sum + 1 + (s.followUpQuestion ? 1 : 0), 0)

  if (completed) {
    const result = formatScore(scenarioScore, scenarioMaxScore)
    return (
      <CompletionScreen
        result={result}
        onRestart={() => {
          setCurrentIndex(0); setCompleted(false); setPhase('presenting')
          setSelectionResult(null); setSelectedProductId(null)
          setPendingProductId(null); setFollowupAnswered(null); setScenarioScore(0)
        }}
        onNavigateToQuiz={onNavigateToQuiz}
      />
    )
  }

  const scenario = scenarios[currentIndex]
  const shelfData = moduleData.shelves.find((s) => s.id === scenario.shelfId) || null
  const shelfProducts = shelfData ? moduleData.products.filter((p) => p.category === shelfData.id) : []

  function handleProductPending(productId) {
    setPendingProductId((prev) => (prev === productId ? null : productId))
  }

  function handleConfirm() {
    if (!pendingProductId) return
    const productId = pendingProductId
    setSelectedProductId(productId)
    setPendingProductId(null)
    setShelfOpen(false)

    const bestIds = scenario.bestChoiceProductIds || (scenario.bestChoiceProductId ? [scenario.bestChoiceProductId] : [])
    let tier, delta
    if (bestIds.includes(productId)) {
      tier = 'best'; delta = 1
    } else if (scenario.acceptableProductIds?.includes(productId)) {
      tier = 'acceptable'; delta = 0.5
    } else {
      tier = 'incorrect'; delta = 0
    }
    if (delta > 0) {
      addScore(delta)
      setScenarioScore((prev) => prev + delta)
    }
    setSelectionResult({ tier, delta, productId })
    setPhase('feedback')
  }

  function handleNext() {
    if (phase === 'feedback' && scenario.followUpQuestion) {
      setPhase('followup')
      return
    }
    const nextIndex = currentIndex + 1
    if (nextIndex >= scenarios.length) {
      setCompleted(true)
    } else {
      setCurrentIndex(nextIndex)
      setPhase('presenting')
      setSelectedProductId(null)
      setPendingProductId(null)
      setSelectionResult(null)
      setFollowupAnswered(null)
    }
  }

  function handleFollowupAnswer(result) {
    if (result.isCorrect) {
      addScore(1)
      setScenarioScore((prev) => prev + 1)
    }
    setFollowupAnswered(result)
  }

  const tierLabels = { best: 'Best choice (+1)', acceptable: 'Acceptable (+0.5)', incorrect: 'Incorrect (0)' }
  const tierIcons = { best: Check, acceptable: AlertTriangle, incorrect: X }
  const tierColors = { best: tokens.correct, acceptable: tokens.darkBlue, incorrect: tokens.incorrect }

  const selectedProductName = selectedProductId
    ? moduleData.products.find((p) => p.id === selectedProductId)?.name
    : null

  return (
    <div>
      <ProgressBar current={currentIndex} total={scenarios.length} height={6} label="Scenario progress" />
      <p style={{ fontSize: 13, color: tokens.textMuted, margin: '6px 0 16px', textAlign: 'right' }}>
        Scenario {currentIndex + 1} of {scenarios.length}
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={scenario.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          {/* Patient card */}
          <div
            style={{
              background: tokens.white,
              border: `1px solid ${tokens.border}`,
              borderRadius: tokens.radius, padding: 20, marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <span
                aria-hidden="true"
                style={{
                  flexShrink: 0, width: 44, height: 44, borderRadius: '50%',
                  background: tokens.limestone, color: tokens.darkBlue,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <User size={24} />
              </span>
              <div>
                <h3 style={{ margin: 0, color: tokens.darkBlue, fontFamily: tokens.fontHeadline, fontWeight: 700, fontSize: 22 }}>{scenario.patient.name}</h3>
                <p style={{ margin: '6px 0 0', fontSize: 15, color: tokens.text, lineHeight: 1.6 }}>
                  {scenario.patient.description}
                </p>
              </div>
            </div>
          </div>

          {/* Select button — shown in presenting phase whenever there are products available */}
          {phase === 'presenting' && moduleData.products.length > 0 && (
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <button
                onClick={() => { setPendingProductId(null); setShelfOpen(true) }}
                style={{ ...btnPrimary, padding: '12px 28px' }}
              >
                Select a product
              </button>
            </div>
          )}

          {/* Selected product pill — shown after selection */}
          {phase !== 'presenting' && selectedProductName && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {shelfData && (
                  <span
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      background: tokens.limestone, color: tokens.darkBlue,
                      border: `2px solid ${shelfAccent(shelfData)}`,
                      borderRadius: tokens.radius, padding: '3px 12px',
                      fontSize: 12, fontWeight: 600,
                    }}
                  >
                    {shelfData.label}
                  </span>
                )}
                <span style={{ fontSize: 14, color: tokens.textMuted }}>
                  You selected: <strong style={{ color: tokens.darkBlue }}>{selectedProductName}</strong>
                </span>
              </div>
            </div>
          )}

          {/* Feedback */}
          {(phase === 'feedback' || phase === 'followup') && selectionResult && (
            <motion.div
              ref={feedbackRef}
              tabIndex={-1}
              role="status"
              className="otc-focus"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: selectionResult.tier === 'acceptable' ? tokens.limestone : tokens.white,
                borderRadius: tokens.radius, padding: 16, marginBottom: 16,
                ...(selectionResult.tier === 'acceptable'
                  ? { border: `1px solid ${tokens.border}`, borderLeft: `3px solid ${tokens.purple}` }
                  : { border: `2px solid ${tierColors[selectionResult.tier]}` }),
              }}
            >
              <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: tierColors[selectionResult.tier], fontSize: 15 }}>
                {React.createElement(tierIcons[selectionResult.tier], { size: 18, 'aria-hidden': true })}
                {tierLabels[selectionResult.tier]}
              </p>
              {selectionResult.tier === 'incorrect' && (() => {
                const bestIds = scenario.bestChoiceProductIds || (scenario.bestChoiceProductId ? [scenario.bestChoiceProductId] : [])
                const bestNames = bestIds.map((id) => moduleData.products.find((p) => p.id === id)?.name || id).join(', ')
                return (
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: tokens.textMuted }}>
                    Best choice{bestIds.length > 1 ? 's' : ''}: <strong style={{ color: tokens.darkBlue }}>{bestNames}</strong>
                  </p>
                )
              })()}
              <p style={{ margin: '8px 0 0', fontSize: 14, color: tokens.darkBlue, lineHeight: 1.6 }}>
                {scenario.explanation}
              </p>
            </motion.div>
          )}

          {/* Follow-up MCQ */}
          {phase === 'followup' && scenario.followUpQuestion && (
            <div style={{ background: tokens.white, border: `1px solid ${tokens.border}`, borderRadius: tokens.radius, padding: 16, marginBottom: 16 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: tokens.darkBlue, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Follow-up question</p>
              <QuizEngine
                question={{ ...scenario.followUpQuestion, type: 'mcq' }}
                onAnswer={followupAnswered ? undefined : handleFollowupAnswer}
                answered={followupAnswered}
              />
            </div>
          )}

          {/* Next button */}
          {(phase === 'feedback' || (phase === 'followup' && followupAnswered)) && (
            <div style={{ textAlign: 'right' }}>
              <button
                onClick={handleNext}
                style={btnPrimary}
              >
                {currentIndex + 1 >= scenarios.length && !(phase === 'feedback' && scenario.followUpQuestion) ? 'Finish' : 'Next'}
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Shelf selection modal — single shelf if assigned, all shelves as fallback */}
      {shelfOpen && (
        <ShelfModal
          shelf={shelfData}
          shelves={shelfData ? undefined : moduleData.shelves}
          products={shelfData ? shelfProducts : undefined}
          allProducts={shelfData ? undefined : moduleData.products}
          mode="select"
          selectedProductId={pendingProductId}
          onSelect={handleProductPending}
          onConfirm={handleConfirm}
          onClose={() => { setShelfOpen(false); setPendingProductId(null) }}
        />
      )}
    </div>
  )
}

function CompletionScreen({ result, onRestart, onNavigateToQuiz }) {
  return (
    <ResultCard title="Scenarios complete" result={result}>
      <button onClick={onRestart} style={btnSecondary}>Try again</button>
      {onNavigateToQuiz && (
        <button onClick={onNavigateToQuiz} style={btnPrimary}>Move to quiz</button>
      )}
    </ResultCard>
  )
}
