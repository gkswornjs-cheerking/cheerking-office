/* CHEER FAMILY AI OFFICE — GitHub Pages 설치형(PWA) 서비스워커
   앱 껍데기(HTML·CSS·JS·아이콘·화면용 스냅샷)만 이 기기에 담아 두고,
   구글 드라이브·캘린더처럼 바깥으로 나가는 요청은 손대지 않는다.
   ● 모든 같은 출처 요청은 '네트워크 우선' — 온라인이면 늘 새 배포를 바로 받고,
     끊겼을 때만 캐시로 연다 (standalone PWA 에서도 새 배포가 즉시 반영). */
var CACHE = 'cheerking-office-v4';
var ASSETS = [
  './',
  './index.html',
  './office.css?v=20270102-0214',
  './showtime.css?v=20270102-0214',
  './ops.css?v=20270102-0214',
  './pwa.css?v=20270102-0214',
  './renew.css?v=20270102-0214',
  './scene.js?v=20270102-0214',
  './ops.js?v=20270102-0214',
  './queue.js?v=20270102-0214',
  './renew.js?v=20270102-0214',
  './pwa-static.js?v=20270102-0214',
  './app.js?v=20270102-0214',
  './showtime.js?v=20270102-0214',
  './manifest.json?v=20270102-0214',
  './data/load.json',
  './data/load.js',
  './data/meeting.json',
  './data/state.js?v=20270102-0214',
  './data/state.json',
  './data/queue.json',
  './data/board.json',
  './logo-cheerking-2026.jpg',
  './logo-ck-emblem.jpg',
  './logo-cheerking-word.jpg',
  './ceo-doll.png',
  './ceo-avatar.jpg',
  './assets/director/example_captains13.webp',
  './assets/director/example_mascot3.webp',
  './assets/director/example_mv10.webp',
  './assets/director/example_hero3.webp',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* 한 파일이 없어도 설치가 통째로 죽지 않게 하나씩 담는다 */
      return Promise.all(ASSETS.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE;
      }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  if (e && e.data === 'SKIP_WAITING' && self.skipWaiting) self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;    /* 구글 등 바깥 요청은 그대로 */
  if (url.pathname.indexOf('/api/') !== -1) return;  /* 서버가 없는 앱이지만, 있으면 그대로 */

  /* 같은 출처 GET 은 모두 네트워크 우선 — 받으면 캐시에 갈아 놓고, 실패하면 캐시로 */
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return hit;
      });
    })
  );
});
