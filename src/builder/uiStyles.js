import { tokens } from '../shared/theme.js'

// Shared builder style objects. Flat colours, tokens only.

export const field = {
  width: '100%',
  padding: '10px 14px',
  fontSize: 15,
  fontFamily: tokens.fontBody,
  border: `1px solid ${tokens.textMuted}`,
  borderRadius: tokens.radius,
  background: tokens.white,
  color: tokens.text,
}

export const fieldSm = { ...field, padding: '6px 10px', fontSize: 13 }

export const label = {
  display: 'block',
  fontFamily: tokens.fontHeadline,
  fontWeight: 700,
  fontSize: 16,
  color: tokens.text,
  marginBottom: 6,
}

export const hint = { fontSize: 13, color: tokens.textMuted, margin: 0 }

export const card = {
  background: tokens.white,
  border: `1px solid ${tokens.border}`,
  borderRadius: tokens.radius,
  boxShadow: tokens.plankShadow,
}

export const errorText = { color: tokens.incorrect }

// Page-level step bar (below the AppHeader).
export const stepBar = {
  background: tokens.white,
  borderBottom: `1px solid ${tokens.border}`,
  padding: '12px 24px',
  display: 'flex',
  alignItems: 'center',
  gap: 16,
  flexWrap: 'wrap',
}

export const stepTitle = {
  margin: 0,
  fontFamily: tokens.fontHeadline,
  fontWeight: 700,
  fontSize: 24,
  color: tokens.text,
}
