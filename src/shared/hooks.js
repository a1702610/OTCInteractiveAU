import React from 'react'

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

// Open dialogs, innermost last. Only the top dialog handles Escape and Tab,
// so a ProductModal opened over a shelf modal closes on its own.
const dialogStack = []

function focusablesIn(el) {
  return [...el.querySelectorAll(FOCUSABLE)].filter((n) => n.getClientRects().length > 0)
}

/**
 * Modal dialog behaviour: moves focus inside on open, traps Tab, closes on
 * Escape, and returns focus to the element that opened it.
 * Returns a ref for the dialog element (the one with role="dialog").
 */
export function useDialog(open, onClose) {
  const ref = React.useRef(null)
  const onCloseRef = React.useRef(onClose)
  React.useEffect(() => { onCloseRef.current = onClose })

  React.useEffect(() => {
    if (!open) return undefined
    const token = {}
    dialogStack.push(token)
    const trigger = document.activeElement

    const focusFirst = () => {
      const el = ref.current
      if (!el || el.contains(document.activeElement)) return
      const first = focusablesIn(el)[0]
      ;(first || el).focus()
    }
    // Wait a frame so the dialog content has rendered.
    const raf = requestAnimationFrame(focusFirst)

    function onKey(e) {
      if (dialogStack[dialogStack.length - 1] !== token) return
      const el = ref.current
      if (!el) return
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current?.()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusablesIn(el)
      if (items.length === 0) { e.preventDefault(); el.focus(); return }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!el.contains(active)) { e.preventDefault(); first.focus(); return }
      if (e.shiftKey && active === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKey)
      const i = dialogStack.indexOf(token)
      if (i !== -1) dialogStack.splice(i, 1)
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') trigger.focus()
    }
  }, [open])

  return ref
}

/** Live media-query match, e.g. useMediaQuery('(max-width: 599px)'). */
export function useMediaQuery(query) {
  const get = () => typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false
  const [matches, setMatches] = React.useState(get)
  React.useEffect(() => {
    if (!window.matchMedia) return undefined
    const mql = window.matchMedia(query)
    const update = () => setMatches(mql.matches)
    update()
    mql.addEventListener('change', update)
    return () => mql.removeEventListener('change', update)
  }, [query])
  return matches
}
