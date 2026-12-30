/* DeckLab — service worker PWA (DEC-041).
   Stratégie volontairement simple et sûre :
   - navigations : réseau d'abord, repli sur le shell en cache (hors ligne) ;
   - assets statiques (/static/, icônes, covers SVG) : cache d'abord ;
   - /api et /uploads privés : JAMAIS mis en cache (données fraîches et privées). */
const CACHE = "decklab-v2"; // v2 : purge le cache v1 empoisonné par le dev (DEC-083)
const SHELL = ["/", "/index.html", "/manifest.json", "/icon-192.png", "/icon-512.png"];

// GARDE-FOU DEV (DEC-083) : sur localhost, le serveur CRA recompile des chunks
// au NOM IDENTIQUE mais au contenu changeant — tout cache provoque une boucle
// de rechargements infinie. En dev, le SW ne cache RIEN (le push, lui, marche).
const IS_DEV = ["localhost", "127.0.0.1", "[::1]"].includes(self.location.hostname);

self.addEventListener("install", (event) => {
  if (IS_DEV) {
    event.waitUntil(self.skipWaiting());
    return;
  }
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      // En dev : TOUT supprimer (y compris le cache courant) ; en prod : les anciens.
      .then((keys) =>
        Promise.all(
          keys.filter((k) => IS_DEV || k !== CACHE).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (IS_DEV) return; // dev : réseau direct, zéro interception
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

/* ===== Push web (DEC-082) ===== */
self.addEventListener("push", (event) => {
  let data = { title: "DeckLab", link: "/" };
  try {
    data = { ...data, ...event.data.json() };
  } catch (e) {
    /* charge non JSON : titre par défaut */
  }
  event.waitUntil(
    self.registration.showNotification("DeckLab", {
      body: data.title,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: { link: data.link },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const win of wins) {
        if ("focus" in win) {
          win.navigate(link);
          return win.focus();
        }
      }
      return clients.openWindow(link);
    })
  );
});
