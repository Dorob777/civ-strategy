/* 오프라인 실행. 빌드할 때 vite.config.ts가 이름과 파일 목록을 채운다 */
const PREFIX = `civ-${self.registration.scope}-`; // 같은 주소에 시험판을 따로 올려도 서로 지우지 않는다
const CACHE = PREFIX + __CACHE__;
const FILES = __FILES__;

// 새 버전은 게임을 완전히 닫았다 열 때 적용된다. 플레이 중에 파일이 섞이지 않는다
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  // 한꺼번에 받으면 하나만 끊겨도 모두 취소된다. 몇 개씩 받고, 끊기면 다시 받고, 지난번에 받아 둔 것은 건너뛴다
  const left = [...FILES], get = async (f, tries) => {
    try { if (!await c.match(f, { ignoreVary: true })) await c.add(new Request(f, { cache: 'reload' })); }
    catch (error) {
      if (!tries) throw error;
      await new Promise(done => setTimeout(done, 1000));
      await get(f, tries - 1);
    }
  };
  await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) await get(left.shift(), 4); }));
})));

// 같은 주소에 있는 다른 게임의 캐시는 건드리지 않는다
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? 'index.html' : e.request;
  // 서버가 Vary: Origin을 붙이면 담아 둔 파일도 못 찾으므로 무시한다
  e.respondWith(caches.open(CACHE).then(c => c.match(key, { ignoreVary: true })).then(hit => hit || fetch(e.request)));
});
