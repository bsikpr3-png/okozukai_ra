// 電波がなくても画面を開けるように、画面の部品だけをためておく（記録は Firestore が別にためる）
const BOX = "otoshidama-8";
const PARTS = ["./", "index.html", "config.js", "store.js", "mihon.js", "grow.js", "lib/firebase-app.js", "lib/firebase-auth.js", "lib/firebase-firestore.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(BOX).then(c => c.addAll(PARTS.map(p => new Request(p, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("otoshidama-") && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const ours = u.href.startsWith(self.registration.scope), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== "GET" || !(ours || font)) return; // Firebase との通信には触らない
  e.respondWith(fetch(e.request, ours ? { cache: "no-cache" } : {}).then(r => {
    if (r.ok || r.type === "opaque") { const copy = r.clone(); e.waitUntil(caches.open(BOX).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: ours })) || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error())));
});
