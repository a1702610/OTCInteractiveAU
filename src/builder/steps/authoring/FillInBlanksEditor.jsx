import React from 'react'
import { Trash2, TextCursorInput } from 'lucide-react'
import { tokens } from '../../../shared/theme.js'
import { IconButton, TypeChip } from '../../ui.jsx'
import { card, field, label as labelStyle, hint } from '../../uiStyles.js'

function BlankAnswerInput({ initialAnswers, onCommit, label }) {
  const [text, setText] = React.useState(() => (initialAnswers || []).join(', '))
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={labelStyle}>
        {label} <span style={{ fontWeight: 500, color: tokens.textMuted }}>(comma-separated, case-insensitive)</span>
      </label>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => onCommit(text.split(',').map((a) => a.trim()).filter(Boolean))}
        placeholder="e.g. NSAID, non-steroidal anti-inflammatory"
        style={{ ...field, padding: '8px 12px', fontSize: 14 }}
      />
    </div>
  )
}

export function FillInBlanksEditor({ question, onUpdate, onDelete }) {
  const blankCount = (question.sentence || '').split('_').length - 1
  const blanks = question.blanks || []

  function handleSentenceChange(sentence) {
    const newCount = sentence.split('_').length - 1
    const newBlanks = Array.from({ length: newCount }, (_, i) => blanks[i] || { answers: [] })
    onUpdate({ sentence, blanks: newBlanks })
  }

  function updateBlankAnswers(blankIndex, answers) {
    const newBlanks = blanks.map((b, i) => (i === blankIndex ? { answers } : b))
    onUpdate({ blanks: newBlanks })
  }

  return (
    <div style={{ ...card, padding: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <TypeChip icon={TextCursorInput}>Fill in the blanks</TypeChip>
        <IconButton label="Delete question" onClick={onDelete}>
          <Trash2 size={16} />
        </IconButton>
      </div>

      <label style={labelStyle}>
        Sentence <span style={{ fontWeight: 500, color: tokens.textMuted }}>(use _ for each blank)</span>
      </label>
      <textarea
        value={question.sentence || ''}
        onChange={(e) => handleSentenceChange(e.target.value)}
        placeholder="e.g. Aspirin belongs to the _ drug class and is used for _."
        rows={3}
        style={{ ...field, resize: 'vertical', marginBottom: 4 }}
      />
      <p style={{ ...hint, margin: '0 0 16px' }}>
        {blankCount === 0 ? 'No blanks detected — add _ to create blanks.' : `${blankCount} blank${blankCount > 1 ? 's' : ''} detected`}
      </p>

      {blanks.map((blank, i) => (
        <BlankAnswerInput
          key={i}
          initialAnswers={blank.answers}
          label={`Blank ${i + 1} — accepted answers`}
          onCommit={(answers) => updateBlankAnswers(i, answers)}
        />
      ))}

      <label style={{ ...labelStyle, marginTop: blankCount > 0 ? 4 : 0 }}>Explanation</label>
      <textarea
        value={question.explanation || ''}
        onChange={(e) => onUpdate({ explanation: e.target.value })}
        placeholder="Explanation shown after answering… (optional)"
        rows={3}
        style={{ ...field, resize: 'vertical' }}
      />
    </div>
  )
}
