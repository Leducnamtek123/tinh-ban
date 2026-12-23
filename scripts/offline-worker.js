// The build injects the list of public, static assets. Never cache requests
// with user input, API replies, or React navigation payloads.
const prefix = "tinh-ban:360:";
const cacheName = prefix + build;
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(cacheName).then((cache) => cache.addAll([...pages, ...files])),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (
    req.method !== "GET" ||
    url.origin !== location.origin ||
    req.headers.has("rsc")
  )
    return;
  const page = req.mode === "navigate" && pages.includes(url.pathname);
  if (!page && !files.includes(url.pathname)) return;
  event.respondWith(
    (async () => {
      try {
        return await fetch(req);
      } catch {
        const cache = await caches.open(cacheName);
        return (await cache.match(url.pathname)) || Response.error();
      }
    })(),
  );
});
