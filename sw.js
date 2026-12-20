// Offline cache. Bump VERSION on every publish so iPads pick up the update next time they're online.
const VERSION = 'chess-v25';
const FILES = ['./', 'index.html', 'chess.js', 'chess-coach.js', 'board-editor.js', 'stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm', 'puzzles.json', 'openings.json', 'extras.js', 'write.js', 'study-tools.js', 'studio-tools.js', 'more-games.js', 'pdfjs/pdf.min.mjs', 'pdfjs/pdf.worker.min.mjs', 'manifest.json', 'icon.png',
  ...['', 'merida/'].flatMap(d => ['K', 'Q', 'R', 'B', 'N', 'P'].flatMap(p => [`pieces/${d}w${p}.svg`, `pieces/${d}b${p}.svg`]))];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.request.method === 'GET' && new URL(e.request.url).origin === location.origin && e.respondWith( // chat & other sites go straight to the network
  caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
