import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { ScoreFloat } from './ScoreFloat.jsx'
import { tokens } from '../theme.js'
import '../ui.css'

export function QuizEngine({ question, onAnswer, answered }) {
  const [floatKey, setFloatKey] = React.useState(0)
  const [floatDelta, setFloatDelta] = React.useState(null)

  const { displayOptions, displayCorrectIndex } = React.useMemo(() => {
    if (question.type !== 'mcq') {
      return {
        displayOptions: ['True', 'False'],
        displayCorrectIndex: question.correctAnswer ? 0 : 1,
      }
    }
    const pairs = question.options
      .map((opt, i) => ({ opt, origIdx: i }))
      .filter(({ opt }) => opt.trim() !== '')

    for (let j = pairs.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1))
      ;[pairs[j], pairs[k]] = [pairs[k], pairs[j]]
    }

    return {
      displayOptions: pairs.map((p) => p.opt),
      displayCorrectIndex: pairs.findIndex((p) => p.origIdx === question.correctIndex),
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id])

  function handleAnswer(index) {
    if (answered) return
    const isCorrect = index === displayCorrectIndex
    const delta = isCorrect ? 1 : 0
    setFloatDelta(delta > 0 ? delta : null)
    setFloatKey((k) => k + 1)
    onAnswer?.({ selectedIndex: index, isCorrect, delta })
  }

  return (
    <div style={{ position: 'relative' }}>
      {floatDelta !== null && (
        <ScoreFloat delta={floatDelta} id={`score-${floatKey}`} />
      )}

      <p style={{ fontSize: 17, fontWeight: 600, color: tokens.darkBlue, marginBottom: 16, lineHeight: 1.5 }}>
        {question.type === 'mcq' ? question.question : question.statement}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {displayOptions.map((opt, i) => {
          let bg = tokens.white
          let border = `1.5px solid ${tokens.border}`
          let mark = null

          if (answered) {
            if (i === displayCorrectIndex) {
              bg = tokens.white; border = `2px solid ${tokens.correct}`
              mark = <Check size={18} color={tokens.correct} aria-label="Correct answer" />
            } else if (i === answered.selectedIndex && !answered.isCorrect) {
              bg = tokens.white; border = `2px solid ${tokens.incorrect}`
              mark = <X size={18} color={tokens.incorrect} aria-label="Your answer, incorrect" />
            }
          }

          return (
            <motion.button
              key={opt}
              // Hover border lives in CSS (.otc-option) so it never overwrites the answered border
              type="button"
              className="otc-option"
              whileHover={answered ? {} : { scale: 1.01 }}
              whileTap={answered ? {} : { scale: 0.99 }}
              onClick={() => handleAnswer(i)}
              disabled={!!answered}
              style={{
                background: bg, border, color: tokens.darkBlue, borderRadius: tokens.radius,
                padding: '12px 16px', textAlign: 'left',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                cursor: answered ? 'default' : 'pointer',
                fontFamily: tokens.fontBody, fontSize: 15, fontWeight: 400,
                transition: 'background 0.2s, border 0.2s, color 0.2s',
              }}
            >
              <span>{opt}</span>
              {mark}
            </motion.button>
          )
        })}
      </div>

      {/* Always-present live region so the feedback is announced when it appears */}
      <div role="status">
      <AnimatePresence>
        {answered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.3 }}
            style={{
              marginTop: 16, padding: '12px 16px',
              backgroundColor: tokens.limestone,
              border: `1px solid ${tokens.border}`,
              borderRadius: tokens.radius, fontSize: 14, color: tokens.darkBlue, lineHeight: 1.6,
            }}
          >
            <strong style={{ color: answered.isCorrect ? tokens.correct : tokens.incorrect }}>
              {answered.isCorrect ? 'Correct.' : 'Incorrect.'}
            </strong>
            {question.explanation ? ` ${question.explanation}` : ''}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  )
}
