// NJB Música: guarda la app para que abra sin internet (las canciones van aparte, en el almacenamiento del iPhone).
const CACHE = "njb-musica-v7";
const FILES = ["./", "index.html", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // abrir la app (cualquier dirección): siempre la guardada, al instante; si hay internet se actualiza para la próxima
  if (e.request.mode === "navigate") {
    e.respondWith(caches.open(CACHE).then(async c => {
      const app = await c.match("index.html");
      const net = fetch("index.html", { cache: "no-store" }).then(r => { if (r && r.ok) c.put("index.html", r.clone()); return r; }).catch(() => null);
      return app || (await net) || new Response("Sin conexión: abrí la app una vez con internet.", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
