/* CHEER FAMILY AI OFFICE — GitHub Pages 설치형(PWA) 서비스워커
   앱 껍데기(HTML·CSS·JS·아이콘·화면용 스냅샷)만 이 기기에 담아 두고,
   구글 드라이브·캘린더처럼 바깥으로 나가는 요청은 손대지 않는다. */
var CACHE = 'cheerking-office-20261217-0444';
var ASSETS = [
  './',
  './index.html',
  './office.css?v=20261217-0444',
  './ops.css?v=20261217-0444',
  './pwa.css?v=20261217-0444',
  './scene.js?v=20261217-0444',
  './ops.js?v=20261217-0444',
  './pwa-static.js?v=20261217-0444',
  './app.js?v=20261217-0444',
  './manifest.json?v=20261217-0444',
  './data/load.json',
  './data/load.js',
  './data/meeting.json',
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

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;    /* 구글 등 바깥 요청은 그대로 */
  if (url.pathname.indexOf('/api/') !== -1) return;  /* 서버가 없는 앱이지만, 있으면 그대로 */

  /* 화면용 데이터는 늘 새것 우선 (온라인일 때) — 배포 직후 옛 화면이 남지 않게 */
  if (url.pathname.indexOf('/data/') !== -1) {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  /* 껍데기는 캐시 먼저(빠른 실행), 뒤에서 조용히 새 판으로 바꿔 둔다 */
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
      if (hit) { net.catch(function () {}); return hit; }
      return net.catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
