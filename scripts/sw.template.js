'use strict';
const ROOT = new URL(self.registration.scope);
const PREFIX = 'pulsar-central:' + ROOT.pathname + ':';
const CACHE = PREFIX + 'BUILD_KEY';
const FILES = BUILD_FILES;
const resources = FILES.map(([path, integrity]) => ({ url: new URL(path, ROOT).href, integrity }));
const URLS = new Set(resources.map(file => file.url));
const INDEX = new URL('index.html', ROOT).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Atomic cache.addAll keeps a failed download from creating a half-ready pack.
    // Integrity and redirect:error reject authentication screens even if served with HTTP 200.
    await cache.addAll(resources.map(({ url, integrity }) => new Request(url, {
      cache: 'reload',
      credentials: 'same-origin',
      redirect: 'error',
      integrity
    })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'pulsar:cache-status') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const entries = await cache.keys();
    const stored = new Set(entries.map(request => request.url));
    const ready = [...URLS].every(url => stored.has(url));
    event.source?.postMessage({ type: 'pulsar:cached', ready });
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin) return;
  const bare = new URL(url.pathname, url.origin).href;
  const known = URLS.has(bare) ? bare : (url.pathname === ROOT.pathname ? INDEX : null);
  if (!known) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(known) || fetch(request);
  })());
});
