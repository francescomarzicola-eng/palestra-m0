// sw.js - Il "service worker": sta fra l'app e la rete.
// Alla prima visita copia tutti i file; da quel momento l'app usa la copia, con o senza rete.
//
// IMPORTANTE: se modifichi un file dell'app, cambia VERSIONE. Altrimenti continuerai a vedere
// la copia vecchia. La versione nuova entra in uso dopo aver chiuso tutte le finestre dell'app.

const VERSIONE = 'm0-2';

const FILE = [
  './', 'index.html', 'stile.css', 'manifest.webmanifest', 'icona.png',
  'app.js', 'memoria.js', 'python.js', 'lavoratore.js',
  'py/pyodide.mjs', 'py/pyodide.asm.mjs', 'py/pyodide.asm.wasm', 'py/pyodide-lock.json', 'py/python_stdlib.zip',
];

// addAll è "tutto o niente": se manca un file, l'installazione fallisce e lo si vede nello Stato.
self.addEventListener('install', (evento) => {
  const richieste = FILE.map((f) => new Request(f, { cache: 'reload' }));
  evento.waitUntil(caches.open(VERSIONE).then((copia) => copia.addAll(richieste)));
});

// Quando questa versione entra in uso, cancella le copie delle versioni precedenti.
self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    const nomi = await caches.keys();
    await Promise.all(nomi.filter((n) => n.startsWith('m0-') && n !== VERSIONE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return;
  evento.respondWith((async () => {
    const copia = await caches.open(VERSIONE);
    return (await copia.match(evento.request, { ignoreSearch: true })) || fetch(evento.request);
  })());
});
