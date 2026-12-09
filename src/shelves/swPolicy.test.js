import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// The policy is a classic service-worker script (public/shelves-sw-policy.js).
// Evaluate it with a fake `self` so the real shipped file is what's tested.
function loadPolicy() {
  const code = readFileSync(resolve(__dirname, '../../public/shelves-sw-policy.js'), 'utf8')
  const self = {}
  new Function('self', code)(self)
  return self.shelvesSwPolicy
}

describe('shelves service worker policy', () => {
  const { strategyFor, CACHE_CAP } = loadPolicy()
  const o = 'https://a1702610.github.io'

  it('serves the page, scripts and styles network-first so new deploys arrive', () => {
    expect(strategyFor(o + '/OTCInteractiveAU/shelves.html', o)).toBe('network-first')
    expect(strategyFor(o + '/OTCInteractiveAU/assets/shelves-abc.js', o)).toBe('network-first')
    expect(strategyFor(o + '/OTCInteractiveAU/assets/main-abc.css', o)).toBe('network-first')
  })

  it('caches product photos from the repo CDN and same origin in the capped image cache', () => {
    expect(strategyFor('https://raw.githubusercontent.com/a1702610/OTCInteractiveAU/master/public/medications/Eyes/x/front.jpg', o)).toBe('image-cache')
    expect(strategyFor(o + '/OTCInteractiveAU/medications/Eyes/x/front.jpg', o)).toBe('image-cache')
  })

  it('keeps shelf tiles in their own uncapped, revalidated cache so the home grid survives and updates', () => {
    expect(strategyFor('https://raw.githubusercontent.com/a1702610/OTCInteractiveAU/master/public/shelf-screenshots/Eyes.png', o)).toBe('tile-cache')
    expect(strategyFor('https://raw.githubusercontent.com/a1702610/OTCInteractiveAU/master/public/shelf-screenshots/Cold%20and%20Flu%201.png', o)).toBe('tile-cache')
    expect(strategyFor(o + '/OTCInteractiveAU/shelf-screenshots/Eyes.png', o)).toBe('tile-cache')
  })

  it('leaves fonts and other origins alone', () => {
    expect(strategyFor('https://fonts.gstatic.com/s/x.woff2', o)).toBe('passthrough')
    expect(strategyFor('https://example.com/other.png', o)).toBe('passthrough')
  })

  it('caps the image cache at 300 entries', () => {
    expect(CACHE_CAP).toBe(300)
  })
})
