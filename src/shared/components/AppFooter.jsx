import React from 'react'
import { tokens } from '../theme.js'

export function AppFooter() {
  return (
    <footer
      style={{
        borderTop: `1px solid ${tokens.border}`,
        padding: '12px 24px',
        textAlign: 'center',
        fontFamily: tokens.fontBody,
        fontSize: 11,
        color: tokens.textMuted,
      }}
    >
      PRV14404 / CRICOS 04249J
    </footer>
  )
}
