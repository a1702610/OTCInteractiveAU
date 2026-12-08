import React from 'react'
import logoDark from '../assets/brand/logo-dark.png'
import { tokens } from '../theme.js'

// Mounted header elements, oldest first. Builder + embedded player (Step 3) can overlap
// briefly, and the surviving header must keep --app-header-h published.
const mountedHeaders = []

function publishHeight(root) {
  const el = mountedHeaders[mountedHeaders.length - 1]
  if (el) root.style.setProperty('--app-header-h', `${el.getBoundingClientRect().height}px`)
  else root.style.removeProperty('--app-header-h')
}

export function AppHeader({ appName, subtitle, right }) {
  const ref = React.useRef(null)

  // Publish the rendered height so sticky bars below can sit under the header.
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const root = document.documentElement
    mountedHeaders.push(el)
    const update = () => publishHeight(root)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      ro.disconnect()
      const i = mountedHeaders.indexOf(el)
      if (i !== -1) mountedHeaders.splice(i, 1)
      publishHeight(root)
    }
  }, [])

  return (
    <header
      ref={ref}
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
