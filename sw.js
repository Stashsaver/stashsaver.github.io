// Penny Sprout service worker: works offline, always prefers the newest page when online.
var C = "pennysprout-v1";
self.addEventListener("install", function (e) { self.skipWaiting(); e.waitUntil(caches.open(C).then(function (c) { return c.addAll(["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"]); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  var r = e.request; if (r.method !== "GET") return;
  var u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) { if (res && res.ok) { var copy = res.clone(); caches.open(C).then(function (c) { c.put(r, copy); }); } return res; }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match("./"); }); }));
});
self.addEventListener("notificationclick", function (e) { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then(function (l) { if (l.length) return l[0].focus(); return self.clients.openWindow("./"); })); });
