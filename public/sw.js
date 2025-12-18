/* MAX APP Service Worker: offline shell + runtime caching */
const CACHE = "maxapp-cache-v3";
const CORE = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/offline.html",
  "/icons/icon-192.png",
  "/icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE).catch(()=>{});
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => (k === CACHE ? null : caches.delete(k))));
    self.clients.claim();
  })());
});

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req);
  if (cached) return cached;
  const res = await fetch(req);
  // Cache same-origin only
  try { if (res && res.ok && new URL(req.url).origin === self.location.origin) cache.put(req, res.clone()); } catch {}
  return res;
}

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    try { if (res && res.ok && new URL(req.url).origin === self.location.origin) cache.put(req, res.clone()); } catch {}
    return res;
  } catch {
    const cached = await cache.match(req);
    return cached || cache.match("/offline.html");
  }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // SPA navigation: network-first, fallback offline
  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req));
    return;
  }

  // Static assets: cache-first
  const dest = req.destination;
  if (["script","style","image","font"].includes(dest) || url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(req));
    return;
  }
});
