import React from 'react'
import { Trash2, ToggleLeft } from 'lucide-react'
import { tokens } from '../../../shared/theme.js'
import { IconButton, TypeChip } from '../../ui.jsx'
import { card, field, label as labelStyle } from '../../uiStyles.js'

export function TrueFalseEditor({ question, onUpdate, onDelete }) {
  return (
    <div style={{ ...card, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <TypeChip icon={ToggleLeft}>True / false</TypeChip>
        <IconButton label="Delete question" onClick={onDelete}>
          <Trash2 size={16} />
        </IconButton>
      </div>

      <label htmlFor={`st-${question.id}`} style={labelStyle}>Statement</label>
      <textarea
        id={`st-${question.id}`}
        value={question.statement}
        onChange={(e) => onUpdate({ statement: e.target.value })}
        placeholder="Enter the statement…"
        rows={3}
        style={{ ...field, resize: 'vertical', marginBottom: 14 }}
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
        {[true, false].map((val) => {
          const selected = question.correctAnswer === val
          return (
            <button
              key={String(val)}
              type="button"
              aria-pressed={selected}
              onClick={() => onUpdate({ correctAnswer: val })}
              style={{
                flex: 1, padding: '10px',
                borderRadius: tokens.radius,
                border: `${selected ? 2 : 1}px solid ${selected ? tokens.correct : tokens.textMuted}`,
                background: tokens.white,
                color: selected ? tokens.correct : tokens.darkBlue,
                fontFamily: tokens.fontHeadline,
                fontWeight: 700, fontSize: 18, cursor: 'pointer',
              }}
            >
              {val ? 'True' : 'False'}{selected ? ' (correct)' : ''}
            </button>
          )
        })}
      </div>

      <label htmlFor={`ex-${question.id}`} style={labelStyle}>
        Explanation <span style={{ fontWeight: 500, color: tokens.textMuted }}>(optional)</span>
      </label>
      <textarea
        id={`ex-${question.id}`}
        value={question.explanation}
        onChange={(e) => onUpdate({ explanation: e.target.value })}
        placeholder="Explanation…"
        rows={3}
        style={{ ...field, resize: 'vertical' }}
      />
    </div>
  )
}
