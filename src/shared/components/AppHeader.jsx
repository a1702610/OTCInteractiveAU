import React from 'react'
import logoDark from '../assets/brand/logo-dark.png'
import { tokens } from '../theme.js'

export function AppHeader({ appName, subtitle, right }) {
  return (
    <header
      style={{
        background: tokens.white,
        borderBottom: `1px solid ${tokens.border}`,
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <img src={logoDark} alt="Adelaide University" style={{ height: 48, width: 'auto', display: 'block' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
        <div style={{ textAlign: 'right', fontFamily: tokens.fontBody, fontSize: 12, color: tokens.textMuted, lineHeight: 1.35, minWidth: 0 }}>
          <div>{appName}</div>
          {subtitle && (
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 260 }}>{subtitle}</div>
          )}
        </div>
        {right}
      </div>
    </header>
  )
}
