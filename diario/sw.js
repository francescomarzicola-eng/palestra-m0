// Copia tutta l'app nel dispositivo: si apre con o senza rete. Se modifichi un file, cambia VERSIONE.
const VERSIONE = 'diario-4';
const FILE = ["./", "index.html", "stile.css", "locale.js", "conto.js", "parte-1.js", "parte-2.js", "fine.js", "manifest.webmanifest", "icona-scura-192.png", "icona-scura-512.png", "porta.html", "porta.css", "porta-dati.js", "../comune/porta.js", "../comune/aggiorna.js", "font/archivo-latin-wdth-normal.woff2", "font/oswald-latin-500-normal.woff2", "font/oswald-latin-700-normal.woff2", "font/inter-latin-400-normal.woff2", "font/inter-latin-500-normal.woff2", "font/inter-latin-600-normal.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(nomi => Promise.all(nomi.filter(n => n.startsWith('diario-') && n !== VERSIONE).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
