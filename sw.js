// Service worker Zippy: menyimpan tampilan aplikasi supaya tetap terbuka saat sinyal buruk/offline.
// Selalu mengutamakan file terbaru dari server. API dan unduhan TIDAK pernah disimpan.
// Setiap kali ada perubahan besar, naikkan angka versi di bawah ini.
const CACHE = "zippy-v9";
const SHELL = [
  "./", "index.html", "manifest.webmanifest", "assets/icon.svg", "css/app.css",
  "js/main.js", "js/apk.js", "js/press.js", "js/api.js", "js/bg.js", "js/config.js", "js/filename.js", "js/i18n.js", "js/icons.js", "js/platforms.js", "js/platform-icons.js", "js/nexa.js", "js/store.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // hanya file milik Zippy sendiri; lewati API, proxy unduhan, dan domain lain
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/") || url.pathname.endsWith(".apk")) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("index.html")))
  );
});
