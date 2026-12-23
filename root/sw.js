// Copia tutta l'app nel dispositivo: si apre con o senza rete. Se modifichi un file, cambia VERSIONE.
const VERSIONE = 'root-3';
const FILE = ['../comune/aggiorna.js', './', 'index.html', 'stile.css', 'arnesi.js', 'app.js', 'manifest.webmanifest', 'icona-scura.png', 'font/space-grotesk-latin-wght-normal.woff2', 'font/jetbrains-mono-latin-500-normal.woff2', '../comune/comune.js', '../comune/comune.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(nomi => Promise.all(nomi.filter(n => n.startsWith('root-') && n !== VERSIONE).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
