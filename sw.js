const CACHE = "pantomime-static-v3";
const CORE = ["./","./index.html","./app.js","./manifest.json"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch", event => {
  const u = new URL(event.request.url);
  if (event.request.method !== "GET" || u.origin !== location.origin) return;
  // بانک کلمات در صورت اتصال، همیشه از نسخه تازه مخزن دریافت می‌شود.
  if (u.pathname.endsWith("/data/words.json")) {
    event.respondWith(fetch(event.request, {cache:"no-store"}).then(res => {
      if (res.ok) caches.open(CACHE).then(c => c.put(event.request, res.clone()));
      return res;
    }).catch(() => caches.match(event.request)));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(res => {
    if (res.ok) caches.open(CACHE).then(c => c.put(event.request, res.clone()));
    return res;
  }).catch(() => cached)));
});
