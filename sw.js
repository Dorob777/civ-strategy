/* 오프라인 실행. 빌드할 때 vite.config.ts가 이름과 파일 목록을 채운다 */
const PREFIX = `civ-${self.registration.scope}-`; // 같은 주소에 시험판을 따로 올려도 서로 지우지 않는다
const CACHE = PREFIX + "f0ce8be6fac1";
const FILES = ["index.html","assets/index-2z2NVTQM.js","assets/index-TH8iHOnz.css","a-angel-f.webp","a-angel-m.webp","a-beast-f.webp","a-beast-m.webp","a-darkelf-f.webp","a-darkelf-m.webp","a-demon-f.webp","a-demon-m.webp","a-dragon-f.webp","a-dragon-m.webp","a-dwarf-f.webp","a-dwarf-m.webp","a-elf-f.webp","a-elf-m.webp","a-human-f.webp","a-human-m.webp","a-m-boar.webp","a-m-boss1.webp","a-m-boss10.webp","a-m-boss2.webp","a-m-boss3.webp","a-m-boss4.webp","a-m-boss5.webp","a-m-boss6.webp","a-m-boss7.webp","a-m-boss8.webp","a-m-boss9.webp","a-m-goblin.webp","a-m-golem.webp","a-m-minotaur.webp","a-m-salamander.webp","a-m-skeleton.webp","a-m-slime.webp","a-m-spider.webp","a-m-troll.webp","a-m-wolf.webp","a-orc-f.webp","a-orc-m.webp","a-undead-f.webp","a-undead-m.webp","b-archery-bronze.webp","b-archery.webp","b-barracks-bronze.webp","b-barracks-primitive.webp","b-barracks.webp","b-build-bronze.webp","b-build-primitive.webp","b-build.webp","b-castle.webp","b-farm-bronze.webp","b-farm-primitive.webp","b-farm.webp","b-forest.webp","b-hospital-bronze.webp","b-hospital-primitive.webp","b-hospital.webp","b-house-bronze.webp","b-house-primitive.webp","b-house.webp","b-lab-bronze.webp","b-lab-primitive.webp","b-lab.webp","b-lumber-bronze.webp","b-lumber-primitive.webp","b-lumber.webp","b-market-bronze.webp","b-market-primitive.webp","b-market.webp","b-mine-bronze.webp","b-mine.webp","b-quarry.webp","b-shop-bronze.webp","b-shop-primitive.webp","b-shop.webp","b-smithy-bronze.webp","b-smithy-primitive.webp","b-smithy.webp","b-stable-bronze.webp","b-stable.webp","b-tavern-bronze.webp","b-tavern-primitive.webp","b-tavern.webp","b-warehouse-bronze.webp","b-warehouse-primitive.webp","b-warehouse.webp","b-workshop-bronze.webp","b-workshop.webp","bg-canyon.jpg","bg-desert.jpg","bg-forest.jpg","bg-ice.jpg","bg-lava.jpg","bg-meadow.jpg","bg-siege-angel.jpg","bg-siege-beast.jpg","bg-siege-darkelf.jpg","bg-siege-demon.jpg","bg-siege-dragon.jpg","bg-siege-dwarf.jpg","bg-siege-elf.jpg","bg-siege-human.jpg","bg-siege-orc.jpg","bg-siege-undead.jpg","bg-snow.jpg","bg-swamp.jpg","c-angel-bronze.webp","c-angel-primitive.webp","c-angel.webp","c-beast-bronze.webp","c-beast-primitive.webp","c-beast.webp","c-darkelf-bronze.webp","c-darkelf-primitive.webp","c-darkelf.webp","c-demon-bronze.webp","c-demon-primitive.webp","c-demon.webp","c-dragon-bronze.webp","c-dragon-primitive.webp","c-dragon.webp","c-dwarf-bronze.webp","c-dwarf-primitive.webp","c-dwarf.webp","c-elf-bronze.webp","c-elf-primitive.webp","c-elf.webp","c-human-bronze.webp","c-human-primitive.webp","c-human.webp","c-orc-bronze.webp","c-orc-primitive.webp","c-orc.webp","c-undead-bronze.webp","c-undead-primitive.webp","c-undead.webp","h-angel-f.webp","h-angel-m.webp","h-beast-f.webp","h-beast-m.webp","h-darkelf-f.webp","h-darkelf-m.webp","h-demon-f.webp","h-demon-m.webp","h-dragon-f.webp","h-dragon-m.webp","h-dwarf-f.webp","h-dwarf-m.webp","h-elf-f.webp","h-elf-m.webp","h-human-f.webp","h-human-m.webp","h-orc-f.webp","h-orc-m.webp","h-undead-f.webp","h-undead-m.webp","i-amulet.webp","i-armor.webp","i-boots.webp","i-chest.webp","i-gold.webp","i-helm.webp","i-ore.webp","i-ring.webp","icon.png","m-boar.webp","m-boss1.webp","m-boss10.webp","m-boss2.webp","m-boss3.webp","m-boss4.webp","m-boss5.webp","m-boss6.webp","m-boss7.webp","m-boss8.webp","m-boss9.webp","m-goblin.webp","m-golem.webp","m-minotaur.webp","m-salamander.webp","m-skeleton.webp","m-slime.webp","m-spider.webp","m-troll.webp","m-wolf.webp","manifest.webmanifest","map.jpg","t-canyon.jpg","t-desert.jpg","t-forest.jpg","t-ice.jpg","t-lava.jpg","t-meadow.jpg","t-snow.jpg","t-swamp.jpg","v-angel-1.webp","v-angel-2.webp","v-angel-3.webp","v-angel-4.webp","v-angel-5.webp","v-angel-6.webp","v-beast-1.webp","v-beast-2.webp","v-beast-3.webp","v-beast-4.webp","v-beast-5.webp","v-beast-6.webp","v-darkelf-1.webp","v-darkelf-2.webp","v-darkelf-3.webp","v-darkelf-4.webp","v-darkelf-5.webp","v-darkelf-6.webp","v-demon-1.webp","v-demon-2.webp","v-demon-3.webp","v-demon-4.webp","v-demon-5.webp","v-demon-6.webp","v-dragon-1.webp","v-dragon-2.webp","v-dragon-3.webp","v-dragon-4.webp","v-dragon-5.webp","v-dragon-6.webp","v-dwarf-1.webp","v-dwarf-2.webp","v-dwarf-3.webp","v-dwarf-4.webp","v-dwarf-5.webp","v-dwarf-6.webp","v-elf-1.webp","v-elf-2.webp","v-elf-3.webp","v-elf-4.webp","v-elf-5.webp","v-elf-6.webp","v-human-1.webp","v-human-2.webp","v-human-3.webp","v-human-4.webp","v-human-5.webp","v-human-6.webp","v-orc-1.webp","v-orc-2.webp","v-orc-3.webp","v-orc-4.webp","v-orc-5.webp","v-orc-6.webp","v-undead-1.webp","v-undead-2.webp","v-undead-3.webp","v-undead-4.webp","v-undead-5.webp","v-undead-6.webp","vg-angel.jpg","vg-beast.jpg","vg-darkelf.jpg","vg-demon.jpg","vg-dragon.jpg","vg-dwarf.jpg","vg-elf.jpg","vg-human.jpg","vg-orc.jpg","vg-undead.jpg","w-axe.webp","w-blade.webp","w-bow.webp","w-crossbow.webp","w-mace.webp","w-mage.webp","w-spear.webp","w-sword.webp","w-warlock.webp"];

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
