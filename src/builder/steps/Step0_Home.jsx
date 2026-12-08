import React from 'react'
import { motion } from 'framer-motion'
import { Upload, Plus, BookOpen } from 'lucide-react'
import { useBuilder } from '../BuilderContext.jsx'
import { tokens } from '../../shared/theme.js'
import { card, hint } from '../uiStyles.js'

// role="button" divs must respond to Enter and Space, like a native button.
function activateOnKey(e, action) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    action()
  }
}

export function Step0_Home() {
  const { state, dispatch, clearDraft, importFromFile } = useBuilder()
  const { draftExists, moduleName } = state
  const [importing, setImporting] = React.useState(false)
  const [error, setError] = React.useState(null)
  const fileInputRef = React.useRef(null)

  async function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    setError(null)
    try {
      await importFromFile(file)
    } catch (err) {
      setError(`Import failed: ${err.message}`)
    } finally {
      setImporting(false)
    }
  }

  function handleStartNew() {
    if (draftExists) {
      if (!window.confirm('Start a new module? Your current draft will be cleared.')) return
    }
    clearDraft()
    dispatch({ type: 'SET_STEP', step: 1 })
  }

  function handleResumeDraft() {
    dispatch({ type: 'SET_STEP', step: 1 })
  }

  const cardStyle = {
    ...card,
    padding: 24,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'flex-start',
    gap: 16,
    transition: 'border-color 0.2s',
  }

  const cardTitle = { margin: 0, fontFamily: tokens.fontHeadline, fontWeight: 700, color: tokens.text, fontSize: 22 }

  return (
    <div
      style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
      }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ textAlign: 'center', marginBottom: 40 }}
      >
        <h1 style={{ margin: 0, color: tokens.text, fontSize: 40, fontWeight: 700 }}>
          OTC module builder
        </h1>
        <p style={{ margin: '8px 0 0', color: tokens.textMuted, fontSize: 16 }}>
          Create interactive pharmacy training modules
        </p>
      </motion.div>

      {/* Cards */}
      <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Resume draft */}
        {draftExists && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={handleResumeDraft}
              onKeyDown={(e) => activateOnKey(e, () => handleResumeDraft())}
              style={{ ...cardStyle, borderColor: tokens.brightBlue, background: tokens.limestone }}
            >
              <BookOpen size={28} color={tokens.brightBlue} style={{ flexShrink: 0 }} />
              <div>
                <p style={cardTitle}>
                  Resume draft
                </p>
                {moduleName && (
                  <p style={{ ...hint, margin: '4px 0 0', fontSize: 14 }}>
                    {moduleName}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Import */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: draftExists ? 0.2 : 0.1 }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".otcgame,.zip"
            onChange={handleImport}
            style={{ display: 'none' }}
          />
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => activateOnKey(e, () => fileInputRef.current?.click())}
            style={cardStyle}
          >
            <Upload size={28} color={tokens.purple} style={{ flexShrink: 0 }} />
            <div>
              <p style={cardTitle}>
                {importing ? 'Importing…' : 'Import existing module'}
              </p>
              <p style={{ ...hint, margin: '4px 0 0', fontSize: 14 }}>
                Open a .OTCgame or .zip file to continue editing
              </p>
            </div>
          </div>
        </motion.div>

        {/* Start New */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: draftExists ? 0.3 : 0.2 }}
        >
          <div
            role="button"
            tabIndex={0}
            onClick={handleStartNew}
            onKeyDown={(e) => activateOnKey(e, () => handleStartNew())}
            style={cardStyle}
          >
            <Plus size={28} color={tokens.darkBlue} style={{ flexShrink: 0 }} />
            <div>
              <p style={cardTitle}>
                Start new module
              </p>
              <p style={{ ...hint, margin: '4px 0 0', fontSize: 14 }}>
                {draftExists ? 'Clears current draft and starts fresh' : 'Build a new training module'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ marginTop: 16, color: tokens.incorrect, fontSize: 14, textAlign: 'center' }}
        >
          {error}
        </motion.p>
      )}
    </div>
  )
}
