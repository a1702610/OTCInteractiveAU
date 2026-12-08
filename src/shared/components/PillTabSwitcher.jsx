import React from 'react'
import { tokens } from '../theme.js'

// Underline tab bar (name kept for existing imports). ARIA tabs pattern:
// roving tabindex, ArrowLeft/ArrowRight/Home/End move and activate, clicks unchanged.
const FOCUS_CSS = `.otc-tab:focus-visible{outline:3px solid ${tokens.purple};outline-offset:-3px;border-radius:${tokens.radius}px}`

export function PillTabSwitcher({ tabs, activeTab, onTabChange, getTabId, getPanelId }) {
  const refs = React.useRef({})

  function handleKeyDown(e, index) {
    let next = null
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    if (next === null) return
    e.preventDefault()
    const tab = tabs[next]
    onTabChange(tab.id)
    refs.current[tab.id]?.focus()
  }

  const activeIndex = Math.max(0, tabs.findIndex((t) => t.id === activeTab))

  return (
    <div
      style={{
        display: 'flex',
        gap: 24,
        padding: '0 16px',
        backgroundColor: tokens.white,
        borderBottom: `1px solid ${tokens.border}`,
        borderRadius: tokens.radius,
        overflowX: 'auto',
      }}
      role="tablist"
    >
      <style>{FOCUS_CSS}</style>
      {tabs.map((tab, i) => {
        const active = activeTab === tab.id
        return (
          <button
            key={tab.id}
            ref={(el) => { refs.current[tab.id] = el }}
            type="button"
            className="otc-tab"
            role="tab"
            id={getTabId?.(tab.id)}
            aria-controls={getPanelId?.(tab.id)}
            aria-selected={active}
            tabIndex={i === activeIndex ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            style={{
              padding: '12px 2px 9px',
              border: 'none',
              borderBottom: `3px solid ${active ? tokens.purple : 'transparent'}`,
              background: 'transparent',
              cursor: 'pointer',
              fontFamily: tokens.fontHeadline,
              fontSize: 18,
              fontWeight: 500,
              color: active ? tokens.darkBlue : tokens.textMuted,
              transition: 'color 0.2s, border-color 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
