/* Cache per l'uso offline: aggiorna VERSION a ogni rilascio. */
const VERSION = "radio-facile-38";
const FILES = ["./", "index.html", "css/app.css", "js/data.js", "js/data-en.js", "js/countries.js", "js/i18n.js", "js/radio.js", "js/vendor/supabase.js", "js/online.js", "js/cg.js", "js/app.js", "manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* prima la rete (così si vede sempre l'ultima versione), la copia salvata solo senza internet */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
