const CACHE = 'adkari-v12';
const STATIC = ['.', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'quran_data.json', 'adhkar_data.json', 'audio/adhan5.mp3', 'audio/adhan6.mp3', 'audio/kursi_sudais.mp3', 'audio/kursi_shuraim.mp3'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(STATIC)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const fresh = url.pathname.endsWith('index.html') || url.pathname.endsWith('/') || url.pathname.endsWith('version.json') || url.pathname.endsWith('apps.json') || url.hostname !== location.hostname;
  if (fresh) {
    e.respondWith(fetch(e.request, {cache: 'no-store'}).then(res => {
      if (res.ok && url.hostname === location.hostname) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
    }).catch(() => caches.match('index.html'))));
  }
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return clients.openWindow('.');
  }));
});
