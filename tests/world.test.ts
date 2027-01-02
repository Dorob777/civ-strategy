/* 넓은 세계: 몬스터, 연합 사냥, 장비, 다른 성과의 외교와 점령, 함께 쓰는 자원 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as REAL } from '../src/content/index.ts';
import { nextRandom, resolveBattle } from '../src/core/battle.ts';
import { checkContent, type Content } from '../src/core/content.ts';
import { heroPower } from '../src/core/hero.ts';
import { enhanceStep, gearSum, itemPower, optionMax, rollItem, sellPrice, type OwnedItem } from '../src/core/item.ts';
import { realmIncome, realmLevel, realmTroops } from '../src/core/realm.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { allied, armsOf, armyAt, bag, cityStats, execute, gear, headcount, leagueIncome, isNight, levelOf, marchTime, placeName, position, powers, rallyBlock, realm, researchBlock, respawnIn, siege, resting, runClosed, SCHEMA, stock, sunPower, tick, tradeGoods, untilTurn, troopCap, winChance, type Command, type FoeState, type GameState, type March } from '../src/core/sim.ts';
import { CONTENT as OLD, put, newGame } from './help.ts';

/** 다른 시험에 끼어들지 않게, 들판에 나오는 부대는 WILD로 하는 시험에서만 본다 */
const C: Content = { ...REAL, buildings: REAL.buildings.map(b => b.id === 'barracks' ? { ...b, startLevel: 1 } : b.id === 'tavern' ? { ...b, startLevel: 0 } : b), rules: { ...REAL.rules, captiveChance: 0, weatherSeconds: 0, bandChance: 0, foeChance: 0, pleaChance: 0, eventChance: 0, realmWars: 0, realmPactChance: 0, sunBonus: 0 } }, WILD: Content = { ...REAL, rules: { ...REAL.rules, foeChance: 100, foeRaid: 60, foeTown: 1 } };
const S = C.scenarios[0]!, A = 'human-attack', F = 'human-finance';
const fresh = (seed = 1) => newGame(C, 'first', seed, 'human');
const go = (s: GameState, cmd: Command) => execute(s, C, 'player', cmd);
const run = (s: GameState, n: number) => { while (n--) tick(s, C); };
const valid = (s: GameState) => { assert.deepEqual(checkState(s, C), []); const d = decode(encode({ seq: 1, savedAt: 1, state: s }), C); assert(d.ok); };
const wild = S.monsters.find(m => m.id === 'start-m1')!, boss1 = S.monsters.find(m => m.id === 'start-b1')!, last = S.monsters.find(m => m.boss === 10)!;
const strong = (s: GameState) => { for (const h of Object.values(s.heroes)) h.level = 30; s.cities.home!.troops = { clubman: 2000, slinger: 2000 }; };
const m = (heroId: string, toId: string, n = 40, fromCityId = 'home'): March => ({ type: 'march', heroId, fromCityId, toId, troops: { clubman: n, slinger: n } });
const give = (s: GameState, kindId: string, grade = 6, plus = 0, options = {}): OwnedItem => { const id = `i${s.nextId++}`; return s.items[id] = { id, kindId, grade, plus, options, heroId: null }; };

test('세계에는 다른 성이 500개 이상 있고, 이름이 모두 다르며, 열 종족이 고르게 있다', () => {
  assert.deepEqual(checkContent(C), []);
  assert(S.realms.length >= 500);
  assert.equal(new Set(S.realms.map(r => r.name)).size, S.realms.length);
  for (const r of C.races) assert(S.realms.filter(x => x.raceId === r.id).length >= 45, r.id);
  for (let tier = 1; tier <= 10; tier++) assert(S.monsters.some(x => x.boss === tier));
  assert.equal(S.monsters.filter(x => x.boss === 10).length, 1);
});

test('시작하는 자리는 게임마다 다르고, 어디서든 자리가 겹치지 않으며 가까운 곳이 약하다', () => {
  const all = [...S.cities, ...S.sites, ...S.realms, ...S.monsters], starts = new Set<string>();
  for (let seed = 1; seed <= 60; seed++) {
    const s = fresh(seed * 7919), spots = all.map(x => position(s, C, x.id)), home = position(s, C, 'home');
    starts.add(`${home.x},${home.y}`);
    assert(spots.every(p => p && p.x >= 0 && p.y >= 0 && p.x <= S.world!.width && p.y <= S.world!.height));
    assert.equal(new Set(spots.map(p => `${p.x},${p.y}`)).size, all.length);
    const mean = (list: { level: number }[]) => list.reduce((n, x) => n + x.level, 0) / list.length, far = (x: { id: string }) => { const p = position(s, C, x.id); return Math.hypot(p.x - home.x, p.y - home.y); };
    const sorted = S.monsters.filter(x => !x.boss).sort((a, b) => far(a) - far(b));
    assert(mean(sorted.slice(0, 20)) + 8 < mean(sorted.slice(-20)));
    assert.equal(marchTime(s, C, m(A, wild.id)), marchTime(fresh(1), C, m(A, wild.id)), '시작하는 땅 안의 거리는 늘 같다');
  }
  assert(starts.size > 50);
});

test('몬스터를 사냥하면 경험치, 금화, 장비, 자재를 얻고, 시간이 지나면 다시 나타난다', () => {
  const s = fresh(), home = s.cities.home!, gold = home.resources.gold!;
  assert(go(s, m(A, wild.id, 10)).ok);
  const hero = s.heroes[A]!, time = marchTime(s, C, m(A, wild.id, 10));
  run(s, time);
  const [r] = s.reports;
  assert(r!.won && r!.xp === wild.xp && r!.items.length === 1 && r!.loot.gold! >= wild.gold * 0.8);
  assert(home.resources.gold! >= gold + r!.loot.gold!);
  assert(Object.keys(r!.loot).some(id => id !== 'gold' && id !== 'ore'));
  assert.equal(bag(s).length, 1);
  assert.equal(hero.xp + (r!.levels ? 20 : 0), wild.xp);
  assert.equal(respawnIn(s, wild.id), wild.respawn);
  assert(!go(s, m(F, wild.id, 1)).ok, '쓰러진 동안에는 칠 수 없다');
  valid(s);
  assert(hero.cityId === null);
  run(s, 2 * time);
  assert.equal(hero.cityId, 'home', '이기면 저절로 돌아온다');
  run(s, wild.respawn - 2 * time);
  assert(go(s, m(A, wild.id, 5)).ok);
});

test('자재는 창고 한도까지만 담고, 금화와 강화석은 한도가 없다', () => {
  const s = fresh(), home = s.cities.home!, cap = cityStats(s, C, home).store!;
  Object.assign(home.resources, { food: cap, wood: cap, stone: cap, gold: 1e7 });
  go(s, m(A, wild.id, 10));
  run(s, marchTime(s, C, m(A, wild.id, 10)));
  assert(s.reports[0]!.won);
  assert.deepEqual([home.resources.food, home.resources.wood, home.resources.stone], [cap, cap, cap]);
  assert(home.resources.gold! > 1e7);
});

/** 다른 성 하나를 싸우지 않고 차지한 것으로 만든다 */
function second(s: GameState, id = 'middle') {
  s.cities[id] = { ...structuredClone(s.cities.home!), id, name: '둘째 성' };
  s.cities[id]!.resources = {};
  return s.cities[id]!;
}

test('자원은 성마다 보관하지만 나라의 모든 성의 것을 함께 쓴다', () => {
  const s = fresh(), home = s.cities.home!, other = second(s);
  Object.assign(home.resources, { food: 10, wood: 10, stone: 0, gold: 5 });
  Object.assign(other.resources, { food: 1000, wood: 1000, stone: 1000, gold: 1000 });
  assert.equal(stock(s, home).food, 1010);
  assert(go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 10 }).ok); // 식량 200, 목재 50
  assert.deepEqual([home.resources.food, other.resources.food, home.resources.wood, other.resources.wood], [0, 810, 0, 960]);
  assert(!go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 60 }).ok);
});

test('보스는 여러 성의 영웅이 연합해 함께 도착하고, 모두 경험치를 받아 제 성으로 돌아간다', () => {
  const s = fresh();
  strong(s);
  const other = second(s);
  other.troops = { clubman: 100, slinger: 100 };
  s.heroes[F]!.cityId = 'middle';
  for (const h of Object.values(s.heroes)) h.level = 20;
  const marches = [m(A, boss1.id, 60), m(F, boss1.id, 40, 'middle')];
  assert(!go(s, { type: 'rally', marches: [m(A, wild.id), m(F, boss1.id, 40, 'middle')] }).ok, '같은 곳으로 가야 한다');
  assert(!go(s, { type: 'rally', marches: [marches[0]!, marches[0]!] }).ok);
  assert(!go(s, { type: 'rally', marches: [] }).ok);
  assert(go(s, { type: 'rally', marches }).ok);
  const armies = Object.values(s.armies);
  assert.equal(armies.length, 2);
  assert(armies.every(a => a.departAt === 0 && a.fightAt === Math.max(...armies.map(a => a.arriveAt))), '저마다 바로 떠나고, 모두 모이면 싸운다');
  valid(s);
  run(s, armies[0]!.fightAt);
  assert.equal(s.reports.length, 1);
  assert(s.reports[0]!.won && s.reports[0]!.heroName.includes('외 1명'));
  assert(Object.values(s.heroes).every(h => h.xp === boss1.xp));
  run(s, 400);
  assert.deepEqual([s.heroes[A]!.cityId, s.heroes[F]!.cityId], ['home', 'middle']);
  assert.equal(headcount(s.cities.home!.troops) + headcount(other.troops), 4200 - (200 - headcount(s.reports[0]!.left)));
  valid(s);
});

test('연합이 같은 성의 병력을 겹쳐 데려갈 수 없다', () => {
  const s = fresh();
  s.cities.home!.troops = { clubman: 30, slinger: 30 };
  const over = [m(A, boss1.id, 20), { ...m(F, boss1.id, 11) }];
  assert(rallyBlock(s, C, 'player', over));
  assert.equal(rallyBlock(s, C, 'player', [m(A, boss1.id, 20), m(F, boss1.id, 10)]), null);
});

test('최종 보스는 최고 등급, 최고 레벨의 영웅 열 명이 병력을 가득 채워야 잡힌다', () => {
  const party = (level: number, grade: number, share: number, count = 10) => {
    const s = fresh(), units = ['iron-swordsman', 'longbowman'];
    s.heroes = {};
    s.cities.home!.troops = Object.fromEntries(units.map(u => [u, 1e6]));
    s.factions.player!.techs = C.techs.filter(x => x.series && !['medieval', 'renaissance'].includes(x.ageId)).map(x => x.id); // 보스는 고대 제국까지의 강화에 맞춰 두었다
    const marches = Array.from({ length: count }, (_, i): March => {
      const c = C.classes[i % C.classes.length]!, id = `h${i + 1}`, points = C.grades[grade - 1]!.points;
      const base = Object.fromEntries(Object.entries(c.stats).map(([k, n]) => [k, Math.round(points * n / 100)])) as any;
      s.heroes[id] = { id, raceId: 'human', sex: 'm', name: id, face: 0, roleId: 'attack', classId: c.id, grade, level, xp: 0, base, ownerId: 'player', cityId: 'home' };
      const n = Math.floor(troopCap(s, C, s.heroes[id]!) * share / 2);
      return { type: 'march', heroId: id, fromCityId: 'home', toId: last.id, troops: { [units[0]!]: n, [units[1]!]: n } };
    });
    return [s, marches] as const;
  };
  const chance = (...p: Parameters<typeof party>) => { const [s, list] = party(...p); return winChance(s, C, list); };
  assert(chance(30, 5, 1) >= 0.5);
  assert(chance(30, 5, 0.8) <= 0.1);
  assert(chance(26, 5, 1) <= 0.1);
  assert(chance(30, 4, 1) <= 0.1);
  const [s, nine] = party(30, 5, 1, 9);
  assert.match(rallyBlock(s, C, 'player', nine)!, /10명/);
  assert.match((go(s, nine[0]!) as any).reason, /10명/);
  assert.equal(last.relic, 100);
  // 떠난 뒤 한 명을 불러들이면 남은 아홉은 싸우지 않고 돌아온다
  const [t, ten] = party(30, 5, 1);
  assert(go(t, { type: 'rally', marches: ten }).ok);
  assert(go(t, { type: 'recall', heroId: ten[0]!.heroId }).ok);
  runClosed(t, C, Math.max(...Object.values(t.armies).map(a => a.fightAt)) - t.tick);
  assert.equal(t.reports.length, 0);
  assert(Object.values(t.armies).every(a => a.toId === 'home'));
});

test('장비의 옵션은 정한 최고값을 넘지 않고, 같은 종류와 등급이어도 옵션이 다르다', () => {
  let rng = 5;
  const seen = new Set<string>(), odds = [1, 1, 1, 1, 1, 1];
  for (let i = 0; i < 3000; i++) {
    const [x, next] = rollItem(C, `i${i}`, odds, rng);
    rng = next;
    assert.equal(Object.keys(x.options).length, C.itemGrades[x.grade - 1]!.options);
    for (const [id, n] of Object.entries(x.options)) assert(n >= 1 && n <= optionMax(C, id, x.grade) && n <= C.options.find(o => o.id === id)!.max);
    seen.add(JSON.stringify([x.kindId, x.grade, x.options]));
  }
  assert(seen.size > 2300);
  // 여섯 부위에 최고값을 몰아 붙여도 한 사람의 상한에서 멈춘다
  const best = Array.from({ length: 6 }, (_, i) => ({ id: `i${i}`, kindId: 'helm', grade: 6, plus: 20, options: Object.fromEntries(C.options.map(o => [o.id, o.max])) })), sum = gearSum(C, best);
  for (const o of C.options) assert(sum[o.id]! <= o.cap);
});

test('유물은 상점과 일반 몬스터에서 나오지 않는다', () => {
  assert(S.monsters.every(x => x.odds.at(-1) === 0));
  assert(S.monsters.filter(x => !x.boss).every(x => x.relic === 0));
  const { shop } = C.itemGrades.at(-1)!;
  assert.deepEqual([shop.base, shop.perLevel], [0, 0]);
});

test('상점은 열 때마다 물건이 바뀌고, 사면서 영웅에게 바로 줄 수 있다', () => {
  const s = fresh(), c = s.cities.home!;
  assert(!go(s, { type: 'browse', cityId: 'home' }).ok);
  put(C, c, { shop: 1 });
  c.resources.gold = 1e7;
  assert(go(s, { type: 'browse', cityId: 'home' }).ok);
  const first = c.shop.map(x => x.id);
  assert.equal(first.length, C.rules.shopOffers);
  assert(go(s, { type: 'browse', cityId: 'home' }).ok);
  assert(c.shop.every(x => !first.includes(x.id)));
  c.shop[0] = { ...c.shop[0]!, kindId: 'helm' };
  c.shop[1] = { ...c.shop[1]!, kindId: 'helm' };
  c.shop[2] = { ...c.shop[2]!, kindId: 'bow' };
  const [one, two, bow] = c.shop, gold = c.resources.gold!;
  assert(go(s, { type: 'buy', cityId: 'home', itemId: one!.id, heroId: A }).ok);
  assert.equal(c.resources.gold, gold - C.itemGrades[one!.grade - 1]!.price);
  assert(!go(s, { type: 'buy', cityId: 'home', itemId: one!.id, heroId: A }).ok, '한 번만 산다');
  assert(go(s, { type: 'buy', cityId: 'home', itemId: two!.id, heroId: A }).ok);
  assert.deepEqual([s.items[one!.id]!.heroId, s.items[two!.id]!.heroId], [null, A], '같은 자리의 것은 보관함으로');
  assert(!go(s, { type: 'buy', cityId: 'home', itemId: bow!.id, heroId: A }).ok, '활은 원거리 영웅만');
  assert(go(s, { type: 'buy', cityId: 'home', itemId: bow!.id, heroId: null }).ok);
  assert(!go(s, { type: 'sell', cityId: 'home', itemId: two!.id }).ok, '입은 것은 팔 수 없다');
  const before = c.resources.gold!;
  assert(go(s, { type: 'sell', cityId: 'home', itemId: bow!.id }).ok);
  assert.equal(c.resources.gold, before + sellPrice(C, bow!));
  valid(s);
});

test('장비는 영웅의 전투력을 올리고, 행군 중에는 바꿀 수 없다', () => {
  const s = fresh(), h = s.heroes[A]!, sword = give(s, h.classId, 6, 0, { str: 10, troopCap: 4 }), before = heroPower(C, h), cap = troopCap(s, C, h);
  assert(go(s, { type: 'equip', cityId: 'home', itemId: sword.id, heroId: A }).ok);
  assert(heroPower(C, h, gear(s, C, A)).attack >= before.attack + itemPower(C, sword).attack);
  assert(troopCap(s, C, h) > cap);
  valid(s);
  assert(go(s, m(A, wild.id, 10)).ok);
  assert(!go(s, { type: 'equip', cityId: 'home', itemId: sword.id, heroId: null }).ok);
  assert(!go(s, { type: 'enhance', cityId: 'home', itemId: sword.id }).ok);
  run(s, 400);
  assert(go(s, { type: 'equip', cityId: 'home', itemId: sword.id, heroId: null }).ok);
  assert.equal(sword.heroId, null);
  assert(go(s, { type: 'equip', cityId: 'home', itemId: sword.id, heroId: A }).ok);
  assert(go(s, { type: 'dismiss', cityId: 'home', heroId: A }).ok);
  assert.equal(sword.heroId, null, '내보낸 영웅의 장비는 남는다');
  valid(s);
});

test('강화는 10까지 실패하지 않고, 그 뒤로는 실패할 수 있으며, 20에서 멈춘다', () => {
  const s = fresh(), c = s.cities.home!, x = give(s, 'helm', 1);
  const step = () => { const plus = x.plus, r = go(s, { type: 'enhance', cityId: 'home', itemId: x.id }); return [r.ok, x.plus - plus] as const; };
  Object.assign(c.resources, { gold: 1e9, ore: 1e6 });
  assert(!step()[0], '대장간이 없다');
  put(C, c, { smithy: 1 });
  assert.deepEqual([step(), step()], [[true, 1], [true, 1]]);
  assert(!step()[0], '대장간 레벨의 한도');
  put(C, c, { smithy: 10 });
  while (x.plus < 10) assert.deepEqual(step(), [true, 1]);
  let tries = 0;
  const rounds = 200;
  for (let i = 0; i < rounds; i++) for (x.plus = 10; x.plus < 20; tries++) {
    const { cost } = enhanceStep(C, x), { gold, ore } = { ...c.resources } as any, [ok, up] = step();
    assert(ok);
    assert.deepEqual([c.resources.gold, c.resources.ore], [gold - cost.gold!, ore - cost.ore!]);
    assert(up === 0 || up === 1);
  }
  const expected = C.rules.enhanceOdds.reduce((n, p) => n + 100 / p, 0);
  assert(Math.abs(tries / rounds - expected) < expected * 0.12, `${tries / rounds} ${expected}`);
  assert(!step()[0]);
  c.resources.ore = 0;
  x.plus = 5;
  assert(!step()[0], '강화석 부족');
  valid(s);
});

test('강화석은 차지한 광산에서 가끔 나온다', () => {
  const s = fresh(), q = s.sites['home-quarry']!;
  Object.assign(q, { cityId: 'home', level: 5, left: 1e6, until: 1e6 });
  runClosed(s, C, 8 * 3600);
  const n = s.cities.home!.resources.ore!;
  assert(n >= 12 && n <= 40, String(n)); // 평균 24
});

test('보관함이 가득 차면 주운 장비를 바로 팔아 금화로 받는다', () => {
  const s = fresh();
  while (bag(s).length < C.rules.bagMax) give(s, 'ring', 1);
  go(s, m(A, wild.id, 10));
  run(s, marchTime(s, C, m(A, wild.id, 10)));
  assert.equal(bag(s).length, C.rules.bagMax);
  assert(s.reports[0]!.loot.gold! >= Math.floor(wild.gold * 0.8) + sellPrice(C, s.reports[0]!.items[0]!));
  valid(s);
});

test('다른 성은 시간이 지나면 스스로 강해진다', () => {
  const s = fresh(), def = realm(s, C, 'l1-r100')!, day = (n: number) => { s.tick = n * 86400; return [realmLevel(s, def), headcount(realmTroops(s, C, def))]; };
  const list = [0, 2, 8, 30].map(day);
  for (let i = 1; i < list.length; i++) assert(list[i]![0]! > list[i - 1]![0]! && list[i]![1]! > list[i - 1]![1]!);
});

const trade = (s: GameState, realmId: string, give = 'food', take = 'gold') => { s.tick += C.rules.tradeSeconds; return go(s, { type: 'trade', cityId: 'home', realmId, give, take }); };
const befriend = (s: GameState, ids: string[], favor = 60) => { for (const id of ids) s.realms[id] = { name: null, favor, ally: true, word: null, giftAt: 0, hurt: null, vassal: false, why: [] }; };

test('무역은 값이 같은 자원을 서로 바꾸고 친밀도를 올린다. 모자라거나 담을 자리가 없으면 할 수 없다', () => {
  const s = fresh(), home = s.cities.home!, goods = tradeGoods(s, C, home, realm(s, C, 'middle')!);
  assert.equal(goods.food, goods.gold! * 4);
  home.resources.food = goods.food!;
  home.resources.gold = 0;
  assert(!trade(s, 'middle', 'gold', 'food').ok, '줄 금화가 없다');
  for (const [a, b] of [['food', 'food'], ['food', 'ore'], ['food', 'metal'], ['x', 'gold'], ['food', 'toString']]) assert(!trade(s, 'middle', a, b).ok);
  assert(trade(s, 'middle').ok);
  assert.deepEqual([home.resources.food, home.resources.gold, s.realms.middle!.favor], [0, goods.gold, C.rules.tradeFavor]);
  home.resources.wood = cityStats(s, C, home).store!;
  assert(!trade(s, 'middle', 'gold', 'wood').ok, '창고가 가득 찼다');
  assert.equal(home.resources.gold, goods.gold);
  s.realms.middle!.favor = 100;
  assert(trade(s, 'middle', 'gold', 'food').ok, '가장 친해도 무역은 계속한다');
  assert.equal(s.realms.middle!.favor, 100);
  valid(s);
});

test('무역으로 친해지면 상대가 동맹을 제안하고, 승인하거나 거절할 수 있다. 거절하면 친밀도가 크게 내려간다', () => {
  for (const accept of [true, false]) {
    const s = fresh();
    s.cities.home!.resources.food = 1e6;
    s.tick = 1;
    assert(!go(s, { type: 'propose', realmId: 'middle' }).ok, '아직 모르는 사이');
    assert(!go(s, { type: 'answer', realmId: 'middle', accept }).ok);
    assert(trade(s, 'middle').ok);
    assert(!go(s, { type: 'trade', cityId: 'home', realmId: 'middle', give: 'food', take: 'gold' }).ok, '연달아 할 수 없다');
    for (let i = 0; i < 4; i++) { assert.equal(s.realms.middle!.word, null); assert(trade(s, 'middle').ok); }
    assert.equal(s.realms.middle!.word, 'offer');
    valid(s);
    assert(go(s, { type: 'answer', realmId: 'middle', accept }).ok);
    assert.deepEqual([s.realms.middle!.ally, s.realms.middle!.favor, s.realms.middle!.word], accept ? [true, 50, null] : [false, 20, null]);
    assert.equal(go(s, m(A, 'middle', 10)).ok, !accept, '동맹은 공격할 수 없다');
    valid(s);
    if (!accept) continue;
    assert(go(s, { type: 'breakPact', realmId: 'middle' }).ok);
    assert.deepEqual([s.realms.middle!.ally, s.realms.middle!.favor], [false, 0]);
    assert(go(s, m(A, 'middle', 10)).ok);
    valid(s);
  }
});

test('내가 제안하면 친밀도만큼의 확률로 받아들이고, 거절당하면 친밀도가 크게 내려간다', () => {
  let yes = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const s = fresh(seed * 31);
    s.realms.middle = { name: null, favor: 40, ally: false, word: null, giftAt: 0, hurt: null, vassal: false, why: [] };
    assert(go(s, { type: 'propose', realmId: 'middle' }).ok);
    const r = s.realms.middle!;
    if (r.ally) yes++; else assert.equal(r.favor, 10);
  }
  assert(yes > 120 && yes < 200, String(yes));
  const s = fresh();
  befriend(s, S.realms.slice(2, 2 + C.rules.allyMax).map(r => r.id));
  s.realms.middle = { name: null, favor: 100, ally: false, word: 'offer', giftAt: 0, hurt: null, vassal: false, why: [] };
  assert(!go(s, { type: 'propose', realmId: 'middle' }).ok && !go(s, { type: 'answer', realmId: 'middle', accept: true }).ok, '동맹의 수에 한도가 있다');
});

test('친한 성은 먼저 제안하기도 하고, 친밀도가 식은 동맹은 스스로 동맹을 깬다', () => {
  const s = fresh();
  s.realms.middle = { name: null, favor: 60, ally: false, word: null, giftAt: 0, hurt: null, vassal: false, why: [] };
  befriend(s, ['far'], 31);
  runClosed(s, C, 20 * 86400);
  assert.equal(s.realms.middle!.word, 'offer');
  assert.deepEqual([s.realms.far!.ally, s.realms.far!.word], [false, 'broke']);
  assert(s.realms.far!.favor < C.rules.breakFavor);
  valid(s);
  assert(go(s, { type: 'answer', realmId: 'far', accept: true }).ok);
  assert.deepEqual([s.realms.far!.ally, s.realms.far!.word], [false, null], '소식을 확인한 것뿐이다');
});

test('동맹이 다섯이면 연합을 창설하고, 연합장인 성이 연합 수입의 15%를 창고 한도까지 받는다. 금화는 한도가 없다', () => {
  const s = fresh(), home = s.cities.home!, ids = S.realms.slice(2, 7).map(r => r.id), found = () => go(s, { type: 'league', cityId: 'home', name: '새벽' });
  strong(s);
  befriend(s, ids.slice(1));
  assert(!found().ok);
  assert.deepEqual(leagueIncome(s, C), {});
  befriend(s, ids);
  const [alone] = powers(s, C, m(A, boss1.id, 5));
  assert(found().ok);
  assert.equal(allied(s).length, 5);
  assert(powers(s, C, m(A, boss1.id, 5))[0].attack > alone.attack, '연합은 보스 사냥에 병력을 보탠다');
  assert.equal(powers(s, C, m(A, wild.id, 5))[0].attack, alone.attack);
  const share = leagueIncome(s, C), whole = ids.map(id => realmIncome(s, C, realm(s, C, id)!));
  assert.equal(share.food, Math.floor(whole.reduce((n, x) => n + x.food!, 0) * 0.15));
  // 연합이 없는 똑같은 나라와 견준다
  const other = second(s), solo = structuredClone(s);
  solo.league = null;
  for (const x of [s, solo]) { x.cities.home!.resources = { food: 100, gold: 100 }; runClosed(x, C, 3600); }
  assert.equal(home.resources.food! - solo.cities.home!.resources.food!, share.food);
  assert.equal(home.resources.gold! - solo.cities.home!.resources.gold!, share.gold);
  // 연합장의 성이 차면 내 다른 성에 담고, 모두 차면 받지 않는다
  const cap = cityStats(s, C, home).store!;
  home.resources.food = cap;
  other.resources.food = cap - 10;
  const gold = home.resources.gold!;
  runClosed(s, C, 3600);
  assert.deepEqual([home.resources.food, other.resources.food], [cap, cap]);
  assert(home.resources.gold! > gold + share.gold! - 1);
  valid(s);
  assert(go(s, { type: 'league', cityId: 'middle', name: '황혼' }).ok);
  assert.deepEqual(s.league, { name: '황혼', cityId: 'middle' });
});

test('병종마다 맞는 훈련소가 있어야 하고, 훈련소마다 따로 훈련한다', () => {
  const s = fresh(), c = s.cities.home!, train = (unitId: string, count = 2) => go(s, { type: 'train', cityId: 'home', unitId, count });
  c.ageId = s.factions.player!.ageId = 'iron';
  c.population = 500;
  Object.assign(c.resources, { food: 1e5, wood: 1e5, stone: 1e5, metal: 1e5 });
  assert(train('iron-swordsman').ok && !train('longbowman').ok && !train('light-cavalry').ok && !train('catapult').ok);
  put(C, c, { archery: 1, stable: 1, workshop: 3 });
  assert(train('longbowman').ok && train('light-cavalry').ok && train('catapult').ok);
  assert(train('iron-swordsman').ok && !train('iron-swordsman').ok, '훈련소마다 둘까지');
  const all = Object.values(s.tasks), time = (i: number) => all[i]!.finishAt! - all[i]!.startedAt!;
  assert.deepEqual(all.map(t => t.finishAt !== null), [true, true, true, true, false]);
  assert(time(0) < time(1) && time(1) < time(2) && time(2) < time(3), '센 병종일수록 오래 걸린다');
  const unit = C.units.find(u => u.id === 'catapult')!;
  assert.equal(time(3), Math.ceil(unit.time * 2 * 100 / 116), '훈련소의 레벨만큼 빨라진다');
  valid(s);
  run(s, 100);
  assert.deepEqual([c.troops['iron-swordsman'], c.troops.longbowman, c.troops['light-cavalry'], c.troops.catapult], [4, 2, 2, 2]);
  // 병종마다 드는 자원의 종류가 다르고 모두 두 가지 이상이다
  assert(C.units.every(u => Object.keys(u.cost).length > 1));
  for (const r of ['food', 'wood', 'stone', 'metal']) assert(C.units.some(u => u.cost[r]));
});

test('연구는 셋을 함께 하고, 금화를 내면 열까지 늘어난다', () => {
  const s = fresh(), c = s.cities.home!;
  c.ageId = s.factions.player!.ageId = 'iron';
  put(C, c, { lab: 12, town: 12, warehouse: 12 });
  const rich = () => Object.assign(c.resources, { food: 1e7, wood: 1e7, stone: 1e7, metal: 1e7, gold: 1e7 });
  rich();
  const fill = () => { for (const x of C.techs) go(s, { type: 'research', cityId: 'home', techId: x.id }); return Object.values(s.tasks); };
  assert.equal(fill().length, 3);
  let n = 3;
  while (go(s, { type: 'slot', cityId: 'home', kind: 'research' }).ok) n++;
  assert.equal(n, 10);
  rich();
  const tasks = fill();
  assert.equal(tasks.length, 10);
  assert(tasks.every(t => t.startedAt === s.tick), '모두 함께 진행한다');
  valid(s);
});

test('앱을 꺼 두어도 행군, 전투, 사냥, 건설, 훈련이 켜 둔 것과 똑같이 진행된다', () => {
  const s = fresh(), c = s.cities.home!;
  put(C, c, { tavern: 1 });
  befriend(s, S.realms.slice(2, 8).map(r => r.id), 33);
  Object.assign(s.sites['home-quarry']!, { cityId: 'home', until: 9 * 3600 }); // 중간에 다 캐고 다시 생긴다
  go(s, { type: 'league', cityId: 'home', name: '새벽' });
  go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 10 });
  assert(go(s, { type: 'upgrade', cityId: 'home', at: 'farm' }).ok && go(s, m(A, wild.id, 8)).ok);
  assert(go(s, m(F, 'middle', 5)).ok);
  const slow = structuredClone(s);
  runClosed(s, C, 30 * 3600);
  run(slow, 30 * 3600);
  assert.deepEqual(s, slow);
  assert.equal(s.reports.length, 2);
  assert(Object.values(s.heroes).every(h => h.cityId === 'home'));
  assert.equal(levelOf(c, 'farm'), 2);
});

test('다른 성을 함락하면 그 레벨만큼 자란 내 도시가 된다. 부대는 돌아가고 성은 비어 있다', () => {
  const s = fresh();
  const name = placeName(s, C, 'far');
  strong(s);
  s.sieges.far = { lost: 1000, at: 0, shield: 0 };
  assert(go(s, m(A, 'far', 60)).ok);
  run(s, 400);
  const c = s.cities.far!;
  assert.deepEqual([c.ownerId, c.name, realm(s, C, 'far'), s.heroes[A]!.cityId, headcount(c.troops)], ['player', name, undefined, 'home', 0]);
  assert(c.buildings.town!.level > 1 && cityStats(s, C, c)['produce:food']! > 0);
  valid(s);
  // 점령한 성으로 병력을 보내 지키고, 거기서도 똑같이 움직일 수 있다
  assert(go(s, m(A, 'far', 5)).ok);
  run(s, 400);
  assert(go(s, { type: 'march', heroId: A, fromCityId: 'far', toId: 'home', troops: { clubman: 1 } }).ok);
  run(s, 400);
  assert.equal(s.heroes[A]!.cityId, 'home');
});

test('모든 다른 성은 점령한 뒤의 저장이 정상이다', () => {
  const FALL: Content = { ...C, rules: { ...C.rules, wallHit: 1000, captiveChance: 100 } };
  for (const def of S.realms.filter((_, i) => i % 25 === 0)) for (const days of [0, 60]) {
    const s = fresh();
    strong(s);
    s.tick = days * 86400;
    s.cities.home!.troops = { 'iron-swordsman': 1000, longbowman: 1000 };
    const march: March = { type: 'march', heroId: A, fromCityId: 'home', toId: def.id, troops: { 'iron-swordsman': 170, longbowman: 170 } };
    s.heroes[A]!.grade = 5;
    s.factions.player!.techs = C.techs.map(x => x.id);
    assert(go(s, march).ok);
    s.tick = Object.values(s.armies)[0]!.arriveAt - 1;
    tick(s, FALL);
    assert(s.cities[def.id]?.captives.length || !s.reports[0]!.won);
    valid(s);
  }
});

test('다른 종족의 연구는 연구가 빠른 성에서만 할 수 있다', () => {
  const s = fresh(), c = s.cities.home!;
  put(C, c, { lab: 3, town: 3 });
  Object.assign(c.resources, { food: 1e5, wood: 1e5, gold: 1e5 });
  c.raceId = 'orc'; // 연구 속도 -15
  assert.equal(researchBlock(s, C, c, 'lore-orc-1'), null);
  assert.match(researchBlock(s, C, c, 'lore-elf-1')!, /연구 속도/);
  put(C, c, { lab: 8 });
  assert.equal(researchBlock(s, C, c, 'lore-elf-1'), null);
});

test('버전 5의 저장을 이어 간다: 빼앗지 않은 옛 성은 다른 성이 되고, 빼앗은 성과 진행은 그대로다', () => {
  for (const captured of [false, true]) {
    const old: any = newGame(OLD, 'first', 3);
    if (captured) { old.cities.middle.ownerId = 'player'; old.cities.middle.name = '새벽성'; }
    old.cities.home.resources.gold = 777;
    delete old.league;
    old.tasks = { t2: { id: 't2', cityId: 'home', kind: 'build', buildingId: 'farm', at: 'farm', level: 2, startedAt: 0, finishAt: 5000, paid: {} }, t3: { id: 't3', cityId: 'home', kind: 'build', buildingId: 'house', at: 'house', level: 2, startedAt: null, finishAt: null, paid: {} }, t1: { id: 't1', cityId: 'far', kind: 'train', unitId: 'clubman', count: 1, population: 1, startedAt: 0, finishAt: 5, paid: {} } };
    old.armies = { a2: { id: 'a2', ownerId: 'player', heroId: A, fromId: 'home', toId: 'far', troops: { clubman: 3 }, departAt: 0, arriveAt: 50 } };
    old.heroes[A].cityId = null;
    old.nextId = 9;
    for (const k of ['items', 'slain', 'realms', 'origin']) delete old[k];
    for (const c of Object.values<any>(old.cities)) { delete c.shop; delete c.slots; delete c.buildings.barracks; }
    const d = decode(JSON.stringify({ seq: 1, savedAt: 1, state: { ...old, schemaVersion: 5, contentVersion: '5' } }), C);
    assert(d.ok, (d as any).error);
    const s = d.file.state;
    assert.deepEqual(Object.keys(s.cities), captured ? ['home', 'middle'] : ['home']);
    assert.equal(s.cities.home!.resources.gold, 777);
    assert.equal(levelOf(s.cities.home!, 'barracks'), 1);
    assert.deepEqual([Object.keys(s.tasks).sort(), s.tasks.t3!.startedAt], [['t2', 't3'], 0], '기다리던 건설도 함께 시작한다');
    if (captured) assert.equal(s.cities.middle!.name, '새벽성');
    assert.deepEqual([s.origin.x, s.origin.y], [S.world!.x, S.world!.y]);
    run(s, 200);
    assert.equal(s.reports[0]?.placeId, 'far');
    valid(s);
  }
});

test('꺼 둔 시간을 한꺼번에 보내도 1초씩 보낸 것과 같다', () => {
  const s = fresh(), c = s.cities.home!;
  put(C, c, { tavern: 1 });
  second(s);
  go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 10 });
  go(s, { type: 'train', cityId: 'home', unitId: 'slinger', count: 10 });
  const slow = structuredClone(s);
  runClosed(s, C, 5 * 3600);
  run(slow, 5 * 3600);
  assert.deepEqual(s, slow);
});

test('도시가 많아도 꺼 둔 시간을 금방 계산한다', () => {
  const s = fresh();
  for (const r of S.realms.slice(2, 102)) second(s, r.id);
  const from = performance.now();
  runClosed(s, C, 30 * 86400);
  assert(performance.now() - from < 3000);
});

test('손상된 저장을 거절한다', () => {
  const s = fresh();
  give(s, 'helm', 3, 2, { str: 2 }).heroId = A;
  befriend(s, S.realms.slice(2, 7).map(r => r.id));
  s.realms.middle = { name: null, favor: 50, ally: false, word: 'offer', giftAt: 0, hurt: null, vassal: false, why: [] };
  go(s, { type: 'league', cityId: 'home', name: '새벽' });
  put(C, s.cities.home!, { shop: 1 });
  go(s, { type: 'browse', cityId: 'home' });
  valid(s);
  const id = Object.keys(s.items)[0]!;
  for (const breakIt of [
    (x: any) => { x.items[id].grade = 9; }, (x: any) => { x.items[id].plus = 21; }, (x: any) => { x.items[id].options.str = 99; }, (x: any) => { x.items[id].options.fly = 1; }, (x: any) => { x.items[id].heroId = 'x'; },
    (x: any) => { x.items.i9999 = { ...x.items[id], id: 'i9999' }; }, (x: any) => { x.items[id].kindId = 'bow'; }, (x: any) => { x.slain.x = 1; }, (x: any) => { x.slain['start-m1'] = -1; }, (x: any) => { x.realms.x = x.realms.middle; },
    (x: any) => { x.realms.middle.favor = 101; }, (x: any) => { x.realms.middle.word = 'x'; }, (x: any) => { x.realms.middle.ally = true; }, (x: any) => { x.league.cityId = 'middle'; }, (x: any) => { x.league.name = ''; }, (x: any) => { delete x.league; }, (x: any) => { delete x.cities.home.slots; }, (x: any) => { x.cities.home.slots.research = 11; }, (x: any) => { x.origin = { x: 5000, y: 0 }; }, (x: any) => { delete x.origin; }, (x: any) => { x.cities.home.shop[1].id = x.cities.home.shop[0].id; }, (x: any) => { delete x.items; }, (x: any) => { delete x.realms; },
  ]) {
    const x = structuredClone(s);
    breakIt(x);
    assert(!decode(encode({ seq: 1, savedAt: 1, state: x }), C).ok, breakIt.toString());
  }
});

test('아무 명령이나 섞어 보내도 상태가 망가지지 않고, 실패한 명령은 아무것도 바꾸지 않는다', () => {
  for (let seed = 1; seed <= 4; seed++) {
    const s = fresh(seed);
    let rng = seed * 99;
    const random = (n: number) => { const [v, next] = nextRandom(rng); rng = next; return Math.floor(v * n); }, pick = <T>(list: T[]) => list[random(list.length)]!;
    strong(s);
    put(C, s.cities.home!, { town: 6, shop: 3, smithy: 6, tavern: 3 });
    Object.assign(s.cities.home!.resources, { gold: 1e6, ore: 500 });
    const near = ['middle', 'far', 'home-quarry', 'home-forest', wild.id, boss1.id, 'start-m2', 'l1-r1', 'l1-r2', 'home', 'x'];
    for (let i = 0; i < 900; i++) {
      const city = pick(Object.keys(s.cities)), hero = pick([...Object.keys(s.heroes), 'x']), item = pick([...Object.keys(s.items), ...s.cities[city]!.shop.map(x => x.id), 'x']), realmId = pick(['middle', 'far', 'l1-r1', 'l1-r2', 'x']);
      const march = () => ({ ...m(pick(Object.keys(s.heroes)), pick(near), random(60)), fromCityId: city });
      const cmd = pick<Command>([
        { type: 'browse', cityId: city }, { type: 'buy', cityId: city, itemId: item, heroId: pick([hero, null]) }, { type: 'sell', cityId: city, itemId: item }, { type: 'equip', cityId: city, itemId: item, heroId: pick([hero, null]) },
        { type: 'enhance', cityId: city, itemId: item }, { type: 'trade', cityId: city, realmId, give: pick(['food', 'wood', 'x']), take: pick(['gold', 'wood', 'metal']) }, { type: 'propose', realmId }, { type: 'answer', realmId, accept: random(3) > 0 }, { type: 'breakPact', realmId }, { type: 'league', cityId: city, name: '가' }, { type: 'slot', cityId: city, kind: pick(['build', 'research'] as const) },
        march(), march(), march(), { type: 'rally', marches: [march(), march()].map(x => ({ ...x, toId: boss1.id })) }, { type: 'recall', heroId: hero }, { type: 'dismiss', cityId: city, heroId: hero }, { type: 'hire', cityId: city, heroId: s.cities[city]!.tavern?.offers[0]?.id ?? 'x' },
      ]);
      const before = structuredClone(s);
      if (!go(s, cmd).ok) assert.deepEqual(s, before, cmd.type);
      if (random(5) === 0) runClosed(s, C, random(4000)); else run(s, random(60));
      if (i % 20 === 0) assert.deepEqual(checkState(s, C), []);
    }
    valid(s);
    assert(s.reports.length > 5);
  }
});

const foe = (s: GameState, more: Partial<FoeState> = {}): FoeState => { const id = `f${s.nextId++}`; return s.foes[id] = { id, realmId: 'middle', name: '적장', sex: 'm', classId: 'sword', level: 2, troops: { clubman: 12, slinger: 8 }, toId: 'home', departAt: s.tick, arriveAt: s.tick + 7200, goneAt: null, bandId: null, ...more }; };

test('다른 성의 영웅이 들판에 나오고, 앱을 꺼 두어도 켜 둔 것과 똑같이 움직이고 싸운다', () => {
  const s = newGame(WILD, 'first', 5, 'human');
  let most = 0;
  for (let i = 0; i < 48; i++) {
    runClosed(s, WILD, 1800);
    const now = Object.values(s.foes);
    most = Math.max(most, now.length);
    assert(now.every(f => !Object.hasOwn(s.cities, f.realmId) && f.arriveAt >= s.tick));
    assert.deepEqual(checkState(s, WILD), []);
  }
  assert(most > 1 && most <= WILD.rules.foeMax + WILD.rules.hunterMax, String(most));
  assert(s.reports.length > 3 && s.reports.every(r => r.defend && r.rival && r.title === s.cities.home!.name));
  const slow = structuredClone(s);
  runClosed(s, WILD, 5 * 3600 + 7);
  for (let i = 0; i < 5 * 3600 + 7; i++) tick(slow, WILD);
  assert.deepEqual(s, slow);
});

test('들판에서 적 영웅을 막아서면 영웅끼리 싸우고, 이기면 전리품을 얻고 그 성의 수비가 줄어든다', () => {
  const s = fresh(), f = foe(s, { toId: 'far' });
  s.cities.home!.troops = { clubman: 40, slinger: 40 };
  s.tick = 3000;
  const def = realm(s, C, 'middle')!, before = headcount(realmTroops(s, C, def)), from = position(s, C, 'middle'), to = position(s, C, 'far'), at = position(s, C, f.id);
  assert(Math.abs(at.x - (from.x + (to.x - from.x) * 3000 / 7200)) < 1e-6 && Math.abs(at.y - (from.y + (to.y - from.y) * 3000 / 7200)) < 1e-6, '길 위를 움직인다');
  assert.equal(winChance(s, C, m(A, f.id, 20)), 1);
  const time = marchTime(s, C, m(A, f.id, 20));
  assert(go(s, m(A, f.id, 20)).ok);
  run(s, time);
  const [r] = s.reports;
  assert(r!.won && !r!.defend && r!.items.length === 1 && r!.loot.gold! > 0 && r!.xp > 0);
  assert.deepEqual([r!.rival!.name, r!.heroes[0]!.name, r!.placeId], ['적장', s.heroes[A]!.name, 'middle']);
  assert(headcount(realmTroops(s, C, def)) < before);
  assert(!go(s, m(F, f.id, 5)).ok, '이미 사라졌다');
  valid(s);
  run(s, 400); // 움직이는 상대를 따라갔으므로 돌아오는 길이 더 멀 수 있다
  assert.equal(s.heroes[A]!.cityId, 'home');
  assert.deepEqual(s.foes, {});
  valid(s);
  // 지면 상대는 줄어든 병력으로 가던 길을 간다
  s.cities.home!.troops = { slinger: 30 };
  const big = foe(s, { troops: { clubman: 300 }, level: 9, arriveAt: s.tick + 7200 });
  const r2 = go(s, { ...m(A, big.id), troops: { slinger: 30 } });
  assert(r2.ok, JSON.stringify(r2));
  run(s, 300);
  assert(!s.reports[0]!.won && big.goneAt === null && headcount(big.troops) < 300 && headcount(s.reports[0]!.left) === 0);
  valid(s);
});

test('막지 못한 부대는 내 성을 공격한다. 져도 성은 잃지 않고 자원의 일부만 빼앗긴다', () => {
  const s = fresh(), c = s.cities.home!;
  c.troops = {};
  Object.assign(c.resources, { food: 1000, gold: 1000 });
  foe(s, { arriveAt: 10 });
  run(s, 10);
  const [r] = s.reports;
  assert(r!.defend && !r!.won && c.ownerId === 'player');
  assert.deepEqual([r!.loot.gold, c.resources.gold], [150, 850]);
  assert.deepEqual(s.foes, {});
  valid(s);
  s.sieges = {}; // 보호막은 siege.test.ts에서 본다
  c.troops = { clubman: 50, slinger: 50 };
  const total = () => Object.values(s.heroes).reduce((n, h) => n + h.level * 1000 + h.xp, 0), xp = total();
  foe(s, { arriveAt: s.tick + 1 });
  run(s, 1);
  assert(s.reports[0]!.won && s.reports[0]!.defend && c.resources.gold === 850 && headcount(c.troops) > 50);
  assert(total() > xp, '성을 지킨 영웅도 경험치를 얻는다');
  valid(s);
  // 오는 동안 동맹이 되면 공격하지 않는다
  foe(s, { arriveAt: s.tick + 1 });
  befriend(s, ['middle']);
  run(s, 1);
  assert.equal(s.reports.length, 2);
  assert.deepEqual(s.foes, {});
});

test('밖에 나간 영웅은 회군시키면 온 만큼의 시간으로 돌아오고, 병력은 성의 병력이 된다', () => {
  const s = fresh(), home = s.cities.home!;
  home.troops = { clubman: 50, slinger: 50 };
  assert(!go(s, { type: 'recall', heroId: A }).ok, '성에 있다');
  assert(go(s, m(A, 'far', 10)).ok);
  run(s, 20);
  const a = () => Object.values(s.armies)[0]!, before = armyAt(s, C, a());
  assert(go(s, { type: 'recall', heroId: A }).ok);
  assert.deepEqual([armyAt(s, C, a()), a().toId], [before, 'home'], '제자리에서 돌아선다');
  valid(s);
  assert(!go(s, { type: 'recall', heroId: A }).ok, '이미 돌아오고 있다');
  run(s, 19);
  assert.equal(s.heroes[A]!.cityId, null);
  run(s, 1);
  assert.deepEqual([s.heroes[A]!.cityId, home.troops, s.armies, s.reports.length], ['home', { clubman: 50, slinger: 50 }, {}, 0]);
  // 연합에서 한 명만 빠져도 나머지는 그대로 간다
  assert(go(s, { type: 'rally', marches: [m(A, boss1.id, 20), m(F, boss1.id, 10)] }).ok);
  assert(go(s, { type: 'recall', heroId: F }).ok);
  run(s, 1);
  assert(s.heroes[F]!.cityId === 'home' && s.heroes[A]!.cityId === null);
  valid(s);
});

test('버전 6 저장에 들판의 부대와 전투 장면의 내용이 더해진다', () => {
  const s: any = fresh();
  go(s, m(A, wild.id, 10));
  run(s, 200);
  delete s.foes;
  delete s.sieges;
  for (const c of Object.values<any>(s.cities)) delete c.captives;
  for (const a of Object.values<any>(s.armies)) { a.fromId = wild.id; delete a.homeId; delete a.from; delete a.camped; delete a.fightAt; delete a.loot; }
  delete s.epoch;
  delete s.world;
  for (const r of s.reports) for (const k of ['defend', 'title', 'heroes', 'rival', 'wall']) delete r[k];
  const d = decode(JSON.stringify({ seq: 1, savedAt: 1, state: { ...s, schemaVersion: 6 } }), C);
  assert(d.ok, (d as any).error);
  assert.equal(d.file.state.schemaVersion, SCHEMA);
  assert.deepEqual([d.file.state.reports[0]!.title, d.file.state.reports[0]!.heroes[0]!.name], [wild.name, s.heroes[A].name]);
  for (const breakIt of [(x: any) => { delete x.foes; }, (x: any) => { x.reports[0].heroes[0].sex = 'x'; }, (x: any) => { x.foes.f1 = { id: 'f1' }; }]) {
    const x: GameState = structuredClone(d.file.state);
    breakIt(x);
    assert(!decode(encode({ seq: 1, savedAt: 1, state: x }), C).ok);
  }
});

const seoul = (h: number, m = 0) => Date.UTC(2026, 11, 31, h - 9, m) / 1000;

test('낮과 밤은 30분마다 바뀌고, 다섯 종족은 낮에, 다섯 종족은 밤에 조금 강하다', () => {
  const s = fresh();
  s.epoch = seoul(12);
  assert(!isNight(s, REAL) && untilTurn(s, REAL) === 1800);
  assert(isNight(s, REAL, 1800) && !isNight(s, REAL, 3600));
  assert.equal(REAL.races.filter(r => r.sun === 'day').length, 5);
  assert.deepEqual([sunPower(s, REAL, 'human'), sunPower(s, REAL, 'undead'), sunPower(s, REAL, 'human', 1800), sunPower(s, REAL, 'undead', 1800)], [16, 0, 0, 16]);
  // 예상 전투력은 떠날 때가 아니라 도착할 때의 낮밤으로 계산한다
  s.cities.home!.troops = { clubman: 100, slinger: 100 };
  const go = m(A, 'middle', 20), day = powers(s, REAL, go)[0].attack;
  s.tick = 1800 - marchTime(s, REAL, go);
  const night = powers(s, REAL, go)[0].attack;
  assert(day > night && day <= night * 1.16, `${day} ${night}`);
});

test('낮밤의 이점은 병력 10%의 차이까지만 뒤집는다', () => {
  const odds = (n: number, sun: number) => { let won = 0; for (let i = 1; i <= 100; i++) if (resolveBattle(REAL.units, [{ troops: { clubman: n, slinger: n }, attack: sun, defense: sun }], { troops: { clubman: 100, slinger: 100 }, attack: 0, defense: 0 }, REAL.rules.retreat, i * 7919).won) won++; return won; };
  const { sunBonus } = REAL.rules;
  assert(odds(90, 0) === 0 && odds(90, sunBonus) > 10 && odds(92, sunBonus) > 35);
  assert(odds(85, sunBonus) <= 2 && odds(80, sunBonus) === 0);
});

test('다른 성끼리 점령하고 동맹을 맺지만, 한국시간 밤 11시부터 아침 7시까지는 공격도 동맹도 사냥도 없다', () => {
  const BUSY: Content = { ...REAL, rules: { ...REAL.rules, foeChance: 100, foeTown: 1, realmWarChance: 100, realmPactChance: 100 } };
  const s = newGame(BUSY, 'first', 9, 'human');
  s.epoch = seoul(7);
  const busy: number[] = [];
  let quiet = '';
  for (let h = 7; h < 7 + 48; h++) {
    const before = JSON.stringify([s.world, s.reports]), dead = Object.keys(s.slain);
    runClosed(s, BUSY, 3600);
    assert.deepEqual(checkState(s, BUSY), []);
    if (resting(s, BUSY)) { assert.equal(JSON.stringify([s.world, s.reports]), before, String(h)); assert(Object.keys(s.slain).every(id => dead.includes(id))); assert(Object.values(s.foes).every(f => f.goneAt !== null)); quiet += `${(h + 1) % 24} `; }
    else busy.push(Object.keys(s.world.lords).length);
  }
  assert.equal(quiet, '23 0 1 2 3 4 5 6 23 0 1 2 3 4 5 6 ');
  const { lords, rise, pacts, news } = s.world;
  assert(Object.keys(lords).length > 5 && pacts.length > 5 && news.length === 12);
  for (const [id, by] of Object.entries(lords)) assert(id !== by && !lords[by] && by !== 'player' && !s.cities[id]);
  // 점령한 성은 더 빨리 큰다
  const big = Object.keys(rise)[0]!, def = realm(s, BUSY, big)!, now = realmLevel(s, def);
  delete rise[big];
  assert(realmLevel(s, def) < now);
  const slow = structuredClone(s);
  runClosed(s, BUSY, 7300);
  for (let i = 0; i < 7300; i++) tick(slow, BUSY);
  assert.deepEqual(s, slow, '꺼 둔 동안에도 똑같이 흐른다');
});

test('빼앗은 성은 본래의 종족을 지킨다: 특색, 병력, 선술집의 영웅, 옛 저장까지', () => {
  const s = fresh(), from = realm(s, C, 'far')!.raceId;
  assert.notEqual(from, 'human');
  strong(s);
  s.sieges.far = { lost: siege(s, C, 'far').max - 1, at: s.tick, shield: 0 };
  assert(go(s, m(A, 'far', 150)).ok);
  run(s, marchTime(s, C, m(A, 'far', 150)) + 1);
  const c = s.cities.far!;
  assert.deepEqual([c.ownerId, c.raceId, s.factions.player!.raceId, s.cities.home!.raceId], ['player', from, 'human', 'human']);
  put(C, c, { tavern: 1, barracks: 1 });
  run(s, 2);
  assert(c.tavern!.offers.every(h => h.raceId === from));
  // 같은 병력과 영웅도 떠나는 성의 종족에 따라 세기가 다르다
  for (const h of Object.values(s.heroes)) h.cityId = 'far';
  s.armies = {};
  const power = (raceId: string) => { c.raceId = raceId; return powers(s, C, m(A, 'start-m1', 50, 'far'))[0].base.attack; };
  assert(power('dragon') > power('angel'));
  c.raceId = from;
  // 버전 15까지는 성에 종족이 없었다. 차지한 성은 본래의 종족으로 돌아간다
  const old: any = structuredClone(s); old.schemaVersion = 15; for (const x of Object.values<any>(old.cities)) delete x.raceId;
  const d = decode(JSON.stringify({ seq: 1, savedAt: 1, state: old }), C);
  assert(d.ok, (d as any).error);
  assert.deepEqual([d.file.state.cities.far!.raceId, d.file.state.cities.home!.raceId], [from, 'human']);
});

test('무기는 같은 계열(근거리, 원거리, 마법)의 영웅이면 누구나 쓰고, 전투에는 든 무기로 나온다', () => {
  const KINDS = { 근거리: ['sword', 'spear', 'blade', 'axe', 'mace'], 원거리: ['bow', 'crossbow'], 마법: ['mage', 'warlock'] };
  for (const [kind, ids] of Object.entries(KINDS)) assert.deepEqual(C.classes.filter(c => c.kind === kind).map(c => c.id).sort(), [...ids].sort());
  const s = fresh(), h = s.heroes[A]!;
  for (const c of C.classes) for (const w of C.classes) {
    h.classId = c.id; const x = give(s, w.id), r = go(s, { type: 'equip', cityId: 'home', itemId: x.id, heroId: A });
    assert.equal(r.ok, c.kind === w.kind, `${c.name}: ${w.weapon}`);
    valid(s);
    for (const y of Object.values(s.items)) y.heroId = null;
    delete s.items[x.id];
  }
  h.classId = 'sword';
  assert.equal(armsOf(s, C, h), 'sword', '무기가 없으면 자기 무기');
  const axe = give(s, 'axe'); assert(go(s, { type: 'equip', cityId: 'home', itemId: axe.id, heroId: A }).ok);
  assert.equal(armsOf(s, C, h), 'axe');
  assert(go(s, m(A, wild.id, 10)).ok); run(s, 400);
  assert.equal(s.reports[0]!.heroes[0]!.arms, 'axe');
  valid(s);
  s.reports[0]!.heroes[0]!.arms = 'x'; assert(checkState(s, C).length, '없는 무기는 저장 검사에 걸린다');
});
