// Wealth Path Planner service worker: makes the Planner installable as an app and shows its notifications.
self.addEventListener('install', function (e) { self.skipWaiting(); });
var CN = 'wpp-v3';   // sw 2026-12-29 forced update (Sam, teleprompter); 2026-12-24 forced update (Sam): old saved copies are dropped once, open screens load the new version
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CN }).map(function (k) { return caches.delete(k) })) }).then(function () { return self.clients.claim() }).then(function () { return self.clients.matchAll({ type: 'window' }) }).then(function (cs) { cs.forEach(function (c) { if ('navigate' in c) c.navigate(c.url).catch(function () {}) }) })); });
// Fast start (Sam, 9 Dec 2026): versioned files (?v=) come from the phone's cache; the page itself is fetched fresh,
// but if the network is slow the last saved copy shows after 2.5 s and the fresh one is saved for next time.
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (r.mode === 'navigate') {
    if (u.origin !== location.origin || !/^\/planner\//.test(u.pathname)) return;
    var key = new Request(u.origin + u.pathname);
    var net = fetch(r).then(function (res) { if (res && res.ok) { var c = res.clone(); caches.open(CN).then(function (ca) { ca.put(key, c) }) } return res });
    var stale = null, t0 = Date.now();
    e.respondWith(new Promise(function (ok) {
      var done = 0, t = setTimeout(function () { caches.match(key).then(function (m) { if (m && !done) { done = 1; stale = m.clone(); ok(m) } }) }, 2500);
      net.then(function (res) { if (!done) { done = 1; clearTimeout(t); ok(res) } }).catch(function () { caches.match(key).then(function (m) { if (!done) { done = 1; clearTimeout(t); ok(m || OFF()) } }) });
    }));
    // (16 Dec 2026, Sam) a slow connection showed the saved copy: when the fresh page arrives and is a newer version, switch the open screen to it once
    e.waitUntil(net.then(function (res) { if (!stale || !res || !res.ok || Date.now() - t0 > 20000) return; return Promise.all([stale.text(), res.clone().text()]).then(function (tx) {
      var vs = function (h) { return (String(h).match(/(?:src|href)="[^"]+\.(?:js|css)\?v=\d+"/g) || []).sort().join('|') };
      if (vs(tx[0]) === vs(tx[1])) return; return self.clients.get(e.resultingClientId || e.clientId).then(function (c) { if (c && 'navigate' in c) return c.navigate(c.url).catch(function () {}) }) }) }).catch(function () {}));
    return;
  }
  var same = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  var img = same && /^\/planner\/(img|bg)\//.test(u.pathname) && /\.(jpg|png|webp)$/.test(u.pathname);   // pictures never change (a new picture gets a new name)
  if ((same && /[?&]v=/.test(u.search) && /\.(js|css)$/.test(u.pathname)) || font || img) {
    e.respondWith(caches.open(CN).then(function (ca) { return ca.match(r).then(function (m) { return m || fetch(r).then(function (res) { if (res && (res.ok || res.type === 'opaque')) { ca.put(r, res.clone()); if (same && !img) ca.keys().then(function (ks) { ks.forEach(function (k) { var ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) ca.delete(k) }) }) } return res }) }) }));
  }
});
function OFF() {
  return new Response('<meta name="viewport" content="width=device-width"><body style="background:#050B18;color:#F3DC97;font-family:sans-serif;text-align:center;padding:60px 20px"><h2>You\'re offline</h2><p>Connect to the internet to open your Wealth Path Planner.</p></body>', { headers: { 'Content-Type': 'text/html' } });
}
// news, new versions and features that Sam sends to everyone (Admin › 📣 Send a notification)
self.addEventListener('push', function (e) {
  var m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { m = { title: 'Wealth Path Planner', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(m.title || 'Wealth Path Planner', { body: m.body || '', icon: '/planner/icon-192.png', badge: '/planner/icon-192.png', tag: m.tag || 'news', renotify: true, silent: false, requireInteraction: !!m.tab, vibrate: [200, 100, 200], data: m.tab ? { tab: m.tab, id: m.id || '' } : { url: m.url || '/planner/' } }));   // a member's own reminder opens its tab in the open app (no reload)
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var d = e.notification.data || {}, tab = d.tab || 'notif';
  if (d.url) { e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) { for (var i = 0; i < cs.length; i++) if ('navigate' in cs[i] && /\/planner\//.test(cs[i].url)) { return cs[i].navigate(d.url).then(function (c) { return c && c.focus(); }).catch(function () { return cs[i].focus(); }); } return self.clients.openWindow(d.url); })); return; }
  // open the page the reminder is about (Sam, 9 Dec 2026)
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if ('focus' in cs[i] && /\/planner\//.test(cs[i].url)) { cs[i].postMessage({ go: tab, id: d.id || '' }); return cs[i].focus(); }
    return self.clients.openWindow('/planner/?go=' + encodeURIComponent(tab) + (d.id ? '&rid=' + encodeURIComponent(d.id) : ''));   // the app opens the exact reminder (Sam, 13 Dec 2026)
  }));
});
