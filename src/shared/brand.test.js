import { describe, it, expect } from 'vitest'
import { shelfAccent, contrastRatio } from './brand.js'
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
