/* 文具小帳 Service Worker：兩個頁面（文具帳 index.html、逛展 expo.html）都能離線開啟。改版時把 VERSION +1 */
const VERSION = 'bunguchou-v2';
const SHELL = ['./', './index.html', './expo.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    // 頁面：有網路抓最新版，沒網路用快取
    const key = url.pathname.endsWith('expo.html') ? './expo.html' : './index.html';
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(key, cp)); return r; })
      .catch(() => caches.match(key)));
    return;
  }
  // 其他（圖示、字型）：快取優先，背景更新
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
