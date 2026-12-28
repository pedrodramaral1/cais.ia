// Sempre tenta a internet primeiro; a cópia guardada só entra quando ela falta. Assim ninguém fica com versão velha.
const CX = 'cais-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(x => { if (x.ok && x.status === 200) { const c = x.clone(); e.waitUntil(caches.open(CX).then(k => k.put(r, c))); } return x; }).catch(async () => (await caches.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
