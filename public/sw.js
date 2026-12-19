const CACHE_NAME = "jeb2027-pwa-v2";
const PRECACHE_URLS = [
  "/j-y-serai",
  "/brand/ensbba-placeholder.svg",
  "/brand/bsfe-placeholder.svg",
  "/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => undefined),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/brand/") ||
    url.pathname === "/icon.svg";

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(request, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  const isOfflineRoute =
    url.pathname === "/j-y-serai" ||
    url.pathname === "/admin/scan" ||
    url.pathname === "/programme";

  if (isOfflineRoute || request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          // Ne jamais mettre en cache une redirection vers /admin/login
          if (res.ok && !res.redirected && isOfflineRoute) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(request)
            .then(
              (cached) =>
                cached ||
                (url.pathname === "/admin/scan"
                  ? caches.match("/admin/scan")
                  : caches.match("/j-y-serai")),
            ),
        ),
    );
  }
});
