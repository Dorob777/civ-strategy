/* 속국, 친밀도가 바뀐 까닭, 유지비, 돌발 사건, 연대기 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as REAL } from '../src/content/index.ts';
import type { Content } from '../src/core/content.ts';
import { realmLevel } from '../src/core/realm.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { placeName, allied, bag, cityStats, execute, headcount, powers, realm, resting, runClosed, scenario, seen, stock, tick, tribute, upkeep, vassals, type Command, type GameState, type March } from '../src/core/sim.ts';
import { newGame } from './help.ts';

const quiet = { weatherSeconds: 0, bandChance: 0, foeChance: 0, pleaChance: 0, eventChance: 0, realmWars: 0, realmPactChance: 0, sunBonus: 0, offerChance: 0 };
const C: Content = { ...REAL, rules: { ...REAL.rules, ...quiet, captiveChance: 100 } }, R = C.rules;
const A = 'human-attack', F = 'human-finance';
const go = (s: GameState, cmd: Command, content = C) => execute(s, content, 'player', cmd);
const valid = (s: GameState) => { assert.deepEqual(checkState(s, C), []); const d = decode(encode({ seq: 1, savedAt: 1, state: s }), C); assert(d.ok); assert.deepEqual(d.file.state, s); };
const m = (heroId: string, toId: string, n = 60): March => ({ type: 'march', heroId, fromCityId: 'home', toId, troops: { clubman: n, slinger: n } });
const strong = () => { const s = newGame(C, 'first', 1, 'human'); s.nextId = 200; for (const h of Object.values(s.heroes)) h.level = 30; s.cities.home!.troops = { clubman: 2000, slinger: 2000 }; return s; };
const conquer = (s: GameState, id = 'far') => { s.sieges[id] = { lost: 200, at: s.tick, shield: 0 }; assert(go(s, m(A, id)).ok); for (let i = 0; i < 400; i++) tick(s, C); assert(s.cities[id]); return s.cities[id]!; };
const kinds = (s: GameState) => s.annals.map(x => x.kind);

test('함락한 성을 속국으로 삼으면 영웅과 병력은 옮겨 오고, 자원을 바치며, 서로 공격하지 않는다', () => {
  const s = strong(), far = conquer(s), h = far.captives[0]!;
  assert.deepEqual(s.fallen, ['far']);
  assert(tribute(s, C, ['far']).gold! > 0, '정하기 전에 바칠 양을 보여 준다');
  assert(go(s, { type: 'captive', cityId: 'far', heroId: h.id, accept: true }).ok);
  far.troops = { clubman: 7 };
  far.wounded = { slinger: 3 };
  const before = s.cities.home!.troops.clubman!, gold = stock(s, s.cities.home!).gold!, name = far.name;
  assert(go(s, { type: 'vassal', cityId: 'far', accept: true }).ok);
  const r = s.realms.far!;
  assert.deepEqual([s.cities.far, r.vassal, r.ally, r.favor, r.name, s.fallen.length], [undefined, true, false, R.vassalFavor, name, 0]);
  assert.deepEqual([s.heroes[h.id]!.cityId, s.cities.home!.troops.clubman, s.cities.home!.wounded.slinger, stock(s, s.cities.home!).gold], ['home', before + 7, 3, gold]);
  assert.deepEqual([vassals(s), allied(s), seen(s, C, 'far')], [['far'], [], true]);
  valid(s);
  assert.match((go(s, m(A, 'far')) as any).reason, /속국/);
  assert(!go(s, { type: 'propose', realmId: 'far' }).ok);
  // 한 시간마다 바친다
  const due = tribute(s, C), own = cityStats(s, C, s.cities.home!)['produce:gold'] ?? 0;
  assert(due.gold! > 0);
  s.cities.home!.accrued = {};
  runClosed(s, C, 3600 - s.tick % 3600);
  assert(s.cities.home!.resources.gold! >= gold + due.gold! && s.cities.home!.resources.gold! <= gold + due.gold! + own + 1);
  // 독립시키면 다시 남이다
  assert(go(s, { type: 'breakPact', realmId: 'far' }).ok);
  assert.deepEqual([vassals(s), r.favor], [[], R.vassalFavor]);
  assert.deepEqual(kinds(s), ['free', 'vassal', 'take']);
  valid(s);
});

test('속국으로 삼으면 풀려난 포로를 돌려 달라던 요청도 바로 없어진다', () => {
  const s = strong();
  s.epoch = 3 * 3600;
  conquer(s);
  const p = Object.values(s.pleas).find(p => p.kind === 'ransom')!;
  assert(p);
  assert(go(s, { type: 'vassal', cityId: 'far', accept: true }).ok);
  assert(!go(s, { type: 'plea', pleaId: p.id, accept: true }).ok);
  valid(s);
});

test('직접 다스리기로 하면 내 성으로 남는다. 처음 세운 성과 하나뿐인 성, 부대가 오가는 성은 속국이 될 수 없다', () => {
  const s = strong();
  assert(!go(s, { type: 'vassal', cityId: 'home', accept: true }).ok);
  conquer(s);
  assert(!go(s, { type: 'vassal', cityId: 'home', accept: true }).ok);
  assert(go(s, m(A, 'far', 5)).ok);
  const before = structuredClone(s);
  assert(!go(s, { type: 'vassal', cityId: 'far', accept: true }).ok);
  assert.deepEqual(s, before);
  assert(go(s, { type: 'vassal', cityId: 'far', accept: false }).ok);
  assert.deepEqual([s.fallen, s.cities.far!.ownerId], [[], 'player']);
  // 영웅 자리가 모자라면 삼을 수 없다
  runClosed(s, C, 400);
  for (let i = 0; i < R.heroesPerCity; i++) { const id = `h${s.nextId++}`; s.heroes[id] = { ...structuredClone(s.heroes[F]!), id, cityId: 'far' }; }
  delete s.heroes[`h${s.nextId - 1}`];
  assert.match((go(s, { type: 'vassal', cityId: 'far', accept: true }) as any).reason, /자리/);
  valid(s);
});

test('속국은 연합공격에만 병력을 보탠다', () => {
  const s = strong(), target = 'middle', pair = [m(A, target, 10), m(F, target, 10)];
  const alone = powers(s, C, pair[0]!)[0].attack, together = powers(s, C, pair)[0].attack;
  conquer(s);
  s.cities.far!.captives = [];
  assert(go(s, { type: 'vassal', cityId: 'far', accept: true }).ok);
  s.realms.far!.hurt = null;
  assert.equal(powers(s, C, pair[0]!)[0].attack, alone);
  assert(powers(s, C, pair)[0].attack > together);
  assert(go(s, { type: 'rally', marches: pair }).ok);
  runClosed(s, C, 1200);
  assert(s.reports[0]!.placeId === target);
  assert(headcount(s.reports[0]!.sent) === 40, '속국의 병력은 우리 병력으로 세지 않는다');
  valid(s);
});

test('친밀도가 바뀐 까닭을 남기고, 이어지는 같은 까닭은 합친다', () => {
  const s = strong(), home = s.cities.home!, trade = () => { s.realms.middle && (s.realms.middle.giftAt = 0); Object.assign(home.resources, { food: 1000, gold: 0 }); assert(go(s, { type: 'trade', cityId: 'home', realmId: 'middle', give: 'food', take: 'gold' }).ok); };
  trade();
  trade();
  const why = () => s.realms.middle!.why.map(x => [x.kind, x.by]);
  assert.deepEqual(why(), [['trade', 2 * R.tradeFavor]]);
  s.pleas.p1 = { id: 'p1', kind: 'trade', realmId: 'middle', targetId: 'food', take: 'gold', state: 'asked', until: s.tick + 100 };
  assert(go(s, { type: 'plea', pleaId: 'p1', accept: false }).ok);
  assert(go(s, m(A, 'middle')).ok);
  runClosed(s, C, 400);
  assert.deepEqual(why(), [['attack', R.pleaRefuse - 2 * R.tradeFavor], ['refuse', -R.pleaRefuse], ['trade', 2 * R.tradeFavor]]);
  assert.equal(s.realms.middle!.favor, 0);
  valid(s);
});

test('유지비는 성이 하나면 없고, 성이 늘고 멀수록 금화 생산만 줄이며 한도가 있다', () => {
  const s = strong(), home = s.cities.home!;
  assert.equal(upkeep(s, C, home), 0);
  const free = { ...C, rules: { ...R, upkeepMax: 0 } }, far = conquer(s);
  assert.equal(upkeep(s, C, home), R.upkeepCity);
  assert(upkeep(s, C, far) >= R.upkeepCity);
  far.buildings.market!.level = 4;
  const a = cityStats(s, free, far), b = cityStats(s, C, far);
  assert.equal(b['produce:gold'], Math.floor(a['produce:gold']! * (100 - upkeep(s, C, far)) / 100));
  assert.equal(b['produce:food'], a['produce:food']);
  assert.equal(upkeep(s, { ...C, rules: { ...R, upkeepCity: 99 } }, far), R.upkeepMax);
});

test('돌발 사건은 쉬는 시간에는 생기지 않고 하나씩만 기다리며, 고르지 않으면 해 없이 지나간다', () => {
  const E: Content = { ...C, rules: { ...R, eventChance: 100 } }, met = new Set<string>();
  for (let seed = 1; seed <= 24; seed++) {
    const s = newGame(E, 'first', seed, 'human');
    s.epoch = 3 * 3600;
    for (let i = 0; i < 30; i++) {
      const before = s.event?.until, had = !!s.event;
      runClosed(s, E, 3600);
      if (!had && resting(s, E)) assert.equal(s.event, null);
      if (had && s.event) assert(s.event.until === before || s.event.until > before!);
      if (s.event) met.add(s.event.id);
      valid(s);
    }
  }
  assert.equal(met.size, C.events.length);
});

test('사건마다 고른 대로 치르고 얻으며, 결과를 확인하면 끝난다', () => {
  for (const e of C.events) for (const [i, x] of e.choices.entries()) for (const roll of [1, 2, 3, 4]) {
    const s = strong(), home = s.cities.home!;
    s.rng = roll * 1234567;
    for (const h of Object.values(s.heroes)) h.level = 1;
    Object.assign(home.resources, { food: 500, wood: 0, stone: 0, gold: 500, ore: 0 });
    home.population = 0;
    s.event = { id: e.id, until: s.tick + 100, done: null };
    const before = structuredClone(home.resources);
    assert(!go(s, { type: 'event', choice: 99 }).ok);
    assert(go(s, { type: 'event', choice: i }).ok);
    const { won, item } = s.event!.done!;
    assert(x.chance !== undefined || won);
    for (const id of Object.keys(before)) assert.equal(home.resources[id], before[id]! - (x.cost?.[id] ?? 0) + (won ? x.gain?.[id] ?? 0 : 0), `${e.id} ${i} ${id}`);
    assert.equal(!!item, !!(won && x.item));
    assert.equal(bag(s).length, Number(!!item));
    assert.equal(home.population, won ? x.people ?? 0 : 0);
    if (x.favor) assert.deepEqual(Object.values(s.realms).filter(r => r.favor).map(r => [r.favor, r.why[0]!.kind]), [1, 2, 3].map(() => [x.favor, 'event']));
    if (x.xp) assert(Object.values(s.heroes).every(h => h.level > 1 || h.xp > 0));
    valid(s);
    assert(go(s, { type: 'event', choice: 0 }).ok);
    assert.equal(s.event, null);
    assert(!go(s, { type: 'event', choice: 0 }).ok);
  }
  // 치를 것이 없으면 고를 수 없고 아무것도 바뀌지 않는다
  const s = strong();
  s.cities.home!.resources.gold = 0;
  s.event = { id: 'merchant', until: 100, done: null };
  const before = structuredClone(s);
  assert(!go(s, { type: 'event', choice: 0 }).ok);
  assert.deepEqual(s, before);
});

test('버전 10의 저장을 잃는 것 없이 이어받는다', () => {
  const s = strong();
  s.realms.middle = { name: null, favor: 40, ally: true, word: null, giftAt: 5, hurt: null, vassal: false, why: [] };
  const { event, fallen, annals, ...old }: any = structuredClone(s);
  for (const r of Object.values<any>(old.realms)) { delete r.vassal; delete r.why; }
  const d = decode(JSON.stringify({ seq: 1, savedAt: 1, state: { ...old, schemaVersion: 10 } }), C);
  assert(d.ok && d.migratedFrom === 10);
  assert.deepEqual(d.file.state, s);
});

test('보스는 처음 쓰러뜨렸을 때만, 동맹과 잃은 성은 그때마다 연대기에 남는다', () => {
  const s = strong(), boss = scenario(s, C).monsters.find(x => x.boss === 1)!;
  for (let i = 0; i < 2; i++) {
    delete s.slain[boss.id];
    const a = Object.values(s.armies)[0];
    assert(go(s, a ? { type: 'march', heroId: A, fromCityId: 'home', toId: boss.id, troops: a.troops } : m(A, boss.id)).ok);
    while (!s.reports[i] || Object.values(s.armies).some(a => !a.camped)) runClosed(s, C, 60);
    assert(s.reports[0]!.won);
  }
  assert.deepEqual(kinds(s), ['boss']);
  s.realms.middle = { name: null, favor: 100, ally: false, word: 'offer', giftAt: 0, hurt: null, vassal: false, why: [] };
  assert(go(s, { type: 'answer', realmId: 'middle', accept: true }).ok);
  assert(go(s, { type: 'breakPact', realmId: 'middle' }).ok);
  assert.deepEqual(kinds(s), ['broke', 'ally', 'boss']);
  assert(realmLevel(s, realm(s, C, 'middle')!) > 0);
  valid(s);
});

test('내 성의 이름은 새 게임마다 세계의 도시 가운데 하나로 정해지고, 다른 성과 겹치지 않는다', () => {
  const names = new Set<string>(), ids = [...C.scenarios[0]!.realms.map(r => r.id), 'home'];
  for (let seed = 0; seed < 40; seed++) {
    const s = newGame(C, 'first', seed);
    assert.deepEqual(checkState(s, C), []);
    assert.equal(new Set(ids.map(id => placeName(s, C, id))).size, ids.length);
    names.add(s.cities.home!.name);
  }
  assert(names.size > 30);
});
