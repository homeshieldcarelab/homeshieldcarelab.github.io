/* =========================================================================
   홈쉴드케어랩 웹앱 서비스워커 (sw.js)
   -------------------------------------------------------------------------
   - HTML·CSS·JS·사진·아이콘 같은 '앱 껍데기'만 오프라인 캐시에 저장 → 지하철·엘리베이터에서도 앱이 바로 열림
   - MP4 쇼츠 영상은 용량이 커서 캐시에서 제외 (열 때마다 네트워크에서 재생)
   - blog-posts.js (네이버 블로그 최신 글) 는 하루 1회 자동 갱신되므로 '네트워크 우선'으로 받아
     항상 최신 글을 보여 주고, 오프라인일 때만 캐시를 사용합니다.
   - 앱을 수정해서 새로 배포할 때는 아래 CACHE_NAME 의 v1 → v2 로 숫자만 올리면
     방문자 브라우저의 옛 캐시가 자동으로 정리됩니다.
   ========================================================================= */

const CACHE_NAME = 'homeshield-webapp-shell-v4';

const SHELL_FILES = [
  './',
  './index.html',
  './data.js?v=4',
  './blog-posts.js',
  './manifest.json',
  './assets/icon-192.png?v=2',
  './assets/icon-512.png?v=2',
  './assets/icon-maskable-512.png?v=2',
  './assets/apple-touch-icon.png?v=2',
  './assets/brand-mark-source.jpg',
  './assets/brand-logo-wordmark.png',
  './assets/og-image.jpg',
  './assets/wangsimni-thumbnail.jpg',
  './assets/shorts-wangsimni-poster.jpg',
  './assets/insulation-comparison-card.jpg',
  './assets/insulation-shorts-poster.jpg',
  './assets/photo_01.jpg',
  './assets/photo_02.jpg',
  './assets/photo_03.jpg',
  './assets/photo_04.jpg',
  './assets/photo_05.jpg',
  './assets/photo_06.jpg',
  './assets/photo_07.jpg',
  './assets/photo_08.jpg',
  './assets/photo_09.jpg',
  './assets/ref-isopink.jpg',
  './assets/ref-eboard.jpg',
  './assets/ref-occppboard.jpg',
  './assets/clip_gwanak.jpg',
  './assets/clip_guri.jpg',
  './assets/clip_suwon.jpg',
  './assets/clip_bucheon.jpg',
  './assets/icheon-thumbnail.jpg',
  './assets/icheon-cover.jpg',
  './assets/shorts-icheon-poster.jpg',
  './assets/icheon-01.jpg',
  './assets/icheon-02.jpg',
  './assets/icheon-03.jpg',
  './assets/icheon-04.jpg',
  './assets/icheon-05.jpg',
  './assets/icheon-06.jpg',
  './assets/icheon-07.jpg',
  './assets/icheon-08.jpg',
  './assets/icheon-09.jpg',
  './assets/icheon-10.jpg',
  './assets/icheon-11.jpg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(SHELL_FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys.filter(function (key) { return key !== CACHE_NAME; })
              .map(function (key) { return caches.delete(key); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  // 다른 도메인(웹폰트 CDN, 상담 접수 서버 등) 요청은 서비스워커가 건드리지 않음
  if (url.origin !== self.location.origin) return;

  // MP4 쇼츠 영상은 캐시 제외 (용량 절약, 브라우저의 구간(Range) 요청 그대로 통과)
  if (/\.mp4(\?.*)?$/i.test(url.pathname) || req.headers.has('range')) return;

  // 페이지 이동: 네트워크 우선 → 오프라인이면 캐시된 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put('./index.html', copy); });
          return res;
        })
        .catch(function () {
          return caches.match('./index.html').then(function (r) { return r || caches.match('./'); });
        })
    );
    return;
  }

  // 블로그 최신 글(blog-posts.js): 네트워크 우선 → 실패하면 캐시 (하루 1회 자동 갱신 반영)
  if (/\/blog-posts\.js(\?.*)?$/i.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(function (cache) { cache.put('./blog-posts.js', copy); });
          }
          return res;
        })
        .catch(function () { return caches.match('./blog-posts.js'); })
    );
    return;
  }

  // 그 외 같은 도메인 정적 파일: 캐시 우선 → 없으면 네트워크 후 캐시에 저장
  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
