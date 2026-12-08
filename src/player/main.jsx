import React from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { PlayerApp } from './PlayerApp.jsx'
import { demoModule } from '../data/demoModule.js'
import { setImageBase } from '../shared/utils/imageUtils.jsx'

async function startup() {
  let moduleData = null
  let isDemoMode = false

  try {
    const resp = await fetch('./content.json')
    if (resp.ok) {
      const json = await resp.json()
      if (json.module && json.shelves && json.products) {
        if (json.imageBaseUrl) setImageBase(json.imageBaseUrl)
        moduleData = json
      }
    }
  } catch {
    // No content.json — fall through to demo
  }

  if (!moduleData) {
    moduleData = demoModule
    isDemoMode = true
  }

  createRoot(document.getElementById('root')).render(
    <MotionConfig reducedMotion="user">
      <PlayerApp moduleData={moduleData} isDemoMode={isDemoMode} />
    </MotionConfig>
  )
}

startup()
