import React from 'react'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { PlayerProvider, usePlayer } from './PlayerContext.jsx'
import { PillTabSwitcher } from '../shared/components/PillTabSwitcher.jsx'
import { AppHeader } from '../shared/components/AppHeader.jsx'
import { AppFooter } from '../shared/components/AppFooter.jsx'
import { tokens } from '../shared/theme.js'
import { ScoreFloat } from '../shared/components/ScoreFloat.jsx'
import { ShelfBrowse } from './tabs/ShelfBrowse.jsx'
import { Scenarios } from './tabs/Scenarios.jsx'
import { Quiz } from './tabs/Quiz.jsx'
import { DragDropTab } from './tabs/DragDropTab.jsx'

const ALL_TABS = [
  { id: 'shelf',     label: '🏪 Shelf Browse' },
  { id: 'scenarios', label: '🧑‍⚕️ Scenarios' },
  { id: 'quiz',      label: '📝 Quiz' },
  { id: 'dragdrop',  label: '🎯 Drag & Drop' },
]

function PlayerInner({ isPreviewMode }) {
  const { score, lastDelta, scoreFloatId, moduleData, isDemoMode } = usePlayer()
  const [activeTab, setActiveTab] = React.useState(null)
  const [quizKey, setQuizKey] = React.useState(0)
  const [scenariosKey, setScenariosKey] = React.useState(0)

  const visibleTabs = React.useMemo(() => {
    if (!moduleData) return []
    const qq = moduleData.quizQuestions || []
    return ALL_TABS.filter((t) => {
      if (t.id === 'shelf')     return true
      if (t.id === 'scenarios') return (moduleData.scenarios?.length ?? 0) > 0
      if (t.id === 'quiz')      return qq.filter((q) => q.type !== 'dragdrop').length > 0
      if (t.id === 'dragdrop')  return qq.filter((q) => q.type === 'dragdrop').length > 0
      return true
    })
  }, [moduleData])

  React.useEffect(() => {
    if (visibleTabs.length > 0 && (!activeTab || !visibleTabs.find((t) => t.id === activeTab))) {
      setActiveTab(visibleTabs[0].id)
    }
  }, [visibleTabs, activeTab])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'transparent' }}>
      <AppHeader
        appName="OTC Training"
        subtitle={moduleData?.module?.name}
        right={
          <>
            {isDemoMode && (
              <span style={{ fontSize: 12, color: tokens.textMuted, fontFamily: tokens.fontBody }}>Demo Mode</span>
            )}
            {isPreviewMode && (
              <span style={{ fontSize: 12, color: tokens.darkBlue, fontWeight: 700, fontFamily: tokens.fontBody }}>Preview</span>
            )}
            <div style={{ position: 'relative' }}>
              <ScoreFloat delta={lastDelta} id={scoreFloatId} />
              <motion.div
                style={{
                  background: tokens.darkBlue,
                  borderRadius: tokens.radius, padding: '6px 14px',
                  display: 'flex', alignItems: 'center', gap: 6,
                  color: tokens.white, fontWeight: 700, fontSize: 15,
                  fontFamily: tokens.fontBody,
                }}
                animate={{ scale: lastDelta ? [1, 1.15, 1] : 1 }}
                transition={{ duration: 0.3 }}
              >
                <Star size={14} fill={tokens.purple} color={tokens.purple} />
                {score} pts
              </motion.div>
            </div>
          </>
        }
      />

      <div aria-live="polite" aria-atomic="true" style={{ position: 'absolute', left: -9999 }}>
        {lastDelta ? `+${lastDelta} point${lastDelta !== 1 ? 's' : ''}` : ''}
      </div>

      {/* Tab switcher — hidden when only one tab (e.g. browse-only export) */}
      {visibleTabs.length > 1 && (
        <div style={{ padding: '16px 20px 8px' }}>
          <PillTabSwitcher tabs={visibleTabs} activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      )}

      {/* Tab content — all mounted simultaneously; only active shown to preserve state */}
      <div style={{ flex: 1, padding: '8px 20px 20px', overflowY: 'auto' }}>
        <div style={{ display: activeTab === 'shelf' ? 'block' : 'none' }}>
          <ShelfBrowse />
        </div>
        <div key={scenariosKey} style={{ display: activeTab === 'scenarios' ? 'block' : 'none' }}>
          <Scenarios onNavigateToQuiz={() => setActiveTab('quiz')} />
        </div>
        <div key={quizKey} style={{ display: activeTab === 'quiz' ? 'block' : 'none' }}>
          <Quiz
            onMoveToDragDrop={visibleTabs.find((t) => t.id === 'dragdrop') ? () => setActiveTab('dragdrop') : null}
          />
        </div>
        <div style={{ display: activeTab === 'dragdrop' ? 'block' : 'none' }}>
          <DragDropTab
            onRestartFromStart={() => {
              setScenariosKey((k) => k + 1)
              setQuizKey((k) => k + 1)
              setActiveTab(visibleTabs[0]?.id ?? 'scenarios')
            }}
          />
        </div>
      </div>

      <AppFooter />
    </div>
  )
}

export function PlayerApp({ moduleData, isDemoMode, isPreviewMode }) {
  return (
    <PlayerProvider moduleData={moduleData} isDemoMode={isDemoMode}>
      <PlayerInner isPreviewMode={isPreviewMode} />
    </PlayerProvider>
  )
}
