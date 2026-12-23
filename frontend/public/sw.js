const CACHE_VERSION = "ai-tutor-studio-v2";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const DATA_CACHE = `${CACHE_VERSION}-data`;

// Core app shell + 96 bundled sign SVGs (inside bundle.js) + CBSE metadata
const APP_SHELL_ASSETS = [
  "/",
  "/index.html",
  "/bundle.js",
  "/bundle.css",
  "/utilities.css",
  "/manifest.json",
  "/icon.svg"
];

const CURRICULUM_PRECACHE_URLS = [
  "/api/curriculum/topics",
  "/api/learners",
  "/api/health"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      await shellCache.addAll(APP_SHELL_ASSETS);

      const dataCache = await caches.open(DATA_CACHE);
      await Promise.allSettled(
        CURRICULUM_PRECACHE_URLS.map(async (url) => {
          try {
            const resp = await fetch(url);
            if (resp && resp.ok) {
              await dataCache.put(url, resp.clone());
            }
          } catch (_) {
            // Ignore precache network error during offline install
          }
        })
      );

      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => !key.startsWith(CACHE_VERSION))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // Skip MediaPipe external WASM/model CDN scripts so live webcam updates cleanly when online
  if (url.origin !== self.location.origin) {
    if (url.hostname === "cdn.tailwindcss.com") {
      event.respondWith(cacheFirstWithRefresh(request, SHELL_CACHE));
    }
    return;
  }

  // API GET routes: Network-first with offline cache fallback
  if (url.pathname.startsWith("/studio/")) return;
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirstApi(request));
    return;
  }

  // Navigation requests: serve cached index.html offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((resp) => {
          if (resp && resp.ok) {
            const clone = resp.clone();
            caches.open(SHELL_CACHE).then((c) => c.put("/index.html", clone));
          }
          return resp;
        })
        .catch(async () => {
          const cached = await caches.match("/index.html");
          return cached || caches.match("/");
        })
    );
    return;
  }

  // Static app shell assets (bundle.js, bundle.css, manifest.json, icon.svg)
  event.respondWith(cacheFirstWithRefresh(request, SHELL_CACHE));
});

async function networkFirstApi(request) {
  const cache = await caches.open(DATA_CACHE);
  try {
    const networkResp = await fetch(request);
    if (networkResp && networkResp.ok) {
      await cache.put(request, networkResp.clone());
    }
    return networkResp;
  } catch (_) {
    const cached = await cache.match(request);
    if (cached) return cached;
    return new Response(
      JSON.stringify({
        offline: true,
        error: "Offline and no cached API response available"
      }),
      {
        status: 503,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}

async function cacheFirstWithRefresh(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((resp) => {
      if (resp && resp.ok) {
        cache.put(request, resp.clone());
      }
      return resp;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }
  const networkResp = await networkPromise;
  if (networkResp) {
    return networkResp;
  }
  return new Response("", { status: 504, statusText: "Offline" });
}
