import React from 'react'
import { Trash2, ListChecks } from 'lucide-react'
import { tokens } from '../../../shared/theme.js'
import { IconButton, TypeChip } from '../../ui.jsx'
import { card, field, hint } from '../../uiStyles.js'

export function MCQEditor({ question, onUpdate, onDelete }) {
  return (
    <div style={{ ...card, padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <TypeChip icon={ListChecks}>Multiple choice</TypeChip>
        <IconButton label="Delete question" onClick={onDelete}>
          <Trash2 size={16} />
        </IconButton>
      </div>

      <textarea
        aria-label="Question"
        value={question.question}
        onChange={(e) => onUpdate({ question: e.target.value })}
        placeholder="Enter the question…"
        rows={3}
        style={{ ...field, resize: 'vertical', marginBottom: 14 }}
      />

      {question.options.map((opt, i) => (
        <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'center' }}>
          <input
            type="radio"
            name={`correct-${question.id}`}
            checked={question.correctIndex === i}
            onChange={() => onUpdate({ correctIndex: i })}
            aria-label={`Mark option ${i + 1} as correct`}
            style={{ flexShrink: 0, width: 18, height: 18, accentColor: tokens.darkBlue }}
          />
          <input
            type="text"
            value={opt}
            onChange={(e) => {
              const newOpts = [...question.options]
              newOpts[i] = e.target.value
              onUpdate({ options: newOpts })
            }}
            placeholder={`Option ${i + 1}`}
            style={{ ...field, flex: 1, width: 'auto', padding: '8px 12px', fontSize: 14 }}
          />
        </div>
      ))}
      <p style={{ ...hint, margin: '2px 0 14px' }}>Select the radio button next to the correct answer</p>

      <textarea
        aria-label="Explanation"
        value={question.explanation}
        onChange={(e) => onUpdate({ explanation: e.target.value })}
        placeholder="Explanation shown after answering…"
        rows={3}
        style={{ ...field, resize: 'vertical' }}
      />
    </div>
  )
}
