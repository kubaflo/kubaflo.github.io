// Keeps the shell and the encrypted files for a start without internet, and shows notifications.
// Always asks the network first, so a new version arrives with the next online start. Only ciphertext and public files are kept.
const CACHE = 'studio-admin-v3';
const SHELL = ['./', 'style.css?v=3', 'theme.js?v=3', 'app.js?v=3', 'logo.svg', 'icon-192.png', 'manifest.webmanifest', 'fonts/montserrat-latin.woff2', 'fonts/montserrat-latin-ext.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('studio-admin-') && n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  const page = e.request.mode === 'navigate', key = page ? new URL('./', location).href : u.pathname.endsWith('.bin') ? u.origin + u.pathname : e.request.url;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try { const r = await fetch(page ? new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : e.request, { signal: AbortSignal.timeout(u.pathname.endsWith('.bin') ? 30000 : 8000) }); if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; }
    catch (x) { const r = await c.match(key); if (!r) throw x; const h = new Headers(r.headers); h.set('x-from-cache', '1'); return new Response(r.body, { status: 200, headers: h }); }
  })());
});
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch { } e.waitUntil(self.registration.showNotification(d.title || 'Studio admin', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png' })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : clients.openWindow('./#/purchases'))); });
