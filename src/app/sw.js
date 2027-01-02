/* 오프라인 실행. 빌드할 때 vite.config.ts가 이름과 파일 목록을 채운다 */
const PREFIX = `civ-${self.registration.scope}-`; // 같은 주소에 시험판을 따로 올려도 서로 지우지 않는다
const CACHE = PREFIX + __CACHE__;
const FILES = __FILES__; // [이름, 내용의 SHA-256]

const sha = async r => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer())), b => b.toString(16).padStart(2, '0')).join('');

// 새 버전은 게임을 완전히 닫았다 열거나 '새 버전으로 바꾸기'를 누를 때 적용된다. 플레이 중에 파일이 섞이지 않는다
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  // 한꺼번에 받으면 하나만 끊겨도 모두 취소된다. 몇 개씩 받고, 끊기면 다시 받고, 지난번에 받아 둔 것은 건너뛴다
  // 내용이 그대로인 파일은 옛 버전의 것을 옮겨 담아 바뀐 것만 받는다
  const old = await Promise.all((await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.open(k)));
  const left = [...FILES], get = async ([f, hash], tries) => {
    try {
      if (await c.match(f, { ignoreVary: true })) return;
      for (const o of old) { const had = await o.match(f, { ignoreVary: true }); if (had && await sha(had.clone()) === hash) return await c.put(f, had); }
      const now = await fetch(new Request(f, { cache: 'reload' }));
      if (!now.ok || await sha(now.clone()) !== hash) throw new Error(`${f}: 아직 새 파일이 아닙니다`); // 올리는 중에 받은 옛 파일을 새 버전에 섞지 않는다
      await c.put(f, now);
    }
    catch (error) {
      if (!tries) throw error;
      await new Promise(done => setTimeout(done, 1000));
      await get([f, hash], tries - 1);
    }
  };
  await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) await get(left.shift(), 4); }));
})));

self.addEventListener('message', e => { if (e.data === 'go') e.waitUntil(self.skipWaiting()); });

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
