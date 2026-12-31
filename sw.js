/* 오프라인 실행. 빌드할 때 vite.config.ts가 이름과 파일 목록을 채운다 */
const PREFIX = `civ-${self.registration.scope}-`; // 같은 주소에 시험판을 따로 올려도 서로 지우지 않는다
const CACHE = PREFIX + "462283a922a6";
const FILES = ["index.html","assets/index-kR_s9C1b.js","assets/index-B0O0JKj_.css","a-angel-f.webp","a-angel-m.webp","a-beast-f.webp","a-beast-m.webp","a-darkelf-f.webp","a-darkelf-m.webp","a-demon-f.webp","a-demon-m.webp","a-dragon-f.webp","a-dragon-m.webp","a-dwarf-f.webp","a-dwarf-m.webp","a-elf-f.webp","a-elf-m.webp","a-human-f.webp","a-human-m.webp","a-m-boar.webp","a-m-boss1.webp","a-m-boss10.webp","a-m-boss2.webp","a-m-boss3.webp","a-m-boss4.webp","a-m-boss5.webp","a-m-boss6.webp","a-m-boss7.webp","a-m-boss8.webp","a-m-boss9.webp","a-m-goblin.webp","a-m-golem.webp","a-m-minotaur.webp","a-m-salamander.webp","a-m-skeleton.webp","a-m-slime.webp","a-m-spider.webp","a-m-troll.webp","a-m-wolf.webp","a-orc-f.webp","a-orc-m.webp","a-undead-f.webp","a-undead-m.webp","b-archery.webp","b-barracks.webp","b-build.webp","b-castle.webp","b-farm.webp","b-forest.webp","b-hospital.webp","b-house.webp","b-lab.webp","b-lumber.webp","b-market.webp","b-mine.webp","b-quarry.webp","b-shop.webp","b-smithy.webp","b-stable.webp","b-tavern.webp","b-warehouse.webp","b-workshop.webp","bg-canyon.jpg","bg-desert.jpg","bg-forest.jpg","bg-ice.jpg","bg-lava.jpg","bg-meadow.jpg","bg-siege-angel.jpg","bg-siege-beast.jpg","bg-siege-darkelf.jpg","bg-siege-demon.jpg","bg-siege-dragon.jpg","bg-siege-dwarf.jpg","bg-siege-elf.jpg","bg-siege-human.jpg","bg-siege-orc.jpg","bg-siege-undead.jpg","bg-snow.jpg","bg-swamp.jpg","c-angel.webp","c-beast.webp","c-darkelf.webp","c-demon.webp","c-dragon.webp","c-dwarf.webp","c-elf.webp","c-human.webp","c-orc.webp","c-undead.webp","h-angel-f.webp","h-angel-m.webp","h-beast-f.webp","h-beast-m.webp","h-darkelf-f.webp","h-darkelf-m.webp","h-demon-f.webp","h-demon-m.webp","h-dragon-f.webp","h-dragon-m.webp","h-dwarf-f.webp","h-dwarf-m.webp","h-elf-f.webp","h-elf-m.webp","h-human-f.webp","h-human-m.webp","h-orc-f.webp","h-orc-m.webp","h-undead-f.webp","h-undead-m.webp","i-amulet.webp","i-armor.webp","i-boots.webp","i-chest.webp","i-gold.webp","i-helm.webp","i-ore.webp","i-ring.webp","icon.png","m-boar.webp","m-boss1.webp","m-boss10.webp","m-boss2.webp","m-boss3.webp","m-boss4.webp","m-boss5.webp","m-boss6.webp","m-boss7.webp","m-boss8.webp","m-boss9.webp","m-goblin.webp","m-golem.webp","m-minotaur.webp","m-salamander.webp","m-skeleton.webp","m-slime.webp","m-spider.webp","m-troll.webp","m-wolf.webp","manifest.webmanifest","map.jpg","t-canyon.jpg","t-desert.jpg","t-forest.jpg","t-ice.jpg","t-lava.jpg","t-meadow.jpg","t-snow.jpg","t-swamp.jpg","w-axe.webp","w-blade.webp","w-bow.webp","w-crossbow.webp","w-mace.webp","w-mage.webp","w-spear.webp","w-sword.webp","w-warlock.webp"];

// 새 버전은 게임을 완전히 닫았다 열 때 적용된다. 플레이 중에 파일이 섞이지 않는다
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
));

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
