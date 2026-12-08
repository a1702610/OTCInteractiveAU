import React from 'react'
import logoDark from '../assets/brand/logo-dark.png'
import { tokens } from '../theme.js'

export const HEADER_HEIGHT = 73 // 48px logo + 2 x 12px padding + 1px border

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
        gap: 8,
        flexWrap: 'wrap',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <img src={logoDark} alt="Adelaide University" style={{ height: 48, width: 'auto', flexShrink: 0, display: 'block' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, marginLeft: 'auto' }}>
        <div style={{ textAlign: 'right', fontFamily: tokens.fontBody, fontSize: 12, color: tokens.textMuted, lineHeight: 1.35, minWidth: 0 }}>
          <div>{appName}</div>
          {subtitle && (
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 'min(260px, 40vw)' }}>{subtitle}</div>
          )}
        </div>
        {right}
      </div>
    </header>
  )
}
