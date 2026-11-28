'use strict';
const ROOT = new URL(self.registration.scope);
const PREFIX = 'pulsar-central:' + ROOT.pathname + ':';
const CACHE = PREFIX + '0fb5c1098875829d';
const FILES = [["app.css","sha256-r0xhk24SeUtjRN+NSeVpzL6BGqnMjDa2nIgIt7tIYv4="],["app.js","sha256-Ylctiu6Jd6tMUGjXzxOew71TizNpJhlfmeQ2I7OslYA="],["assets/anuncio-feed-mini.webp","sha256-05CL6z7XJL0oWYJpi1oqutvjTLCb9DzQqSZzsY6K0Jc="],["assets/anuncio-feed.jpg","sha256-fcIrTEaMQ+sIO/woTTci3M8rYh6amZsJtPrcUs2jPS4="],["assets/biblioteca.html","sha256-RiIgk3rE8MoiXU0pst3Y2cUOKN+RvyJAwBCAMFL2sxE="],["assets/capas/consultorio-mini.webp","sha256-DyUdvi+em8tbVnGnGwzhxj3OEOCsubjeYAr/OgwL9qM="],["assets/capas/consultorio.jpg","sha256-cmjdQctLk38k0Ob+rkQWQ26B+EFgPcJoc4qy9pU4OlQ="],["assets/capas/universo-mini.webp","sha256-j1M6vkok7lWq4uhJE2gtIPZI/UHEVaLIjFPh0U3hKp0="],["assets/capas/universo.jpg","sha256-DEtCa3oNwfk0Gf87ju4GXpBHXDiuzmxXSI8tmLXl5YY="],["assets/capas-pulsar.zip","sha256-cA1t5hHBZsC7wxIG0CJpu+/FD0Ku2tmkO2DXSN8DC+I="],["assets/fonts/Cormorant-LICENSE.txt","sha256-YHANNRysRlDFHz+dsxjSpCD4tFBS26JxXrX+xB8PaVY="],["assets/fonts/Geist-LICENSE.txt","sha256-F4HSgGoH2RxO30dAuIRJ+rfQ6trVP3w1G5TNTU64wA8="],["assets/fonts/cormorant-600-italic.ttf","sha256-jdrW/SRYWLE/SK65l3wPJTFGlXHKa3qY70kNf1Sa3lg="],["assets/fonts/geist-400.ttf","sha256-zM5ZRlrlxhkwraVFODT2BQD72VCE2F22Pg5l+tASVFU="],["assets/fonts/geist-500.ttf","sha256-qO77hzupyQIGZfipgwJpfOHzt5qy3u9u5QjAymqC6HY="],["assets/fonts/geist-600.ttf","sha256-cXH0gbEhgD0Af1xsds2ZiMDUHM5CAtuaGN/5lFUF020="],["assets/fonts/geist-700.ttf","sha256-Gph0s74PwWhpKj0jJ7zLTSiDVlPTuRU3p1UpakZ6g+M="],["assets/guia-pulsar-mini.webp","sha256-JrxRQIEIHZiqjgIm88IvUlRZfEYWGT7uuayYg2ms7YA="],["assets/guia-pulsar.pdf","sha256-rXdDAWR+GSRk0ofKOCIU1QRKpmVL0hGPG7i+feS06Cs="],["assets/heroi-galaxia.webp","sha256-W2bYVKymDKwdDnK0C0GdiXKLUhyiZ+tzMyXVk1Hoyp0="],["assets/intro-pulsar-mini.webp","sha256-wA//41TNfJsMoy9ftoORFe4HjK0ZcMGKpHbEdQG02Ug="],["assets/intro-pulsar.pdf","sha256-6OrAVj0UcGc30rAtxE+qQbjtG2LqW/A0bD3t6WtXbxk="],["assets/mapa-skills.xlsx","sha256-KSTTGZDXJ17xeFfWVND1FO5C++ZdO873h0WA++lTWrA="],["assets/materiais-pulsar.zip","sha256-b4x9wkYIHzSdEoGX9MpHK5hRh/2JqHKqrLR49JN0p8c="],["assets/prompts-intro.txt","sha256-u6fPvtrH7UnSNG/ywvXlbU8TqNr9jGp9/SPLk6XT62E="],["assets/pulsar-marketing.zip","sha256-6LZePvPDf4OdL/r0tbVkYMTa4bs2n8+Rs4gyYKuDLE0="],["assets/stories/01-mini.webp","sha256-v+kcILHbU07hqRB7dA+85Yl3WMBNb4cvvn/UrNr/Q+8="],["assets/stories/01.jpg","sha256-xpVkI6nwYK9fP2TBnOBHCx69gkmIz+XfRMpI3F/2Cqg="],["assets/stories/02-mini.webp","sha256-YSoygtF1FLwMmhZZk7v9lxcVrJ8Uys+frhzZRWzIwJA="],["assets/stories/02.jpg","sha256-uEcvR8kbVJBuPVBgpdPkZeg0PXnf+Qc3fNyIzAjMu9k="],["assets/stories/03-mini.webp","sha256-EnWvU/M3THCmkyCp/3gUtrSvGPl4oUbXNcD5WaJbAsw="],["assets/stories/03.jpg","sha256-A4tIBMMDyEadJ1VOlKOfvF1T3cPGJ4TX0Ho9ephXzsk="],["assets/stories/previa.jpg","sha256-5yIHwHYrv6wy7E6RmDQAZrTEUZ5/oIOyqhNm/lhdXVc="],["assets/textos-campanha.txt","sha256-i3gV4iCI2duKJKcAG0zgI7Caz0LSLynhHN2kx4iBNuQ="],["icons/icon-192.png","sha256-jDUJzaDpSqOpALFymfwueHkL0lYaoYTOhYtkXp9yG2M="],["icons/icon-512.png","sha256-T42GxOlQNt/a5cVZL6LevS1C1hcwJgMkE5eKjPDQHnU="],["icons/icon-maskable.png","sha256-T42GxOlQNt/a5cVZL6LevS1C1hcwJgMkE5eKjPDQHnU="],["index.html","sha256-pBHFHKGfvTyMSNHDRoTU7rW0ickgHn16v98hyjB64gk="],["manifest.webmanifest","sha256-YQwYhHWW9pYETOHBTj8bY4k42TFv1H41VCSfPwt3tUc="]];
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
