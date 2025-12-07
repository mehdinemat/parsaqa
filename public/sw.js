self.addEventListener("install", (event) => {
  console.log("SW installed");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("SW activated");
  event.waitUntil(clients.claim());
});

// IMPORTANT: Without fetch handler = NO INSTALL APP
self.addEventListener("fetch", (event) => {
  // Simple passthrough (this is enough)
  event.respondWith(fetch(event.request));
});
