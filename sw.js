// Mașină: deschidere fără internet (pagina, iconița, Firebase și hub-auth.js)
const C = "masina-v1";
const FIRE = "https://www.gstatic.com/firebasejs/10.12.2/";
const ASSETS = ["./", "index.html", "masina-192.png", "/hub/hub-auth.js",
  FIRE + "firebase-app-compat.js", FIRE + "firebase-firestore-compat.js", FIRE + "firebase-auth-compat.js"];

self.addEventListener("install", e => e.waitUntil(
  caches.open(C).then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Întâi internetul (versiunea nouă), iar fără internet copia salvată
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  const ours = u.origin === location.origin || r.url.startsWith(FIRE);
  if (r.method !== "GET" || !ours) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok || res.type === "opaque") { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.open(C).then(c => c.match(r, { ignoreSearch: true })
    .then(m => m || (r.mode === "navigate" ? c.match("index.html") : Response.error())))));
});
