import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BuilderProvider, useBuilder } from './BuilderContext.jsx'
import { AppHeader } from '../shared/components/AppHeader.jsx'
import { AppFooter } from '../shared/components/AppFooter.jsx'
import { Step0_Home } from './steps/Step0_Home.jsx'
import { Step1_Setup } from './steps/Step1_Setup.jsx'
import { Step2_Authoring } from './steps/Step2_Authoring.jsx'
import { Step3_Preview } from './steps/Step3_Preview.jsx'
import { Step4_Export } from './steps/Step4_Export.jsx'
import { useMediaQuery } from './useMediaQuery.js'

const STEPS = [Step0_Home, Step1_Setup, Step2_Authoring, Step3_Preview, Step4_Export]

function BuilderInner() {
  const { state } = useBuilder()
  const StepComponent = STEPS[state.step] || Step0_Home

  // Step 3 embeds the player, which renders its own header and footer.
  const showChrome = state.step !== 3

  // Step 2 fills the viewport on wide screens (editor panes scroll inside it);
  // on phones the page scrolls as one document.
  const wide = useMediaQuery('(min-width: 768px)')
  const fixedHeight = state.step === 2 && wide

  return (
    <div style={fixedHeight
      ? { height: '100vh', display: 'flex', flexDirection: 'column' }
      : { minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {showChrome && <AppHeader appName="OTC Builder" subtitle={state.moduleName} />}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
    <AnimatePresence mode="wait">
      <motion.div
        key={state.step}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
      >
        <StepComponent />
      </motion.div>
    </AnimatePresence>
      </div>
      {showChrome && <AppFooter />}
    </div>
  )
}

export function BuilderApp() {
  return (
    <BuilderProvider>
      <BuilderInner />
    </BuilderProvider>
  )
}
