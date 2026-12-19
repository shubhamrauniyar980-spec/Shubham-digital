/**
 * ============================================================================
 * SHUBHAM DIGITAL STUDIO — SERVICE WORKER (sw.js)
 * ============================================================================
 * PWA SETUP & TESTING README:
 * 1. HTTPS Required: Service workers and installation require HTTPS in
 *    production (localhost works automatically for local testing).
 * 2. Root Placement: Both `sw.js` and `manifest.webmanifest` MUST be served
 *    from the site root (`/sw.js` and `/manifest.webmanifest`).
 * 3. Testing in Chrome DevTools:
 *    - Open DevTools -> Application -> Manifest (verify name, icons, start_url)
 *    - Open DevTools -> Application -> Service Workers (verify sw.js active)
 *    - Run Lighthouse -> Progressive Web App / "Installable" audit
 * ============================================================================
 */

const CACHE_VERSION = 'sds-pwa-v3';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/icon.svg',
];

const BYPASS_HOST_PATTERNS = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'firebaseinstallations.googleapis.com',
  'firebase.googleapis.com',
  'accounts.google.com',
  'www.googleapis.com',
  'apis.google.com',
];

function shouldNeverCache(request) {
  if (request.method !== 'GET') return true;

  const url = new URL(request.url);

  // Never cache Firebase, Firestore, Auth, or external API calls
  if (BYPASS_HOST_PATTERNS.some((host) => url.hostname.includes(host))) {
    return true;
  }

  // Never cache API endpoints or Firebase Auth handler routes
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/__/')
  ) {
    return true;
  }

  // Never cache /admin route or admin data so orders are always live
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) {
    return true;
  }

  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((assetUrl) =>
            cache.add(new Request(assetUrl, { cache: 'reload' }))
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE && key !== PAGE_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (shouldNeverCache(request)) {
    // For /admin navigation offline, show offline.html instead of cached admin data
    if (request.mode === 'navigate') {
      const url = new URL(request.url);
      if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) {
        event.respondWith(
          fetch(request).catch(() => caches.match('/offline.html'))
        );
      }
    }
    return;
  }

  const url = new URL(request.url);
  const acceptHeader = request.headers.get('accept') || '';
  const isPageRequest =
    request.mode === 'navigate' || acceptHeader.includes('text/html');

  // Strategy 1: Network-first for HTML pages with offline.html fallback
  if (isPageRequest) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request);
          if (cachedPage) return cachedPage;
          const offlineFallback = await caches.match('/offline.html');
          return offlineFallback || new Response('Offline', { status: 503 });
        })
    );
    return;
  }

  // Only cache same-origin static assets or Google Fonts CSS/font files
  const isStaticAsset =
    url.origin === self.location.origin ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com';

  if (!isStaticAsset) {
    return;
  }

  // Strategy 2: Stale-while-revalidate for static assets (CSS/JS/fonts/icons/images)
  event.respondWith(
    caches.open(STATIC_CACHE).then(async (cache) => {
      const cachedResponse = await cache.match(request);
      const networkPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || networkPromise;
    })
  );
});
