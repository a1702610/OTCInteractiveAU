import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '../PlayerContext.jsx'
import { QuizEngine } from '../../shared/components/QuizEngine.jsx'
import { FillInBlanksPlayer } from '../../shared/components/FillInBlanksPlayer.jsx'
import { ShelfModal } from '../../shared/components/ShelfModal.jsx'
import { ProgressBar } from '../../shared/components/ProgressBar.jsx'
import { formatScore } from '../../shared/utils/scoreUtils.js'
import { ResultCard } from '../../shared/components/ResultCard.jsx'
import { btnPrimary, btnSecondary } from '../../shared/components/resultStyles.js'
import { tokens } from '../../shared/theme.js'
import { shelfAccent } from '../../shared/brand.js'
import { shuffle } from '../../shared/utils/shuffleUtils.js'

export function Quiz({ onMoveToDragDrop }) {
  const { moduleData, addScore } = usePlayer()
  // Exclude drag & drop — they have their own tab
  const allQuestions = (moduleData?.quizQuestions || []).filter((q) => q.type !== 'dragdrop')

  const [restartKey, setRestartKey] = React.useState(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = React.useMemo(() => shuffle(allQuestions), [restartKey])
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [answers, setAnswers] = React.useState({})
  const [completed, setCompleted] = React.useState(false)
  const [activeRefShelf, setActiveRefShelf] = React.useState(null)

  if (allQuestions.length === 0) {
    return <p style={{ color: tokens.textMuted, fontSize: 14 }}>No quiz questions in this module.</p>
  }

  if (completed) {
    const quizScore = Object.values(answers).reduce((sum, a) => {
      if (a?.isCorrect || a?.isAllCorrect) return sum + 1
      return sum
    }, 0)
    const result = formatScore(quizScore, questions.length)
    return (
      <QuizCompletionScreen
        result={result}
        onRestart={() => {
          setCurrentIndex(0)
          setAnswers({})
          setCompleted(false)
          setRestartKey((k) => k + 1)
        }}
        onMoveToDragDrop={onMoveToDragDrop}
      />
    )
  }

  const question = questions[currentIndex]
  const answered = answers[question.id]

  const questionShelf = question.shelfId ? moduleData.shelves.find((s) => s.id === question.shelfId) : null

  function handleAnswer(result) {
    if (result.delta > 0) addScore(result.delta)
    setAnswers((prev) => ({ ...prev, [question.id]: result }))
  }

  function handleNext() {
    const next = currentIndex + 1
    if (next >= questions.length) {
      setCompleted(true)
    } else {
      setCurrentIndex(next)
    }
  }

  return (
    <div>
      <ProgressBar current={currentIndex} total={questions.length} height={6} label="Quiz progress" />
      <p style={{ fontSize: 13, color: tokens.textMuted, margin: '6px 0 16px', textAlign: 'right' }}>
        Question {currentIndex + 1} of {questions.length}
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          {/* Question card */}
          <div
            style={{
              background: tokens.white,
              border: `1px solid ${tokens.border}`,
              borderRadius: tokens.radius, padding: 20,
              marginBottom: 12,
            }}
          >
            {questionShelf && (
              <span
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: tokens.limestone, color: tokens.darkBlue,
                  border: `2px solid ${shelfAccent(questionShelf)}`,
                  borderRadius: tokens.radius, padding: '2px 10px',
                  fontSize: 12, fontWeight: 600, marginBottom: 12,
                }}
              >
                {questionShelf.label}
              </span>
            )}

            {question.type === 'fillinblanks' ? (
              <FillInBlanksPlayer
                question={question}
                onAnswer={answered ? undefined : handleAnswer}
                answered={answered}
              />
            ) : (
              <QuizEngine
                question={question}
                onAnswer={answered ? undefined : handleAnswer}
                answered={answered}
              />
            )}
          </div>

          {/* Next button */}
          {answered && (
            <div style={{ textAlign: 'right', marginBottom: 16 }}>
              <button
                onClick={handleNext}
                style={btnPrimary}
              >
                {currentIndex + 1 >= questions.length ? 'Finish' : 'Next'}
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Reference shelves — always shown, student can browse any shelf */}
      {moduleData.shelves.length > 0 && (
        <div style={{ marginTop: 28, paddingTop: 20, borderTop: `1px solid ${tokens.border}` }}>
          <p style={{ fontFamily: tokens.fontHeadline, fontSize: 16, fontWeight: 500, color: tokens.darkBlue, margin: '0 0 12px' }}>
            Reference shelves
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 10 }}>
            {moduleData.shelves.map((s) => {
              const count = moduleData.products.filter((p) => p.category === s.id).length
              return (
                <div
                  key={s.id}
                  style={{
                    background: tokens.white,
                    border: `1px solid ${tokens.border}`,
                    borderBottom: `3px solid ${shelfAccent(s)}`,
                    borderRadius: tokens.radius,
                    padding: '12px 14px',
                    display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', minWidth: 0,
                  }}
                >
                  <div style={{ flex: '1 1 120px', minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: tokens.darkBlue, fontSize: 14, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.label}</div>
                    <div style={{ fontSize: 12, color: tokens.textMuted }}>{count} {count === 1 ? 'product' : 'products'}</div>
                  </div>
                  <button
                    type="button"
                    className="otc-focus"
                    aria-label={`View ${s.label}`}
                    onClick={() => setActiveRefShelf(s)}
                    style={{
                      padding: '6px 12px',
                      background: tokens.white,
                      border: `2px solid ${tokens.darkBlue}`,
                      borderRadius: tokens.radius, color: tokens.darkBlue,
                      fontWeight: 700, fontSize: 13, cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    View
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {activeRefShelf && (
        <ShelfModal
          shelf={activeRefShelf}
          products={moduleData.products.filter((p) => p.category === activeRefShelf.id)}
          mode="browse"
          onClose={() => setActiveRefShelf(null)}
        />
      )}
    </div>
  )
}

function QuizCompletionScreen({ result, onRestart, onMoveToDragDrop }) {
  return (
    <ResultCard title="Quiz complete" result={result}>
      <button onClick={onRestart} style={btnSecondary}>Try again</button>
      {onMoveToDragDrop && (
        <button onClick={onMoveToDragDrop} style={btnPrimary}>Move to drag &amp; drop</button>
      )}
    </ResultCard>
  )
}
