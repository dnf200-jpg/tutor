// 오프라인에서도 열리게 하는 서비스 워커. 온라인이면 항상 새 파일을 받고, 끊겼을 때만 저장해 둔 파일을 써요.
// 같은 주소(도메인)에 다른 앱이 있을 수 있어서, 이 앱이 만든 저장분(이름이 P로 시작)만 정리해요.
const P = "tutor@", C = P + "202612111313";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "privacy.html"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(P) && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // 서버가 오류 쪽(점검 중, 일시 정지 등)을 주면 그것을 저장하지 않고, 저장해 둔 파일을 대신 써요.
  // 주소가 다른 곳으로 넘어가는 응답(opaqueredirect)은 브라우저가 따라가도록 그대로 돌려줘요.
  e.respondWith(fetch(e.request).then(r => { if (r.type === "opaqueredirect") return r; if (!r.ok) throw 0; const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("index.html"))));
});
