import React from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import { BuilderApp } from './BuilderApp.jsx'

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <BuilderApp />
  </MotionConfig>
)
