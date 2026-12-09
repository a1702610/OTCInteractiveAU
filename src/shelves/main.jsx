import React from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { AppHeader } from '../shared/components/AppHeader.jsx'
import { AppFooter } from '../shared/components/AppFooter.jsx'
import { ShelfBrowse } from '../player/tabs/ShelfBrowse.jsx'
import '../shared/ui.css'

// Standalone, installable shelf browse for students' phones (shelves.html).
// Reuses the player's ShelfBrowse unchanged.
function ShelvesApp() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppHeader appName="OTC Shelves" subtitle="Shelf browse" />
      <main style={{ flex: 1, width: '100%', maxWidth: 1700, margin: '0 auto', padding: '16px 16px 0' }}>
        <h1 className="otc-sr-only">OTC Shelf Browse</h1>
        <ShelfBrowse />
      </main>
      <AppFooter />
    </div>
  )
}

// Installable: register the shelves-only service worker in production builds.
// Scope './shelves' means it controls shelves.html and nothing else.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./shelves-sw.js', { scope: './shelves' }).catch(() => {
      // Not fatal: the page still works online without the worker.
    })
    // Hand the worker everything this visit loads outside its control (page,
    // code, tiles still arriving when it activates) so the first launch is
    // available offline too. Already-stored URLs are skipped by the worker.
    navigator.serviceWorker.ready.then((reg) => {
      const send = (urls) => reg.active?.postMessage({ type: 'warm', urls })
      send([location.href, ...performance.getEntriesByType('resource').map((e) => e.name)])
      if ('PerformanceObserver' in window) {
        new PerformanceObserver((list) => send(list.getEntries().map((e) => e.name)))
          .observe({ type: 'resource' })
      }
    })
  })
}

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <ShelvesApp />
  </MotionConfig>
)
