/* DeckLab — service worker PWA (DEC-041).
   Stratégie volontairement simple et sûre :
   - navigations : réseau d'abord, repli sur le shell en cache (hors ligne) ;
   - assets statiques (/static/, icônes, covers SVG) : cache d'abord ;
   - /api et /uploads privés : JAMAIS mis en cache (données fraîches et privées). */
const CACHE = "decklab-v1";
const SHELL = ["/", "/index.html", "/manifest.json", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  // Données et fichiers privés : toujours le réseau, aucun cache.
  if (url.pathname.startsWith("/api") || url.pathname.startsWith("/uploads/stems") || url.pathname.startsWith("/uploads/reviews")) {
    return;
  }

  // Navigations : réseau d'abord, repli hors-ligne sur le shell.
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("/index.html", copy));
          return response;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  // Assets fingerprintés et images : cache d'abord, réseau en secours.
  if (
    url.pathname.startsWith("/static/") ||
    url.pathname.startsWith("/uploads/academy/") ||
    /\.(png|svg|ico|woff2?)$/.test(url.pathname)
  ) {
    event.respondWith(
      caches.match(event.request).then(
        (cached) =>
          cached ||
          fetch(event.request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
      )
    );
  }
});
