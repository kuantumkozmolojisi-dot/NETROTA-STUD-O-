const CACHE_PREFIX = 'netrota-app-';
const CACHE_NAME = 'netrota-app-v1';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './pwa-icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL).catch(() => undefined);

    // Pre-cache the built entry bundle and stylesheet where possible.
    try {
      const scopeUrl = new URL(self.registration.scope);
      const response = await fetch(new URL('./index.html', scopeUrl));
      if (response.ok) {
        const html = await response.clone().text();
        const references = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
          .map((match) => match[1])
          .filter((value) => value && !value.startsWith('http') && !value.startsWith('data:'));
        const urls = [...new Set(references.map((value) => new URL(value, scopeUrl).href))]
          .filter((value) => new URL(value).origin === scopeUrl.origin);
        await cache.addAll(urls).catch(() => undefined);
        await cache.put(new URL('./index.html', scopeUrl), response.clone());
      }
    } catch {
      // The runtime cache will populate assets on the first successful visit.
    }

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const scopeUrl = new URL(self.registration.scope);
  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== scopeUrl.origin || !requestUrl.pathname.startsWith(scopeUrl.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(new URL('./index.html', scopeUrl), response.clone());
        return response;
      } catch {
        return (await cache.match(new URL('./index.html', scopeUrl)))
          || (await cache.match(new URL('./', scopeUrl)))
          || new Response('NetRota çevrimdışı. Uygulamayı daha önce çevrimiçiyken açtıktan sonra tekrar deneyin.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
      }
    }

    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
      return response;
    } catch {
      return cached || new Response('', { status: 504 });
    }
  })());
});
