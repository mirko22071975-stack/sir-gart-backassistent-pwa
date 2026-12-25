/* Wird beim Bauen mit Dateiliste und Version gefüllt (siehe vite.config.ts). */
const VERSION = '__VERSION__', FILES = __FILES__, CACHE = 'sir-gaert-' + VERSION
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sir-gaert-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin) return
  const net = () => fetch(r).then(res => { if (res.ok) { const c = res.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(r, c))) } return res })
  // Seite und Betreiberinhalte: zuerst Netz, damit Updates ankommen. Alles andere trägt einen Hash im Namen.
  if (r.mode === 'navigate') e.respondWith(net().catch(async () => (await caches.match('./index.html', { ignoreVary: true })) || Response.error()))
  else if (u.pathname.endsWith('/content.json')) e.respondWith(net().catch(async () => (await caches.match(r, { ignoreVary: true })) || Response.error()))
  else e.respondWith(caches.match(r, { ignoreVary: true }).then(h => h || net()))
})
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(c => (c[0] ? c[0].focus() : self.clients.openWindow('./')))) })
/* Vorbereitet für Web-Push, sobald ein eigener Server Nachrichten sendet. */
self.addEventListener('push', e => { const d = e.data ? e.data.json() : {}; e.waitUntil(self.registration.showNotification(d.title || 'Sir Gärt', { body: d.body || 'Schau kurz nach deinem Teig.', icon: './icon-192.png', tag: d.tag })) })
