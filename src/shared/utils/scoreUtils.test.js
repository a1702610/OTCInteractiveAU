import { describe, it, expect } from 'vitest'
import { calculateGrade } from './scoreUtils.js'
import { contrastRatio } from '../brand.js'

const BANNED = ['#E67E22', '#F39C12', '#E74C3C', '#27AE60', '#1ABC9C', '#2C3E50', '#4A90D9', '#9B59B6', '#8E44AD', '#2980B9', '#95A5A6', '#7da5ff', '#5dda8a', '#f87171', '#e8d8a8', '#c9ab5a', '#8b6914', '#C9A227', '#1a1560', '#0e0b3d'].map(h => h.toLowerCase())
const ALLOWED = ['#140F50', '#1448FF', '#836BFF', '#F8EFE0', '#B3261E'].map(h => h.toLowerCase())

describe('calculateGrade colours', () => {
  it.each([95, 80, 70, 55, 10])('pct %i uses on-brand, accessible colour', pct => {
    const g = calculateGrade(pct)
    const c = g.color.toLowerCase()
    expect(ALLOWED).toContain(c)
    expect(BANNED).not.toContain(c)
    if (!g.outline) {
      // Purple (Credit) is 3.81:1 with white text, so allow Dark Blue text as the AA-passing alternative.
      const best = Math.max(contrastRatio('#FFFFFF', g.color), contrastRatio('#140F50', g.color))
      expect(best).toBeGreaterThanOrEqual(4.5)
    }
  })
  it.each([95, 80, 55, 10])('pct %i passes AA with white text (non-outline)', pct => {
    const g = calculateGrade(pct)
    if (!g.outline) expect(contrastRatio('#FFFFFF', g.color)).toBeGreaterThanOrEqual(4.5)
  })
  it('Pass is outlined', () => {
    expect(calculateGrade(55).outline).toBe(true)
    expect(calculateGrade(95).outline).toBeUndefined()
  })
})
