import React from 'react'
import { AlertTriangle } from 'lucide-react'
import { tokens } from '../shared/theme.js'
import '../shared/ui.css' // .otc-hit and .otc-sr-only helpers (focus rules for buttons live in builder.html)

// Shared builder styles and controls. Flat colours, tokens only.

const base = {
  fontFamily: tokens.fontHeadline,
  fontWeight: 700,
  borderRadius: tokens.radius,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  lineHeight: 1.2,
}

const SIZES = {
  md: { padding: '10px 24px', fontSize: 17 },
  sm: { padding: '6px 14px', fontSize: 15 },
}

function variantStyle(variant, hover, disabled) {
  if (disabled) {
    return { background: tokens.border, color: tokens.textMuted, border: `1px solid ${tokens.border}`, cursor: 'not-allowed' }
  }
  if (variant === 'secondary') {
    return {
      background: hover ? tokens.limestone : tokens.white,
      color: tokens.darkBlue,
      border: `1px solid ${tokens.darkBlue}`,
    }
  }
  if (variant === 'destructive') {
    return {
      background: hover ? tokens.limestone : tokens.white,
      color: tokens.incorrect,
      border: `1px solid ${tokens.incorrect}`,
    }
  }
  return {
    background: hover ? tokens.brightBlue : tokens.darkBlue,
    color: tokens.white,
    border: `1px solid ${hover ? tokens.brightBlue : tokens.darkBlue}`,
  }
}

// variant: primary (Dark Blue, hover Bright Blue) | secondary (white, Dark Blue border) | destructive (incorrect text and border)
export function Button({ variant = 'primary', size = 'md', disabled = false, style, children, ...rest }) {
  const [hover, setHover] = React.useState(false)
  return (
    <button
      type="button"
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ ...base, ...SIZES[size], ...variantStyle(variant, hover, disabled), ...style }}
      {...rest}
    >
      {children}
    </button>
  )
}

// Borderless icon button, used for delete icons.
export function IconButton({ label, color = tokens.incorrect, children, style, ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="otc-hit otc-focus-inset"
      style={{ background: 'none', border: 'none', cursor: 'pointer', color, padding: 4, minWidth: 24, minHeight: 24, alignItems: 'center', justifyContent: 'center', display: 'inline-flex', ...style }}
      {...rest}
    >
      {children}
    </button>
  )
}

// Neutral question-type chip: Dark Blue text on Limestone, with a lucide icon.
export function TypeChip({ icon, children }) {
  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        background: tokens.limestone, color: tokens.darkBlue,
        borderRadius: tokens.radius, padding: '4px 10px',
        fontFamily: tokens.fontHeadline, fontWeight: 700, fontSize: 15,
      }}
    >
      {React.createElement(icon, { size: 15, 'aria-hidden': true })}
      {children}
    </span>
  )
}

// Warning style: Dark Blue on Limestone, 3px Purple left border, AlertTriangle icon.
export function Warning({ children, style }) {
  return (
    <div
      role="alert"
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        background: tokens.limestone, color: tokens.darkBlue,
        borderLeft: `3px solid ${tokens.purple}`,
        padding: '10px 16px', fontSize: 14, ...style,
      }}
    >
      <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
      <div>{children}</div>
    </div>
  )
}
