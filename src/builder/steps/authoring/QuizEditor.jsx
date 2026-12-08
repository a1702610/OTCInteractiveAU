import React from 'react'
import { Plus, ChevronDown, ListChecks, ToggleLeft, TextCursorInput } from 'lucide-react'
import { tokens } from '../../../shared/theme.js'
import { Button } from '../../ui.jsx'
import { hint } from '../../uiStyles.js'
import { useBuilder } from '../../BuilderContext.jsx'
import { MCQEditor } from './MCQEditor.jsx'
import { TrueFalseEditor } from './TrueFalseEditor.jsx'
import { FillInBlanksEditor } from './FillInBlanksEditor.jsx'

export function QuizEditor({ shelfId }) {
  const { state, dispatch, generateId } = useBuilder()
  const [addMenuOpen, setAddMenuOpen] = React.useState(false)

  const shelfQuestions = state.quizQuestions.filter((q) => q.shelfId === shelfId && q.type !== 'dragdrop')

  function addQuestion(type) {
    setAddMenuOpen(false)
    const base = { id: generateId(), type, shelfId }
    let question
    if (type === 'mcq') {
      question = { ...base, question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' }
    } else if (type === 'truefalse') {
      question = { ...base, statement: '', correctAnswer: true, explanation: '' }
    } else if (type === 'fillinblanks') {
      question = { ...base, sentence: '', blanks: [], explanation: '' }
    } else {
      question = { ...base, instruction: '', categories: [], productAssignments: [], explanation: '' }
    }
    dispatch({ type: 'ADD_QUIZ_QUESTION', question })
  }

  function updateQuestion(id, updates) {
    dispatch({ type: 'UPDATE_QUIZ_QUESTION', id, updates })
  }

  function deleteQuestion(id) {
    if (window.confirm('Delete this question?')) {
      dispatch({ type: 'DELETE_QUIZ_QUESTION', id })
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 12 }}>
        {shelfQuestions.map((q) => {
          const props = {
            question: q,
            onUpdate: (updates) => updateQuestion(q.id, updates),
            onDelete: () => deleteQuestion(q.id),
          }
          if (q.type === 'mcq') return <MCQEditor key={q.id} {...props} />
          if (q.type === 'truefalse') return <TrueFalseEditor key={q.id} {...props} />
          if (q.type === 'fillinblanks') return <FillInBlanksEditor key={q.id} {...props} />
          return null
        })}
      </div>

      {shelfQuestions.length === 0 && (
        <p style={{ ...hint, margin: '0 0 12px' }}>No quiz questions yet for this shelf.</p>
      )}

      {/* Add question dropdown */}
      <div style={{ position: 'relative' }}>
        <Button variant="secondary" onClick={() => setAddMenuOpen(!addMenuOpen)} aria-expanded={addMenuOpen}>
          <Plus size={15} aria-hidden="true" /> Add question <ChevronDown size={14} aria-hidden="true" />
        </Button>
        {addMenuOpen && (
          <div
            style={{
              position: 'absolute', top: '110%', left: 0, zIndex: 10,
              background: tokens.white,
              border: `1px solid ${tokens.darkBlue}`,
              borderRadius: tokens.radius,
              boxShadow: tokens.plankShadow,
              minWidth: 200, overflow: 'hidden',
            }}
          >
            {[
              { type: 'mcq', label: 'Multiple choice', icon: ListChecks },
              { type: 'truefalse', label: 'True / false', icon: ToggleLeft },
              { type: 'fillinblanks', label: 'Fill in the blanks', icon: TextCursorInput },
            ].map((opt) => (
              <button
                key={opt.type}
                onClick={() => addQuestion(opt.type)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, width: '100%', textAlign: 'left',
                  padding: '10px 16px', border: 'none', background: 'none',
                  color: tokens.darkBlue, fontFamily: tokens.fontHeadline, fontWeight: 700, fontSize: 16, cursor: 'pointer',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = tokens.limestone}
                onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
              >
                <opt.icon size={16} aria-hidden="true" />
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
