// Dev-only: renders one library shelf in the A1 ShelfDisplay look so
// scripts/capture-shelf-tiles.mjs can screenshot it. Open with ?shelf=<shelfId>.
import React from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { shelves, products } from '../../src/data/products.js'
import { ShelfDisplay } from '../../src/shared/components/ShelfDisplay.jsx'
import { setImageBase } from '../../src/shared/utils/imageUtils.jsx'

// The default './medications' base is relative to this page's folder; use the site root.
setImageBase(window.location.origin)

const WIDTH = 660

// Entry module for a one-off capture page; fast refresh does not matter here.
// eslint-disable-next-line react-refresh/only-export-components
function Capture() {
  const shelfId = new URLSearchParams(window.location.search).get('shelf')
  const shelf = shelves.find((s) => s.id === shelfId)
  const shelfProducts = products.filter((p) => p.category === shelfId)

  React.useEffect(() => {
    // Signal readiness once every packshot is loaded AND decoded (decoding="async"
    // otherwise lets large JPGs paint late), or has failed to the fallback box.
    const imgs = [...document.querySelectorAll('#capture img')]
    Promise.all(imgs.map((img) => img.decode().catch(() => {})))
      .then(() => document.fonts.ready)
      .then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
      .then(() => { document.body.dataset.ready = 'true' })
  }, [])

  if (!shelf) return <p id="capture">Unknown shelf: {String(shelfId)}</p>
  return (
    <div id="capture" style={{ width: WIDTH, padding: 0, background: '#FFFFFF' }}>
      <ShelfDisplay shelf={shelf} products={shelfProducts} mode="browse" />
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="always">
    <Capture />
  </MotionConfig>
)
