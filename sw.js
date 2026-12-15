/* Lesson 360° – bộ nhớ đệm cho tệp tĩnh có mã phiên bản (…?v=<mã nội dung>): mỗi phiên bản không bao giờ đổi,
   nên lấy ngay từ máy thay vì hỏi lại GitHub Pages mỗi lần chuyển trang (~35 tệp mã/trang).
   Trang HTML, dữ liệu, Firebase và mọi địa chỉ khác vẫn đi thẳng ra mạng như cũ.
   Muốn gỡ: mở bất kỳ trang nào với ?nosw=1. */
const C = "l360-static-v1";
const MAX = 400;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k !== C) await caches.delete(k);
      await self.clients.claim();
    })()
  )
);
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin || !/(^|[?&])v=[0-9a-f]{6,}(&|$)/.test(url.search.slice(1))) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(C);
      const hit = await c.match(r.url);
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok && res.type === "basic" && res.status === 200)
        c.put(r.url, res.clone())
          .then(() => c.keys())
          .then((ks) => Promise.all(ks.slice(0, Math.max(0, ks.length - MAX)).map((k) => c.delete(k))))
          .catch(() => {});
      return res;
    })()
  );
});
