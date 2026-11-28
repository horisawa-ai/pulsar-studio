'use strict';
const ROOT = new URL(self.registration.scope);
const PREFIX = 'pulsar-central:' + ROOT.pathname + ':';
const CACHE = PREFIX + '5cbf08da93a8f6d5';
const FILES = [["app.css","sha256-r0xhk24SeUtjRN+NSeVpzL6BGqnMjDa2nIgIt7tIYv4="],["app.js","sha256-PdNd7QMYm4IxVNa8u9Yx+a7irMhgYA0l4BUQQJqH4zA="],["assets/anuncio-feed-mini.webp","sha256-05CL6z7XJL0oWYJpi1oqutvjTLCb9DzQqSZzsY6K0Jc="],["assets/anuncio-feed.jpg","sha256-fcIrTEaMQ+sIO/woTTci3M8rYh6amZsJtPrcUs2jPS4="],["assets/biblioteca.html","sha256-RiIgk3rE8MoiXU0pst3Y2cUOKN+RvyJAwBCAMFL2sxE="],["assets/capas/consultorio-mini.webp","sha256-DyUdvi+em8tbVnGnGwzhxj3OEOCsubjeYAr/OgwL9qM="],["assets/capas/consultorio.jpg","sha256-cmjdQctLk38k0Ob+rkQWQ26B+EFgPcJoc4qy9pU4OlQ="],["assets/capas/universo-mini.webp","sha256-j1M6vkok7lWq4uhJE2gtIPZI/UHEVaLIjFPh0U3hKp0="],["assets/capas/universo.jpg","sha256-DEtCa3oNwfk0Gf87ju4GXpBHXDiuzmxXSI8tmLXl5YY="],["assets/capas-pulsar.zip","sha256-cA1t5hHBZsC7wxIG0CJpu+/FD0Ku2tmkO2DXSN8DC+I="],["assets/coracao/01-mini.webp","sha256-A5jWgKyGAUfud/XMsUST8u9xpTQSPf038nhjynBVjOs="],["assets/coracao/01.jpg","sha256-gq7FlxYHgq5xY+pxj0f/Pg7IWzqrebgBwuvy7/wCkSs="],["assets/coracao/02-mini.webp","sha256-A2IqVNFk/X2+hKl5/JNilu7HHWY8v47cfG6uOtakwA4="],["assets/coracao/02.jpg","sha256-9t6o3HhyXbm32lYRH8E5/ESkdnKLDfEnvayMGcikT9E="],["assets/coracao/03-mini.webp","sha256-AQntkY07ifoSi+MCJmy2td147B/Q+O375kTa9TSJhOI="],["assets/coracao/03.jpg","sha256-Gb0oWFHGIZLPotTVoXkU++vE5YeLQrOxZNJIUnxpDAw="],["assets/coracao/04-mini.webp","sha256-R+7mSELMEiIm8BbyPDTOE4izwdhJg5t5sScZ7yNXq5o="],["assets/coracao/04.jpg","sha256-hggwE/yUvaRMONgEJJIyWX6viKA0DMKsYu3ea18me+g="],["assets/coracao/carrossel.zip","sha256-R57EN8nl85Pv/nVtHbnn50gY7TOgg6pGvvjon4YAcvQ="],["assets/coracao/legenda.txt","sha256-j1tVYUj97gnzqAaUY/TfX5TQASheFqv+W9ihyaUUwrQ="],["assets/coracao/previa.webp","sha256-upgPnXF8Xv28fAHXkBw0NJ5xN+sn5Okqm88ZvfOjBzo="],["assets/coracao/stories.zip","sha256-JLjyo36gzOGNNLxGh/+JYPWXl0UtaEOFY7etUz8zEo4="],["assets/coracao/story-01-mini.webp","sha256-po7Ad8P49C2yV6LmT7zoamm9ftS+SSNR4bV8/zWwTaI="],["assets/coracao/story-01.jpg","sha256-cR/V50GblT3HYD1g9bvjrHP+dG24nmlC9VXGGYNvxt8="],["assets/coracao/story-02-mini.webp","sha256-xNt1pc3TNMnYLw82Z2x0B9eyx18X9t5zQB3PYAy6D5w="],["assets/coracao/story-02.jpg","sha256-fUyjWMhxKdWNfrunm4ox7ddXSNPy2/dcuxHBpnXfMtc="],["assets/esteticas/coracao-academy.jpg","sha256-SiSzLIOtxqHBAMG8Ea2HuOIUyqj7cSXQM09a6ptpXpw="],["assets/esteticas/est-ambar.webp","sha256-GVYZFS0VbuoutIjPQfdiJvY4ecpOw/vYbljOG2k12Ik="],["assets/esteticas/est-brasa.webp","sha256-4aXxFtlh9lT4jWUf84My52CHjPB17ypkO+r1i9Dsczg="],["assets/esteticas/est-coral.webp","sha256-1ZBvEvc3qxXfW5adPt4z7IUTnOAs0ClEC5snplsWpLA="],["assets/esteticas/est-didatico.webp","sha256-yfw/3CWq2LqV+0dQwuLO88SFKZXEfXJ27JwrAslKivQ="],["assets/esteticas/est-dourado.webp","sha256-QSuz/YkubmjiYHEyUlKKZvlhW8mgELsTsJNnvXX8B8c="],["assets/esteticas/est-halo.webp","sha256-6whNa0ZZTnWoz78FEjbTi3TyxLYWyc2C2rCkNTNFc9w="],["assets/esteticas/est-laboratorio-branco.webp","sha256-MLVL1WvGlg4VUmMxTGau6niwfyWw96KtJlgO4CkXu9g="],["assets/esteticas/est-massinha.webp","sha256-64qwNGTChw37UO4OVQuTIbGB12pzIYIrnoZ8UI7jReA="],["assets/esteticas/est-noite-azul.webp","sha256-8vFfkwqBarAiVhhiORht23h/ryuK0+/3s6CvuRfk+Rk="],["assets/esteticas/est-noturno.webp","sha256-wVLIxRLMsKmKPdWSkopHDBoiYDgQ5jdUDLbwjCsquYA="],["assets/esteticas/est-porcelana.webp","sha256-9mccDeVWULs7gzYY4lB118v5U7DY6SUvT6mGHKUULBI="],["assets/esteticas/est-verde-agua.webp","sha256-96J5W9yNv9lz9l3yIwZxgNEWQJbtYrI2gg/QOprg7KM="],["assets/esteticas/esteticas-academy.zip","sha256-oKJqX3axY4Rz/iFS0tmT5YArW3Fu6lNcDbcV13vf7xc="],["assets/esteticas/fontes.json","sha256-pLKxDTX0VU9bRYgG7/QEHWpssmuIhqtsb7Ea3JWDKdM="],["assets/fonts/Cormorant-LICENSE.txt","sha256-YHANNRysRlDFHz+dsxjSpCD4tFBS26JxXrX+xB8PaVY="],["assets/fonts/Geist-LICENSE.txt","sha256-F4HSgGoH2RxO30dAuIRJ+rfQ6trVP3w1G5TNTU64wA8="],["assets/fonts/cormorant-600-italic.ttf","sha256-jdrW/SRYWLE/SK65l3wPJTFGlXHKa3qY70kNf1Sa3lg="],["assets/fonts/geist-400.ttf","sha256-zM5ZRlrlxhkwraVFODT2BQD72VCE2F22Pg5l+tASVFU="],["assets/fonts/geist-500.ttf","sha256-qO77hzupyQIGZfipgwJpfOHzt5qy3u9u5QjAymqC6HY="],["assets/fonts/geist-600.ttf","sha256-cXH0gbEhgD0Af1xsds2ZiMDUHM5CAtuaGN/5lFUF020="],["assets/fonts/geist-700.ttf","sha256-Gph0s74PwWhpKj0jJ7zLTSiDVlPTuRU3p1UpakZ6g+M="],["assets/guia-pulsar-mini.webp","sha256-JrxRQIEIHZiqjgIm88IvUlRZfEYWGT7uuayYg2ms7YA="],["assets/guia-pulsar.pdf","sha256-rXdDAWR+GSRk0ofKOCIU1QRKpmVL0hGPG7i+feS06Cs="],["assets/heroi-galaxia.webp","sha256-W2bYVKymDKwdDnK0C0GdiXKLUhyiZ+tzMyXVk1Hoyp0="],["assets/intro-pulsar-mini.webp","sha256-wA//41TNfJsMoy9ftoORFe4HjK0ZcMGKpHbEdQG02Ug="],["assets/intro-pulsar.pdf","sha256-6OrAVj0UcGc30rAtxE+qQbjtG2LqW/A0bD3t6WtXbxk="],["assets/mapa-skills.xlsx","sha256-KSTTGZDXJ17xeFfWVND1FO5C++ZdO873h0WA++lTWrA="],["assets/materiais-pulsar.zip","sha256-b4x9wkYIHzSdEoGX9MpHK5hRh/2JqHKqrLR49JN0p8c="],["assets/pranchas/coracao.webp","sha256-jz51BiabgfgkxWTPsqZMoD+Lu6NZE1GNgSTfDmhtgXo="],["assets/pranchas/fontes.json","sha256-M0oQjEXrkHPfmPTL+EBu58JopNw79RNY6i9qR8kICgw="],["assets/pranchas/molar.webp","sha256-6Z2cXTez+pK+upS1nrz4Tj/rKFTuXxa+RsQpRbgr5C0="],["assets/pranchas/pele.webp","sha256-WLSVY99KbjPJ9a+sx8ahgncUP7USZprU5aBcU/ab4bc="],["assets/prompts-intro.txt","sha256-u6fPvtrH7UnSNG/ywvXlbU8TqNr9jGp9/SPLk6XT62E="],["assets/pulsar-marketing.zip","sha256-6LZePvPDf4OdL/r0tbVkYMTa4bs2n8+Rs4gyYKuDLE0="],["assets/stories/01-mini.webp","sha256-v+kcILHbU07hqRB7dA+85Yl3WMBNb4cvvn/UrNr/Q+8="],["assets/stories/01.jpg","sha256-xpVkI6nwYK9fP2TBnOBHCx69gkmIz+XfRMpI3F/2Cqg="],["assets/stories/02-mini.webp","sha256-YSoygtF1FLwMmhZZk7v9lxcVrJ8Uys+frhzZRWzIwJA="],["assets/stories/02.jpg","sha256-uEcvR8kbVJBuPVBgpdPkZeg0PXnf+Qc3fNyIzAjMu9k="],["assets/stories/03-mini.webp","sha256-EnWvU/M3THCmkyCp/3gUtrSvGPl4oUbXNcD5WaJbAsw="],["assets/stories/03.jpg","sha256-A4tIBMMDyEadJ1VOlKOfvF1T3cPGJ4TX0Ho9ephXzsk="],["assets/stories/previa.jpg","sha256-5yIHwHYrv6wy7E6RmDQAZrTEUZ5/oIOyqhNm/lhdXVc="],["assets/textos-campanha.txt","sha256-i3gV4iCI2duKJKcAG0zgI7Caz0LSLynhHN2kx4iBNuQ="],["campanha.js","sha256-Efus+VVGNo69o0R2RnjfGWCCJfsdOB6RNhhJ9VI4/mU="],["colecao.css","sha256-0QYx2l9g26Zz94CKV46VkcfyVfOUf3Mr3cJ1H3M8W20="],["colecao.js","sha256-TRAjML/XInaZ55zZXFfoVUomEWrsGutORBugSs5sJzA="],["finder.css","sha256-rUi4L92FsofmarKAQChwVXXVWW9jec7nElQOCJx7JXA="],["finder.js","sha256-sNWi4zrMyh/4kL2f3ODzvLm1DNq9E7rj63Es7mLgVic="],["icons/icon-192.png","sha256-Udh8king4XD2NRmF1pWjZBGX1v6/VXmuzM1WyKCZuw4="],["icons/icon-512.png","sha256-YuxYwlltcCYADaKYukEQA8A4Hs88PBUPo+u/uQMl2uI="],["icons/icon-maskable.png","sha256-YuxYwlltcCYADaKYukEQA8A4Hs88PBUPo+u/uQMl2uI="],["index.html","sha256-4/eC7i8t+DPk47gDpwP1NwIPo7/YIYTlj1B6UTeXss8="],["manifest.webmanifest","sha256-wk4czpx1x45RfQ10vSTmCVe/VPuJ6NRupKJL9vKE5tM="],["planner.css","sha256-lPhW9x1xSbr2s5mhkhI2houyyX/efizBs+NH6bxRj/g="],["planner.js","sha256-wmltuBxw7gElR8h7nHejm07IVHaWEbJ18kiY6QXtXRU="],["studio.css","sha256-8LpvCky3mNovLn+5I5bnpagi1VpEJ8hDtXvpVafb/kk="],["studio.js","sha256-gGbt1uXhsmvqqeX+wnwIVIcFM80xwn4DAPNeQ/aUoOw="],["viewer.css","sha256-Y+ze3AQiWImsL1qAd30p4qdwWGOE62M2SDKRmXSV/fA="],["viewer.js","sha256-J1wBuxiXI5UXEdbyuoKTVDIosEWRl+7pEQtlO6bOmlY="]];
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
