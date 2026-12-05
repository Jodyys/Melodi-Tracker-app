const CACHE_NAME = "melodi-static-v5";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll([
          "/manifest.json",
          "/icons/icon-192.png?v=5",
          "/icons/icon-512.png?v=5",
        ])
      )
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Cache-first for mascot images & icons
  if (
    url.pathname.startsWith("/mascots/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      caches.match(request, { cacheName: CACHE_NAME }).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // Network-first for HTML & Next.js chunks so updates appear immediately
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});
