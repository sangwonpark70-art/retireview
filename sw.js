// 은퇴재정미리보기 서비스 워커 — scope /retireview/ 한정(같은 도메인의 다른 도구와 섞이지 않게)
// 아래 판 자리표시는 빌드가 VERSION.txt 값으로 바꾼다. 판이 바뀌면 캐시 이름이 바뀌어 옛 캐시를 지운다.
const CACHE = 'retireview-v0.3.4';
const FILES = ['./', './index.html', './manifest.webmanifest', './favicon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('retireview-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/retireview/')) return;   // 글꼴 등 외부·다른 도구 요청은 손대지 않음
  if (req.mode === 'navigate') {
    // 화면은 네트워크 우선: 새 판이 바로 보이고, 끊겼을 때만 캐시
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
