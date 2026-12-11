// Garde l'appli dans l'iPhone pour qu'elle marche sans internet.
// Changer VERSION à chaque mise à jour (build.ps1 le fait tout seul).
const VERSION = 'alif-202612112136';
const FILES = ['./', 'index.html', 'data.js', 'tv.js', 'net.js', 'remote.js', 'qr.js', 'sons.json', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'polices/NotoNaskhArabic.ttf', 'polices/Amiri-Regular.ttf'];
self.addEventListener('install', e => { e.waitUntil(fetch('sons.json').then(r => r.json()).then(j => FILES.concat(Array.from({length: j._parts || 1}, (_, k) => 'sons-' + k + '.bin')))
    .then(list => caches.open(VERSION).then(c => c.addAll(list))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('alif-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // pages et scripts : d'abord Internet (toujours la dernière version), le cache sert hors ligne
  if (u.origin === location.origin && /(\.html|\.js|\/)$/.test(u.pathname) && !/\/sw\.js$/.test(u.pathname)) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
    e.respondWith(fetch(e.request, {signal: ctl.signal}).then(r => {
      clearTimeout(t);
      if (r.ok) { const c = r.clone(); caches.open(VERSION).then(k => k.put(e.request, c)).catch(() => {}); }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
