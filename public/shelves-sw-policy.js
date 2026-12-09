// Caching policy for the shelves service worker (shelves-sw.js).
// Classic script: loaded with importScripts() in the worker and evaluated
// directly in the unit tests (src/shelves/swPolicy.test.js).
(function (self) {
  // Product photos and shelf tiles come from this repo's public/ folder via the
  // GitHub raw CDN on the hosted site, or from the page origin in local builds.
  var CDN_PREFIX = 'https://raw.githubusercontent.com/a1702610/OTCInteractiveAU/'
  var IMAGE_RE = /\.(png|jpe?g|webp)(\?.*)?$/i
  var TILE_RE = /\/shelf-screenshots\//

  // Keep at most this many images on the phone; oldest are evicted first.
  var CACHE_CAP = 300

  // 'network-first' for the page and its code (new deploys arrive on the next
  // online visit); 'tile-cache' for the ~20 shelf tiles (own uncapped cache,
  // refreshed in the background so re-captured tiles reach phones);
  // 'image-cache' for product photos (capped); 'passthrough' for everything
  // else (fonts, other sites).
  function strategyFor(url, scopeOrigin) {
    var sameOrigin = url.indexOf(scopeOrigin + '/') === 0
    var fromCdn = url.indexOf(CDN_PREFIX) === 0
    if ((sameOrigin || fromCdn) && IMAGE_RE.test(url)) {
      return TILE_RE.test(url) ? 'tile-cache' : 'image-cache'
    }
    if (sameOrigin) return 'network-first'
    return 'passthrough'
  }

  self.shelvesSwPolicy = { strategyFor: strategyFor, CACHE_CAP: CACHE_CAP }
})(self)
