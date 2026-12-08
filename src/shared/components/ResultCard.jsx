import { motion } from 'framer-motion'
import { tokens } from '../theme.js'

// Grade badge: text uses grade.textColor (AA); the Pass grade is outlined Dark Blue on Limestone.
export function GradeBadge({ grade }) {
  return (
    <div
      style={{
        display: 'inline-block', background: grade.color, color: grade.textColor,
        border: `2px solid ${grade.outline ? tokens.darkBlue : 'transparent'}`,
        borderRadius: tokens.radius, padding: '6px 20px',
        fontFamily: tokens.fontHeadline, fontWeight: 700, fontSize: 22, marginBottom: 12,
      }}
    >
      {grade.label} ({grade.code})
    </div>
  )
}

export function ResultCard({ title, result, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        textAlign: 'center', padding: 32,
        background: tokens.white,
        border: `1px solid ${tokens.border}`,
        borderRadius: tokens.radius,
      }}
    >
      <h2 style={{ fontFamily: tokens.fontHeadline, fontWeight: 700, fontSize: 30, color: tokens.darkBlue, margin: '0 0 12px' }}>
        {title}
      </h2>
      <GradeBadge grade={result.grade} />
      <p style={{ color: tokens.textMuted, fontSize: 15, margin: '0 0 24px' }}>
        {result.score} / {result.maxScore} points ({result.percentage}%)
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        {children}
      </div>
    </motion.div>
  )
}
