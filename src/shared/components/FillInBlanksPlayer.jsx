import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ScoreFloat } from './ScoreFloat.jsx'
import { Check, X } from 'lucide-react'
import { tokens } from '../theme.js'

function parseSentence(sentence) {
  return sentence.split('_')
}

function checkAnswer(input, accepted) {
  const normalised = input.trim().toLowerCase()
  return accepted.some((a) => a.trim().toLowerCase() === normalised)
}

export function FillInBlanksPlayer({ question, onAnswer, answered }) {
  const segments = parseSentence(question.sentence || '')
  const blankCount = segments.length - 1
  const [inputs, setInputs] = React.useState(() => Array(blankCount).fill(''))
  const [floatKey, setFloatKey] = React.useState(0)

  function handleSubmit() {
    if (answered) return
    const results = inputs.map((val, i) =>
      checkAnswer(val, question.blanks?.[i]?.answers || [])
    )
    const isAllCorrect = results.every(Boolean)
    const delta = isAllCorrect ? 1 : 0
    if (delta > 0) setFloatKey((k) => k + 1)
    onAnswer?.({ inputs, results, isAllCorrect, delta })
  }

  return (
    <div style={{ position: 'relative' }}>
      {answered && answered.delta > 0 && (
        <ScoreFloat delta={answered.delta} id={`score-${floatKey}`} />
      )}

      {/* Sentence with inline inputs */}
      <div style={{ fontSize: 16, fontWeight: 400, fontFamily: tokens.fontBody, color: tokens.darkBlue, lineHeight: 2.2, marginBottom: 20, flexWrap: 'wrap', display: 'flex', alignItems: 'center', gap: '0 4px' }}>
        {segments.map((seg, i) => (
          <React.Fragment key={i}>
            <span>{seg}</span>
            {i < blankCount && (
              <input
                type="text"
                value={inputs[i]}
                onChange={(e) => {
                  if (answered) return
                  const next = [...inputs]
                  next[i] = e.target.value
                  setInputs(next)
                }}
                disabled={!!answered}
                placeholder="…"
                aria-label={`Blank ${i + 1} of ${blankCount}`}
                style={{
                  display: 'inline-block',
                  width: 140,
                  padding: '4px 10px',
                  borderRadius: tokens.radius,
                  border: answered
                    ? `2px solid ${answered.results?.[i] ? tokens.correct : tokens.incorrect}`
                    : `2px solid ${tokens.purple}`,
                  fontSize: 15,
                  fontWeight: 600,
                  color: tokens.darkBlue,
                  fontFamily: tokens.fontBody,
                  background: tokens.white,
                  outline: 'none',
                  verticalAlign: 'middle',
                }}
              />
            )}
            {i < blankCount && answered && (
              answered.results?.[i]
                ? <Check size={16} aria-hidden="true" style={{ color: tokens.correct, flexShrink: 0 }} />
                : <X size={16} aria-hidden="true" style={{ color: tokens.incorrect, flexShrink: 0 }} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Submit button */}
      {!answered && (
        <button
          type="button"
          className="otc-focus"
          onClick={handleSubmit}
          disabled={inputs.some((v) => !v.trim())}
          style={{
            background: inputs.some((v) => !v.trim()) ? tokens.border : tokens.darkBlue,
            color: inputs.some((v) => !v.trim()) ? tokens.textMuted : tokens.white,
            border: 'none',
            borderRadius: tokens.radius,
            padding: '10px 24px',
            fontFamily: tokens.fontHeadline,
            fontWeight: 700,
            fontSize: 16,
            cursor: inputs.some((v) => !v.trim()) ? 'default' : 'pointer',
          }}
        >
          Check answers
        </button>
      )}

      {/* Result feedback (always-present live region) */}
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
            <strong style={{ color: answered.isAllCorrect ? tokens.correct : tokens.incorrect }}>
              {answered.isAllCorrect ? 'All correct.' : 'Not quite.'}
            </strong>
            {!answered.isAllCorrect && (
              <div style={{ marginTop: 6, fontSize: 13, color: tokens.textMuted }}>
                {(question.blanks || []).map((blank, i) => (
                  <div key={i}>
                    Blank {i + 1}: accepted — {blank.answers.join(', ')}
                  </div>
                ))}
              </div>
            )}
            {question.explanation && (
              <div style={{ marginTop: 8 }}>{question.explanation}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  )
}
