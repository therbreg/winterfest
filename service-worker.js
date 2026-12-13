const CACHE_PREFIX = "winterfest-app-";
const CACHE_NAME = `${CACHE_PREFIX}v26`;
const APP_SHELL = [
  "./",
  "./index.html",
  "./ausstattung.html",
  "./data/beverages.json",
  "./manifest.webmanifest",
  "./pwa.css",
  "./pwa.js",
  "./icons/icon.svg",
  "./icons/app-icon-180-v3.png",
  "./icons/app-icon-192-v3.png",
  "./icons/app-icon-512-v3.png",
  "./icons/app-icon-maskable-512-v3.png",
  "./icons/winterfest-logo-2026.png",
  "./js/current-procurement-plan.mjs",
  "./js/winter-update.mjs",
  "./js/winter-audit.mjs",
  "./js/calendar.mjs",
  "./js/project-plan.mjs",
  "./js/task-links.mjs",
  "./js/task-panel.mjs",
  "./styles/task-panel.css",
  "./styles/work.css",
  "./js/festival.mjs",
  "./js/work-plan.mjs",
  "./js/work-ui.mjs",
  "./js/project-review.mjs",
  "./js/migration-policy.mjs",
  "./styles/codex.css",
  "./js/hub-model.mjs",
  "./js/grounds-plan.mjs",
  "./js/event-plan.mjs",
  "./js/food-plan.mjs",
  "./js/food-ui.mjs",
  "./js/hub-ui.mjs",
  "./js/equipment-bridge.js"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    return (await cache.match(request, { ignoreSearch: true }))
      || (await cache.match("./index.html"));
  }
}

async function cacheFirstWithRefresh(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const refresh = fetch(request)
    .then(response => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return cached || (await refresh) || new Response("Offline", { status: 503, statusText: "Offline" });
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate" || url.pathname.endsWith(".html")) {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(cacheFirstWithRefresh(request));
});
