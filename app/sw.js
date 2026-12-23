// Copia tutta l'app nel dispositivo: da quel momento si apre con o senza rete.
// Se modifichi un file, cambia VERSIONE: la nuova entra in uso da sola (vedi comune/aggiorna.js).
const VERSIONE = 'palestra-4';
const FILE = ['../comune/aggiorna.js', './', 'index.html', 'stile.css', 'manifest.webmanifest', 'icona.png',
  'js/dati.js', 'js/python.js', 'js/editor.js', 'js/app.js', 'js/lavoratore.js',
  'content/python-1.js', 'content/python-2.js', 'content/indagini.js', 'js/terminale.js', 'content/linux-1.js', 'content/linux-2.js',
  'font/barlow-latin-400-normal.woff2', 'font/barlow-latin-600-normal.woff2', 'font/barlow-latin-700-normal.woff2',
  'font/barlow-condensed-latin-600-normal.woff2', 'font/barlow-condensed-latin-700-normal.woff2',
  'py/motore.py', 'py/pyodide.mjs', 'py/pyodide.asm.mjs', 'py/pyodide.asm.wasm', 'py/pyodide-lock.json', 'py/python_stdlib.zip'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(nomi => Promise.all(nomi.filter(n => n.startsWith('palestra-') && n !== VERSIONE).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSIONE).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
