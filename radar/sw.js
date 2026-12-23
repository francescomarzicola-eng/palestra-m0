// Tiene l'app sul dispositivo. L'edizione non passa da qui: app.js salva l'ultima da sé.
// Se modifichi un file, cambia VERSIONE.
const VERSIONE = 'radar-6';
const FILE = ['../comune/aggiorna.js', './', 'index.html', 'stile.css', 'app.js', 'manifest.webmanifest', 'icona-scura.png',
  'font/schibsted-grotesk-latin-400-normal.woff2', 'font/schibsted-grotesk-latin-600-normal.woff2', 'font/schibsted-grotesk-latin-800-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(nomi => Promise.all(nomi.filter(n => n.startsWith('radar-') && n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
