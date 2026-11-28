/* 블록 수학 왕국 — 오프라인 캐시
   deploy.ps1이 배포할 때마다 VERSION을 자동으로 바꿉니다. */
const VERSION = '20261128-2317';
const CACHE = 'block-math-' + VERSION;
const CORE = [
  './', './index.html', './manifest.json', './css/style.css',
  './js/core.js', './js/art.js', './js/problems.js', './js/rewards.js', './js/quiz.js', './js/screens.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('block-math-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

  // 구글 글꼴: 캐시에 있으면 그대로 사용
  if (font) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // 이 앱의 파일: 인터넷이 되면 항상 최신 파일(페이지와 스크립트 버전이 섞이지 않게), 안 되면 저장해 둔 파일
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
        return res;
      })
      .catch(() => caches.match(key, {ignoreSearch: true}))
  );
});
