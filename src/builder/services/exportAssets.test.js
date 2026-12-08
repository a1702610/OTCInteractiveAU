import { describe, it, expect } from 'vitest'
import { collectAssets } from './exportAssets.js'

describe('collectAssets', () => {
  it('collects file, css, assets and recurses through imports', () => {
    const m = {
      'index.html': { file: 'assets/main.js', css: ['assets/main.css'], assets: ['assets/logo-dark-abc.png'], imports: ['_shared'] },
      '_shared': { file: 'assets/shared.js', assets: ['assets/x.png'] },
    }
    expect(collectAssets(m, 'index.html')).toEqual([
      'assets/main.js', 'assets/main.css', 'assets/logo-dark-abc.png', 'assets/shared.js', 'assets/x.png',
    ])
  })
})
