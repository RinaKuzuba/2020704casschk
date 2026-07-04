/* カセット照合チェッカー Service Worker
   - 全アセットを事前キャッシュ（初回ロード後はオフラインでも動作）
   - 更新手順: index.html の APP_VERSION と下の CACHE 名を同時に変える
     → 次回オンライン時に新キャッシュへ入れ替わる */
const CACHE = "casschk-v2.0.0";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./vendor/qrcode.mjs",
  "./vendor/zxing/reader/index.js",
  "./vendor/zxing/core-C2hxqLt7.js",
  "./vendor/zxing/zxing_reader.wasm"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // 同一オリジンのみ扱う
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
