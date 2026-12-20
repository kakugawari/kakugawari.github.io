/*
 * sw.js — ホーム画面から開いたとき、ネットにつながらなくても開けるようにする。
 * ★ アプリごとに書き換えない。名前と版は app.config.js、取っておくファイルの一覧は
 *   公開のとき build-site.js が precache.js に書き出す (手で並べなくてよい)。
 *
 * - つながっていれば毎回 最新を取りにいき、つながらないときだけ取っておいた物を出す
 *   (キャッシュ優先にすると「直したのに古い画面が出る」。CLAUDE.md の落とし穴)
 * - 消す古いキャッシュは、このアプリのぶんだけ。kakugawari のアプリは全部 同じ住所なので、
 *   名前を見ずに全部消すと、ほかのアプリのオフライン用の控えまで消える
 */
importScripts('./app.config.js');
self.PRECACHE = null;
try { importScripts('./precache.js'); } catch (e) { /* 手もとで動かすときは無い */ }

const PREFIX = 'kakugawari-' + self.APP.id + '-';
const CACHE = PREFIX + self.APP.build;
const FILES = self.PRECACHE || ['./', './index.html'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // このアプリのフォルダの外 (となりのアプリ) は扱わない
  const scope = new URL(self.registration.scope);
  if (!url.pathname.startsWith(scope.pathname)) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: true, cacheName: CACHE })
        || (req.mode === 'navigate' ? await caches.match('./index.html', { cacheName: CACHE }) || await caches.match('./', { cacheName: CACHE }) : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
