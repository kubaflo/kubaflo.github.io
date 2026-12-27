// Only shows notifications. It stores nothing and does not touch page loading.
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch { } e.waitUntil(self.registration.showNotification(d.title || 'Studio admin', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png' })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : clients.openWindow('./#/purchases'))); });
