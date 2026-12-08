import React from 'react'
import { Download, CheckCircle2, AlertTriangle, AlertCircle, Check } from 'lucide-react'
import { collectAssets } from '../services/exportAssets.js'
import { useBuilder } from '../BuilderContext.jsx'
import { tokens } from '../../shared/theme.js'
import { Button } from '../ui.jsx'
import { card, stepBar, stepTitle } from '../uiStyles.js'
import { shelves as allShelves, products as allProducts } from '../../data/products.js'

function buildContentJson(state) {
  const { moduleName, description, selectedShelfIds, scenarios, quizQuestions } = state
  const selectedShelves = allShelves.filter((s) => selectedShelfIds.includes(s.id))
  const selectedProducts = allProducts.filter((p) => selectedShelfIds.includes(p.category))
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    module: { name: moduleName, description, selectedShelfIds },
    shelves: selectedShelves,
    products: selectedProducts,
    scenarios,
    quizQuestions,
  }
}

// UI names for the internal question type ids.
const TYPE_NAMES = {
  mcq: 'Multiple choice',
  truefalse: 'True / false',
  dragdrop: 'Drag & drop',
  fillinblanks: 'Fill in the blanks',
  scenario: 'Scenario',
}

const GENERAL_GROUP = 'Module'
const ALL_SHELVES_GROUP = 'All shelves (Drag & drop)'

function shelfName(shelfId) {
  const shelf = allShelves.find((s) => s.id === shelfId)
  if (!shelf) return null
  return `${shelf.label}${shelf.shelfNumber > 1 ? ` ${shelf.shelfNumber}` : ''}`
}

// Same rules and pass/fail outcomes as before. Each issue is { group, text }:
// the shelf it belongs to and a message that uses UI names, numbered per shelf and type.
function validateModule(state) {
  const errors = []
  const { scenarios, quizQuestions, orphanedProductIds, moduleName, selectedShelfIds } = state
  const add = (group, text) => errors.push({ group, text })

  if (!moduleName.trim()) add(GENERAL_GROUP, 'Module name is required')
  const isBrowseOnly = scenarios.length === 0 && quizQuestions.length === 0
  if (!isBrowseOnly && selectedShelfIds.length === 0) add(GENERAL_GROUP, 'At least one shelf must be selected')
  if (orphanedProductIds.size > 0) add(GENERAL_GROUP, `${orphanedProductIds.size} question(s) reference removed products`)

  const counters = {}
  const nextNumber = (shelfId, type) => {
    const key = `${shelfId}|${type}`
    counters[key] = (counters[key] || 0) + 1
    return counters[key]
  }

  scenarios.forEach((s) => {
    const group = shelfName(s.shelfId) || GENERAL_GROUP
    const label = `${TYPE_NAMES.scenario} ${nextNumber(s.shelfId, 'scenario')}${s.patient?.name ? ` (${s.patient.name})` : ''}`
    const hasBest = s.bestChoiceProductIds?.length > 0 || !!s.bestChoiceProductId
    if (!hasBest) add(group, `${label}: no best choice product selected`)
    if (!s.patient?.description?.trim()) add(group, `${label}: patient description is empty`)
    if (s.followUpQuestion) {
      const filledOpts = s.followUpQuestion.options?.filter((o) => o.trim()) || []
      if (filledOpts.length < 2) add(group, `${label}: follow-up MCQ needs at least 2 options`)
    }
  })

  quizQuestions.forEach((q) => {
    const group = q.type === 'dragdrop' ? (shelfName(q.shelfId) || ALL_SHELVES_GROUP) : (shelfName(q.shelfId) || GENERAL_GROUP)
    const label = `${TYPE_NAMES[q.type] || 'Question'} ${nextNumber(q.shelfId, q.type)}`
    if (q.type === 'mcq') {
      if (!q.question?.trim()) add(group, `${label}: question text is empty`)
      const filledOpts = q.options?.filter((o) => o.trim()) || []
      if (filledOpts.length < 2) add(group, `${label}: needs at least 2 filled options`)
    } else if (q.type === 'truefalse') {
      if (!q.statement?.trim()) add(group, `${label}: statement is empty`)
    } else if (q.type === 'dragdrop') {
      if (q.categories?.length < 2) add(group, `${label}: needs at least 2 categories`)
      const nonDistractors = q.productAssignments?.filter((a) => a.categoryId !== null) || []
      if (nonDistractors.length === 0) add(group, `${label}: no products assigned to categories`)
    }
  })

  return errors
}

function groupIssues(issues) {
  const groups = []
  issues.forEach((issue) => {
    let g = groups.find((x) => x.group === issue.group)
    if (!g) { g = { group: issue.group, items: [] }; groups.push(g) }
    g.items.push(issue.text)
  })
  return groups
}

const IMAGE_CDN_BASE = import.meta.env.VITE_IMAGE_BASE_URL || null

const EXPORT_STEPS = [
  { id: 'build',    label: 'Building app…'                                    },
  { id: 'bundle',   label: 'Bundling module…'                                 },
  { id: 'images',   label: IMAGE_CDN_BASE ? 'Linking images…' : 'Packaging images…' },
  { id: 'download', label: 'Preparing download…'                              },
]

export function Step4_Export() {
  const { state, dispatch } = useBuilder()
  const [exportStep, setExportStep] = React.useState(null)
  const [success, setSuccess] = React.useState(null)
  const [exportError, setExportError] = React.useState(null)

  const isFileProtocol = window.location.protocol === 'file:'
  const validationErrors = validateModule(state)
  const canExport = validationErrors.length === 0 && !isFileProtocol
  const isExporting = exportStep !== null

  async function handleExport() {
    if (!canExport || isExporting) return
    setExportError(null)

    try {
      const JSZip = (await import('jszip')).default
      const zip = new JSZip()

      setExportStep('build')
      if (import.meta.env.DEV) {
        const buildResp = await fetch('/api/build', { method: 'POST' })
        if (!buildResp.ok) {
          const data = await buildResp.json().catch(() => ({}))
          throw new Error(`Build failed: ${data.error || buildResp.status}`)
        }
      }

      setExportStep('bundle')
      const contentJson = buildContentJson(state)
      zip.file('content.json', JSON.stringify(contentJson, null, 2))

      let manifest
      try {
        const manifestResp = await fetch(import.meta.env.BASE_URL + 'vite-manifest.json')
        if (!manifestResp.ok) throw new Error(`HTTP ${manifestResp.status}`)
        manifest = await manifestResp.json()
      } catch {
        throw new Error('Could not load Vite manifest after build — please try again.')
      }

      const playerEntry = manifest['index.html']
      if (!playerEntry) throw new Error('Player entry not found in manifest')

      const assetPaths = collectAssets(manifest, 'index.html')

      const indexUrl = import.meta.env.DEV ? '/dist-index.html' : (import.meta.env.BASE_URL + 'index.html')
      const indexResp = await fetch(indexUrl)
      if (!indexResp.ok) throw new Error('Could not fetch built index.html')
      let indexHtml = await indexResp.text()
      // Rewrite absolute base-prefixed paths → relative so the zip works on any host.
      // e.g. src="/OTCInteractiveAU/assets/foo.js" → src="assets/foo.js"
      const base = import.meta.env.BASE_URL
      if (base && base !== '/') {
        indexHtml = indexHtml.split(`="${base}`).join(`="`)
      }
      zip.file('index.html', indexHtml)

      const assetsFolder = zip.folder('assets')
      await Promise.all(
        assetPaths.map(async (assetPath) => {
          const resp = await fetch(import.meta.env.BASE_URL + assetPath)
          if (!resp.ok) return
          assetsFolder.file(assetPath.replace('assets/', ''), await resp.blob())
        })
      )

      try {
        const favResp = await fetch(import.meta.env.BASE_URL + 'favicon.png')
        if (favResp.ok) zip.file('favicon.png', await favResp.blob())
      } catch {
        // favicon is optional; skip silently
      }

      setExportStep('images')
      let imagesIncluded = 0
      let imagesNotFound = 0

      if (IMAGE_CDN_BASE) {
        // CDN mode: store the image base URL in content.json — no bundling needed.
        // Keeps the zip tiny (~3 MB) regardless of how many shelves are selected.
        contentJson.imageBaseUrl = IMAGE_CDN_BASE
        imagesIncluded = contentJson.products.filter((p) => p.imageFolderPath).length
        zip.file('content.json', JSON.stringify(contentJson, null, 2))
      } else {
        // Local dev mode: bundle images into the zip directly.
        await Promise.all(
          contentJson.products.flatMap((product) => {
            if (!product.imageFolderPath) return []
            const sidesToFetch = product.sides?.length > 0 ? product.sides : ['front', 'back', 'side']
            return sidesToFetch.map(async (side) => {
              const encoded = product.imageFolderPath.split('/').map(encodeURIComponent).join('/')
              try {
                const resp = await fetch(`./${encoded}/${side}.jpg`)
                if (resp.ok) {
                  zip.file(`${product.imageFolderPath}/${side}.jpg`, await resp.blob())
                  imagesIncluded++
                } else {
                  imagesNotFound++
                }
              } catch {
                imagesNotFound++
              }
            })
          })
        )
      }

      setExportStep('download')
      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${state.moduleName.replace(/[^a-z0-9]/gi, '_')}.zip`
      a.click()
      URL.revokeObjectURL(url)

      setSuccess({ imagesIncluded, imagesNotFound })
    } catch (err) {
      setExportError(err.message)
    } finally {
      setExportStep(null)
    }
  }

  if (success) {
    return (
      <div style={{ minHeight: '60vh', padding: 32 }}>
        <div style={{ ...card, maxWidth: 600, margin: '0 auto', padding: 32 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <CheckCircle2 size={44} color={tokens.correct} aria-hidden="true" />
            <h2 style={{ color: tokens.text, margin: '8px 0', fontSize: 30 }}>Module exported</h2>
            <p style={{ color: tokens.textMuted, fontSize: 14 }}>
              {IMAGE_CDN_BASE
                ? `${success.imagesIncluded} product image${success.imagesIncluded !== 1 ? 's' : ''} linked via CDN`
                : `${success.imagesIncluded} product image${success.imagesIncluded !== 1 ? 's' : ''} included${success.imagesNotFound > 0 ? `, ${success.imagesNotFound} not found` : ''}`
              }
            </p>
          </div>

          <div style={{ background: tokens.limestone, borderRadius: tokens.radius, padding: 20, marginBottom: 24 }}>
            <h3 style={{ margin: '0 0 12px', color: tokens.darkBlue, fontSize: 20 }}>Deployment steps</h3>
            {[
              'Unzip the downloaded .zip file',
              'Drag the unzipped folder to Netlify (netlify.com/drop)',
              'Copy the Netlify URL',
              'Embed in Canvas LMS as an iframe using the URL',
            ].map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10, alignItems: 'flex-start' }}>
                <span style={{ background: tokens.darkBlue, color: tokens.white, borderRadius: 12, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                <span style={{ fontSize: 14, color: tokens.darkBlue, lineHeight: 1.5 }}>{step}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Button variant="secondary" onClick={() => setSuccess(null)} style={{ flex: 1 }}>
              Export again
            </Button>
            <Button onClick={() => dispatch({ type: 'SET_STEP', step: 2 })} style={{ flex: 1 }}>
              ← Back to authoring
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '60vh' }}>
      <div style={stepBar}>
        <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'SET_STEP', step: 3 })}>← Preview</Button>
        <h2 style={stepTitle}>Export module</h2>
      </div>

      <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 24px' }}>
        {isFileProtocol && (
          <div style={{ ...card, borderColor: tokens.incorrect, padding: 16, marginBottom: 24 }}>
            <p style={{ margin: 0, color: tokens.incorrect, fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} aria-hidden="true" /> Cannot export from a file opened directly
            </p>
            <p style={{ margin: '6px 0 0', color: tokens.incorrect, fontSize: 14 }}>
              Open the Builder via <code style={{ background: tokens.limestone, color: tokens.darkBlue, padding: '1px 5px', borderRadius: tokens.radius }}>start.bat</code> instead of opening the file directly.
            </p>
          </div>
        )}

        {/* Validation checklist */}
        <div style={{ ...card, padding: 20, marginBottom: 24 }}>
          <h3 style={{ margin: '0 0 16px', color: tokens.text, fontSize: 22, display: 'flex', alignItems: 'center', gap: 8 }}>
            {validationErrors.length === 0
              ? <><CheckCircle2 size={20} color={tokens.correct} aria-hidden="true" /> Ready to export</>
              : <><AlertTriangle size={20} color={tokens.incorrect} aria-hidden="true" /> {validationErrors.length} issue{validationErrors.length > 1 ? 's' : ''} to fix</>}
          </h3>
          {validationErrors.length > 0 && groupIssues(validationErrors).map((g, gi) => (
            <section key={g.group} aria-labelledby={`issues-${gi}`} style={{ marginBottom: 14 }}>
              <h4 id={`issues-${gi}`} style={{ margin: '0 0 6px', fontFamily: tokens.fontHeadline, fontSize: 18, color: tokens.darkBlue }}>{g.group}</h4>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                {g.items.map((text, i) => (
                  <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', color: tokens.darkBlue, fontSize: 14, marginBottom: 6 }}>
                    <AlertCircle size={16} color={tokens.incorrect} aria-hidden="true" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {validationErrors.length === 0 && (
            <p style={{ margin: 0, color: tokens.correct, fontSize: 14 }}>All checks passed. Ready to export.</p>
          )}
        </div>

        {/* Progress steps */}
        {isExporting && (
          <div style={{ ...card, padding: 20, marginBottom: 24 }}>
            {EXPORT_STEPS.map((step, i) => {
              const stepIds = EXPORT_STEPS.map((s) => s.id)
              const currentIdx = stepIds.indexOf(exportStep)
              const thisIdx = i
              const done = thisIdx < currentIdx
              const active = thisIdx === currentIdx
              return (
                <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: i < EXPORT_STEPS.length - 1 ? 12 : 0 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                    background: done ? tokens.correct : active ? tokens.darkBlue : tokens.white,
                    border: `1px solid ${done ? tokens.correct : active ? tokens.darkBlue : tokens.textMuted}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, color: done || active ? tokens.white : tokens.textMuted,
                  }}>
                    {done ? <Check size={15} aria-hidden="true" /> : i + 1}
                  </div>
                  <span style={{ fontSize: 14, color: active ? tokens.darkBlue : done ? tokens.correct : tokens.textMuted, fontWeight: active ? 700 : 400 }}>
                    {step.label}
                    {active && <span style={{ marginLeft: 8, display: 'inline-block', animation: 'pulse 1s infinite' }}>…</span>}
                  </span>
                </div>
              )
            })}
            {exportStep === 'build' && (
              <p style={{ margin: '14px 0 0', fontSize: 13, color: tokens.textMuted }}>
                First export takes ~15 seconds to build. Subsequent exports are faster.
              </p>
            )}
          </div>
        )}

        {/* Export button */}
        <Button
          onClick={handleExport}
          disabled={!canExport || isExporting}
          style={{ width: '100%', padding: '14px 24px' }}
        >
          <Download size={18} aria-hidden="true" />
          {isExporting ? 'Exporting…' : 'Download module (.zip)'}
        </Button>

        {exportError && (
          <div role="alert" style={{ ...card, borderColor: tokens.incorrect, padding: 16, marginTop: 12 }}>
            <p style={{ margin: 0, color: tokens.incorrect, fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={18} aria-hidden="true" /> Export failed
            </p>
            <p style={{ margin: '6px 0 0', color: tokens.incorrect, fontSize: 14 }}>{exportError}</p>
          </div>
        )}
      </div>
    </div>
  )
}
