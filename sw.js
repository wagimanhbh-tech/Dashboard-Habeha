/* Service worker Dasbor Usaha: cangkang aplikasi tersimpan agar terbuka cepat dan tetap tampil saat offline.
   Data tidak pernah disimpan di sini; permintaan ke Google (Apps Script, Sheets) selalu langsung ke jaringan.
   Naikkan VERSI setiap kali berkas di DAFTAR berubah agar pengguna mendapat versi baru. */
var VERSI = 'dasbor-v1';
var DAFTAR = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(DAFTAR); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin) return; /* Google Sheets, Apps Script, font: biarkan ke jaringan */
  /* Jaringan dulu supaya versi terbaru selalu menang; cadangan dari cache saat offline. */
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var cp = res.clone(); caches.open(VERSI).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('index.html'); }); }));
});
