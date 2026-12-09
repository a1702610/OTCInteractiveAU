// Service worker for the installable shelf browse (shelves.html only).
// Registered with scope './shelves', so it never controls the player,
// builder or exported modules.
importScripts('./shelves-sw-policy.js')

var SHELL_CACHE = 'shelves-shell-v1'
var TILE_CACHE = 'shelves-tiles-v1'
var IMAGE_CACHE = 'shelves-images-v1'
var policy = self.shelvesSwPolicy

self.addEventListener('install', function () {
  self.skipWaiting()
})

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        var ours = key.indexOf('shelves-') === 0
        var current = key === SHELL_CACHE || key === TILE_CACHE || key === IMAGE_CACHE
        return ours && !current ? caches.delete(key) : null
      }))
    }).then(function () { return self.clients.claim() })
  )
})

self.addEventListener('fetch', function (event) {
  var request = event.request
  if (request.method !== 'GET') return
  var strategy = policy.strategyFor(request.url, self.location.origin)
  if (strategy === 'network-first') event.respondWith(networkFirst(request))
  else if (strategy === 'tile-cache') event.respondWith(tileStaleWhileRevalidate(request, event))
  else if (strategy === 'image-cache') event.respondWith(imageCacheFirst(request))
})

// The first visit loads the page, code and tiles before this worker controls
// the page, so none of it passed through fetch(). The page sends the URLs it
// already loaded; store each one in the cache its strategy uses, so the very
// first launch (and a fresh iPhone home-screen app) works offline next time.
self.addEventListener('message', function (event) {
  var data = event.data || {}
  if (data.type !== 'warm' || !Array.isArray(data.urls)) return
  event.waitUntil(Promise.all(data.urls.map(warm)))
})

function warm(url) {
  var strategy = policy.strategyFor(url, self.location.origin)
  var cacheName = strategy === 'network-first' ? SHELL_CACHE
    : strategy === 'tile-cache' ? TILE_CACHE
    : strategy === 'image-cache' ? IMAGE_CACHE
    : null
  if (!cacheName) return null
  return caches.open(cacheName).then(function (cache) {
    return cache.match(url, { ignoreVary: true }).then(function (hit) {
      if (hit) return null
      return fetch(new Request(url, { mode: 'cors' })).then(function (response) {
        if (!response.ok || response.type === 'opaque') return null
        return cache.put(url, response).then(function () {
          return cacheName === IMAGE_CACHE ? trim(cache) : null
        })
      })
    })
  }).catch(function () { return null })
}

// Shelf tiles (~20 small files): serve the stored copy straight away and
// refresh it in the background, so re-captured tiles reach installed phones.
// Kept apart from product photos so the photo cap never evicts the home grid.
function tileStaleWhileRevalidate(request, event) {
  return caches.open(TILE_CACHE).then(function (cache) {
    return cache.match(request.url, { ignoreVary: true }).then(function (hit) {
      var refresh = fetch(new Request(request.url, { mode: 'cors' })).then(function (response) {
        if (response.ok && response.type !== 'opaque') {
          return cache.put(request.url, response.clone()).then(function () { return response })
        }
        return response
      })
      if (hit) {
        event.waitUntil(refresh.catch(function () { return null }))
        return hit
      }
      return refresh.catch(function () { return fetch(request) })
    })
  })
}

// Page and code: try the network so new deploys arrive; fall back to the cache.
function networkFirst(request) {
  return caches.open(SHELL_CACHE).then(function (cache) {
    return fetch(request).then(function (response) {
      if (response.ok) cache.put(request, response.clone())
      return response
    }).catch(function () {
      return cache.match(request, { ignoreVary: true }).then(function (hit) {
        return hit || Response.error()
      })
    })
  })
}

// Images: serve from the phone when we have them. Otherwise fetch in CORS mode
// so the response is readable (an opaque response would cost ~7 MB of quota
// each in Chrome), cache only good responses, and keep the cache capped.
function imageCacheFirst(request) {
  return caches.open(IMAGE_CACHE).then(function (cache) {
    return cache.match(request.url, { ignoreVary: true }).then(function (hit) {
      if (hit) return hit
      return fetch(new Request(request.url, { mode: 'cors' })).then(function (response) {
        if (response.ok && response.type !== 'opaque') {
          return cache.put(request.url, response.clone())
            .then(function () { return trim(cache) })
            .then(function () { return response })
        }
        return response
      }).catch(function () {
        return fetch(request)
      })
    })
  })
}

function trim(cache) {
  return cache.keys().then(function (keys) {
    var excess = keys.length - policy.CACHE_CAP
    if (excess <= 0) return null
    return Promise.all(keys.slice(0, excess).map(function (key) { return cache.delete(key) }))
  })
}
