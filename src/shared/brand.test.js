import { describe, it, expect } from 'vitest'
import { shelfAccent, contrastRatio, ddCategoryColor, ddHeaderText } from './brand.js'
import { tokens } from './theme.js'

describe('shelfAccent', () => {
  it('uses purple for S3 shelves', () => {
    expect(shelfAccent({ categoryId: 's3-shelves', color: '#2C3E50' })).toBe('#836BFF')
  })
  it('uses dark blue otherwise and ignores shelf.color', () => {
    expect(shelfAccent({ categoryId: 'gastrointestinal', color: '#E67E22' })).toBe('#140F50')
    expect(shelfAccent({})).toBe('#140F50')
  })
})

describe('contrastRatio', () => {
  it('computes brand pairs', () => {
    expect(contrastRatio('#FFFFFF', '#140F50')).toBeGreaterThan(15)
    expect(contrastRatio('#140F50', '#F8EFE0')).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#140F50', '#F4F3F7')).toBeGreaterThanOrEqual(4.5)
  })
})

describe('token contrast', () => {
  it('textMuted passes AA on white and page grey', () => {
    expect(contrastRatio(tokens.textMuted, tokens.white)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(tokens.textMuted, tokens.pageBg)).toBeGreaterThanOrEqual(4.5)
  })
})

describe('ddCategoryColor', () => {
  const dark = tokens.darkBlue
  it('maps the six V1 presets (any case) to Dark Blue', () => {
    for (const c of ['#E74C3C', '#9B59B6', '#2980B9', '#27AE60', '#E67E22', '#1ABC9C', '#e74c3c', '#2980b9']) {
      expect(ddCategoryColor({ color: c })).toBe(dark)
    }
  })
  it('maps other banned hexes and missing colours to Dark Blue', () => {
    expect(ddCategoryColor({ color: '#2C3E50' })).toBe(dark)
    expect(ddCategoryColor({ color: '#C9A227' })).toBe(dark)
    expect(ddCategoryColor({})).toBe(dark)
    expect(ddCategoryColor(null)).toBe(dark)
    expect(ddCategoryColor({ color: 'red' })).toBe(dark)
  })
  it('keeps brand and custom author colours', () => {
    expect(ddCategoryColor({ color: '#836BFF' })).toBe('#836BFF')
    expect(ddCategoryColor({ color: '#123456' })).toBe('#123456')
  })
  it('does not mutate the stored category', () => {
    const cat = { color: '#E74C3C' }
    ddCategoryColor(cat)
    expect(cat.color).toBe('#E74C3C')
  })
})

describe('ddHeaderText', () => {
  it('passes AA on Dark Blue without large text', () => {
    const r = ddHeaderText('#140F50')
    expect(r.color).toBe('#FFFFFF')
    expect(r.large).toBe(false)
  })
  it('flags large text when neither option reaches 4.5:1', () => {
    const r = ddHeaderText('#2980B9')
    expect(r.large).toBe(true)
    expect(contrastRatio(r.color, '#2980B9')).toBeGreaterThanOrEqual(3)
  })
})
