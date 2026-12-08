import { tokens } from '../theme.js'

export function calculateGrade(percentage) {
  if (percentage >= 85) return { label: 'High Distinction', code: 'HD', color: tokens.darkBlue }
  if (percentage >= 75) return { label: 'Distinction',      code: 'D',  color: tokens.brightBlue }
  if (percentage >= 65) return { label: 'Credit',           code: 'C',  color: tokens.purple }
  if (percentage >= 50) return { label: 'Pass',             code: 'P',  color: tokens.limestone, outline: true }
  return                       { label: 'Fail',             code: 'F',  color: tokens.incorrect }
}

export function formatScore(score, maxScore) {
  const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
  return { score, maxScore, percentage: pct, grade: calculateGrade(pct) }
}
