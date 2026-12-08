import { tokens } from '../theme.js'

// Underline tab bar (name kept for existing imports). Keyboard behaviour is the
// native button behaviour: Tab to focus, Enter or Space to activate.
const FOCUS_CSS = `.otc-tab:focus-visible{outline:3px solid ${tokens.purple};outline-offset:-3px;border-radius:${tokens.radius}px}`

export function PillTabSwitcher({ tabs, activeTab, onTabChange }) {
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
      {tabs.map((tab) => {
        const active = activeTab === tab.id
        return (
          <button
            key={tab.id}
            className="otc-tab"
            role="tab"
            aria-selected={active}
            onClick={() => onTabChange(tab.id)}
            style={{
              padding: '12px 2px 9px',
              border: 'none',
              borderBottom: `3px solid ${active ? tokens.purple : 'transparent'}`,
              background: 'transparent',
              cursor: 'pointer',
              fontFamily: tokens.fontHeadline,
              fontSize: 18,
              fontWeight: 500,
              color: tokens.darkBlue,
              opacity: active ? 1 : 0.6,
              transition: 'opacity 0.2s, border-color 0.2s',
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
