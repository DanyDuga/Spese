// Tiene una copia dell'app nel telefono, così si apre anche senza internet. Le spese non passano da qui.
const C = 'spese-app-v2', FILE = ['./', 'index.html', 'manifest.webmanifest', 'overpass.woff2', 'icona-180.png', 'icona-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('spese-app-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // Apre subito la copia salvata e intanto scarica l'eventuale versione nuova, pronta alla prossima apertura.
  const rete = fetch(e.request).then(async r => { if (r.ok) await (await caches.open(C)).put(e.request, r.clone()); return r; });
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(m => m || rete)); e.waitUntil(rete.catch(() => {}));
});
