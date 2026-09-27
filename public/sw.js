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
  // درخواست‌های غیر GET (مثل آپلود صدا با POST) را مستقیم به شبکه بده
  // تا بدنه‌ی streamed آنها توسط سرویس‌ورکر دوباره fetch نشود و خطای متناوب ندهد.
  if (event.request.method !== "GET") {
    return;
  }

  // Simple passthrough (this is enough)
  event.respondWith(fetch(event.request));
});
