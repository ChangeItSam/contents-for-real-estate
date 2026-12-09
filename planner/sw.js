// Wealth Path Planner service worker: makes the Planner installable as an app and shows its notifications.
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<meta name="viewport" content="width=device-width"><body style="background:#050B18;color:#F3DC97;font-family:sans-serif;text-align:center;padding:60px 20px"><h2>You\'re offline</h2><p>Connect to the internet to open your Wealth Path Planner.</p></body>', { headers: { 'Content-Type': 'text/html' } });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var d = e.notification.data || {}, tab = d.tab || 'notif';
  // open the page the reminder is about (Sam, 9 Dec 2026)
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if ('focus' in cs[i] && /\/planner\//.test(cs[i].url)) { cs[i].postMessage({ go: tab, id: d.id || '' }); return cs[i].focus(); }
    return self.clients.openWindow('/planner/?go=' + encodeURIComponent(tab));
  }));
});
