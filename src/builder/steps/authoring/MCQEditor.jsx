import React from 'react'
import { Trash2, ListChecks } from 'lucide-react'
import { tokens } from '../../../shared/theme.js'
import { IconButton, TypeChip } from '../../ui.jsx'
import { card, field, hint, label as labelStyle } from '../../uiStyles.js'

// 32px square hit area around the 18px radio
const radioHit = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, flexShrink: 0, cursor: 'pointer' }

export function MCQEditor({ question, onUpdate, onDelete }) {
  return (
    <div style={{ ...card, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <TypeChip icon={ListChecks}>Multiple choice</TypeChip>
        <IconButton label="Delete question" onClick={onDelete}>
          <Trash2 size={16} />
        </IconButton>
      </div>

      <label htmlFor={`q-${question.id}`} style={labelStyle}>Question</label>
      <textarea
        id={`q-${question.id}`}
        value={question.question}
        onChange={(e) => onUpdate({ question: e.target.value })}
        placeholder="Enter the question…"
        rows={3}
        style={{ ...field, resize: 'vertical', marginBottom: 14 }}
      />

      {question.options.map((opt, i) => (
        <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'center' }}>
          <label style={radioHit}>
            <input
              type="radio"
              name={`correct-${question.id}`}
              checked={question.correctIndex === i}
              onChange={() => onUpdate({ correctIndex: i })}
              aria-label={`Mark option ${i + 1} as correct`}
              style={{ width: 18, height: 18, margin: 0, accentColor: tokens.darkBlue }}
            />
          </label>
          <input
            type="text"
            value={opt}
            onChange={(e) => {
              const newOpts = [...question.options]
              newOpts[i] = e.target.value
              onUpdate({ options: newOpts })
            }}
            aria-label={`Option ${i + 1}`}
            placeholder={`Option ${i + 1}`}
            style={{ ...field, flex: 1, width: 'auto', padding: '8px 12px', fontSize: 14 }}
          />
        </div>
      ))}
      <p style={{ ...hint, margin: '2px 0 14px' }}>Select the radio button next to the correct answer</p>

      <label htmlFor={`ex-${question.id}`} style={labelStyle}>
        Explanation <span style={{ fontWeight: 500, color: tokens.textMuted }}>(optional)</span>
      </label>
      <textarea
        id={`ex-${question.id}`}
        value={question.explanation}
        onChange={(e) => onUpdate({ explanation: e.target.value })}
        placeholder="Explanation shown after answering…"
        rows={3}
        style={{ ...field, resize: 'vertical' }}
      />
    </div>
  )
}
