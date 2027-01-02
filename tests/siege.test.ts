/* 성의 내구도, 약탈, 보호막, 귀환, 전투의 손실, 들판에 머물기, 포로, 내 성의 함락 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as REAL } from '../src/content/index.ts';
import { raise, newGame } from './help.ts';
import { josa, oath } from '../src/content/lines.ts';
import type { Content } from '../src/core/content.ts';
import { realmTroops } from '../src/core/realm.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { armyAt, castleBonus, cityHeroes, defence, execute, garrison, headcount, lossRate, position, realm, runClosed, siege, siteKind, siteSeconds, threats, tick, type Command, type FoeState, type GameState, type March } from '../src/core/sim.ts';

const C: Content = { ...REAL, rules: { ...REAL.rules, weatherSeconds: 0, bandChance: 0, foeChance: 0, pleaChance: 0, eventChance: 0, realmWars: 0, realmPactChance: 0, sunBonus: 0, captiveChance: 100 } }, R = C.rules;
const A = 'human-attack', F = 'human-finance', S = C.scenarios[0]!, wild = S.monsters.find(m => m.id === 'start-m1')!;
const go = (s: GameState, cmd: Command) => execute(s, C, 'player', cmd);
const run = (s: GameState, n: number) => { while (n--) tick(s, C); };
const valid = (s: GameState) => { assert.deepEqual(checkState(s, C), []); const d = decode(encode({ seq: 1, savedAt: 1, state: s }), C); assert(d.ok); assert.deepEqual(d.file.state, s); };
const m = (heroId: string, toId: string, n = 60, fromCityId = 'home'): March => ({ type: 'march', heroId, fromCityId, toId, troops: { clubman: n, slinger: n } });
const strong = () => { const s = newGame(C, 'first', 1, 'human'); for (const h of Object.values(s.heroes)) h.level = 30; s.cities.home!.troops = { clubman: 2000, slinger: 2000 }; return s; };
const foe = (s: GameState, toId = 'home'): FoeState => { const id = `f${s.nextId++}`; return s.foes[id] = { id, realmId: 'middle', name: '적장', sex: 'm', classId: 'sword', level: 2, troops: { clubman: 40, slinger: 40 }, toId, departAt: s.tick, arriveAt: s.tick + 1, goneAt: null, bandId: null }; };
/** 들판 광산을 내 것으로 한다 */
const hold = (s: GameState) => Object.assign(s.sites['home-quarry']!, { cityId: 'home', until: s.tick + siteSeconds(siteKind(s, C, 'home-quarry'), s.sites['home-quarry']!.level) });

test('성은 한 번에 함락되지 않는다. 이길 때마다 약탈하고 내구도를 깎고, 15분 보호막 뒤에 다시 칠 수 있다', () => {
  const s = strong(), home = s.cities.home!, { max } = siege(s, C, 'far');
  for (let hit = 1; !s.cities.far; hit++) {
    assert(hit < 6);
    const food = home.resources.gold!, before = siege(s, C, 'far').left;
    assert(go(s, m(A, 'far')).ok, String(hit));
    while (!s.armies[Object.keys(s.armies)[0]!] || s.reports.length < hit) run(s, 1);
    const r = s.reports[0]!, back = Object.values(s.armies)[0]!;
    assert(r.won && r.wall && back.toId === 'home' && !back.camped, '성을 치면 무조건 돌아온다');
    assert(!go(s, { type: 'recall', heroId: A }).ok);
    assert.equal(r.wall.left, Math.max(0, siege(s, C, 'far').max === max ? before - R.wallHit : r.wall.left));
    assert.equal(siege(s, C, 'far').shield, R.shieldSeconds);
    valid(s);
    if (s.cities.far) break;
    assert(r.loot.gold! > 0 && home.resources.gold! < food + r.loot.gold!, '약탈품은 부대가 들고 온다');
    run(s, 400);
    assert(home.resources.gold! >= food + r.loot.gold!, '성에 닿으면 들어온다');
    assert.equal(s.heroes[A]!.cityId, 'home');
    assert.match((go(s, m(A, 'far')) as any).reason, /보호막/);
    run(s, R.shieldSeconds - 400);
  }
  const c = s.cities.far!;
  assert.equal(c.ownerId, 'player');
  assert.deepEqual([siege(s, C, 'far').left, headcount(c.troops)], [siege(s, C, 'far').max, 0], '새 주인의 내구도는 가득 찬다');
  // 내구도는 시간이 지나면 회복한다
  s.sieges.middle = { lost: 40, at: s.tick, shield: 0 };
  const full = siege(s, C, 'middle').left;
  s.tick += 2 * 3600;
  assert(siege(s, C, 'middle').left >= full + 2 * R.wallHeal);
});

test('연합공격은 저마다 바로 떠나 기다리다가 가장 늦은 영웅이 닿을 때 싸우고, 약탈품을 나눠 제 성으로 가져간다', () => {
  const s = strong();
  s.cities.middle = { ...structuredClone(s.cities.home!), id: 'middle', name: '둘째 성', resources: {}, troops: { clubman: 60, slinger: 60 } };
  s.heroes[F]!.cityId = 'middle';
  hold(s);
  assert(go(s, m(F, 'home-quarry', 30, 'middle')).ok); // 숲과 광산을 지키던 영웅도 함께 간다
  run(s, 400);
  const camped = Object.values(s.armies)[0]!;
  assert(camped.camped);
  const join: March = { type: 'march', heroId: F, fromCityId: 'middle', toId: 'far', troops: camped.troops };
  assert(!go(s, { type: 'rally', marches: [m(A, 'home'), join] }).ok);
  assert(go(s, { type: 'rally', marches: [m(A, 'far'), join] }).ok);
  const list = Object.values(s.armies), fightAt = Math.max(...list.map(a => a.arriveAt)), early = list.find(a => a.arriveAt < fightAt)!;
  assert(list.length === 2 && list.every(a => a.departAt === s.tick && a.fightAt === fightAt));
  valid(s);
  run(s, early.arriveAt - s.tick);
  assert.equal(s.reports.length, 0, '먼저 온 영웅은 기다린다');
  assert.deepEqual(armyAt(s, C, early), position(s, C, 'far'));
  const slow = structuredClone(s);
  run(s, fightAt - s.tick);
  const r = s.reports[0]!;
  assert(r.won && r.placeId === 'far' && r.heroes.length === 2 && r.wall!.left > 0);
  assert(Object.values(s.armies).every(a => a.toId === a.homeId && a.loot.gold! >= Math.floor(r.loot.gold! / 2)));
  valid(s);
  const mine = Object.values(s.armies).find(a => a.heroId === F)!, gold = () => s.cities.middle!.resources.gold ?? 0;
  run(s, mine.arriveAt - s.tick - 1);
  const before = gold();
  run(s, 1);
  assert(gold() - before >= mine.loot.gold! && gold() - before <= mine.loot.gold! + 2, '성에 닿을 때 들어온다');
  run(s, 1000);
  assert.deepEqual([s.heroes[A]!.cityId, s.heroes[F]!.cityId, s.armies], ['home', 'middle', {}]);
  assert.equal(headcount(s.cities.home!.troops) + headcount(s.cities.middle!.troops), 4000 - 120 + 120 - 60 + headcount(r.left));
  // 가장 늦는 영웅을 부르면 남은 영웅은 더 기다리지 않는다
  assert(go(slow, { type: 'recall', heroId: list.find(a => a !== early)!.heroId }).ok);
  run(slow, 1);
  assert.deepEqual([slow.reports[0]!.placeId, slow.reports[0]!.heroes.length], ['far', 1]);
});

test('성은 그 안의 모든 영웅과 병력이 함께 지키고, 성의 레벨과 시대가 오를수록 강하다', () => {
  const s = strong(), c = s.cities.home!, both = defence(s, C, 'home');
  assert.equal(castleBonus(s, C, 'home'), R.castleLevel + R.castleAge);
  s.heroes[F]!.cityId = null;
  const one = defence(s, C, 'home');
  assert(both.hero.attack > one.hero.attack && both.hero.defense > one.hero.defense);
  s.heroes[F]!.cityId = 'home';
  Object.values(c.buildings).find(b => b.defId === 'town')!.level = 11;
  const high = defence(s, C, 'home');
  assert(Math.abs(high.attack / both.attack - 1.21 / 1.11) < 0.01 && Math.abs(high.defense / both.defense - 1.21 / 1.11) < 0.01);
  c.ageId = s.factions.player!.ageId = 'iron';
  assert.equal(castleBonus(s, C, 'home'), 11 * R.castleLevel + 3 * R.castleAge);
  // 병력이 없어도 강한 영웅들이 성을 지킨다
  c.troops = {};
  foe(s).troops = { clubman: 5 };
  run(s, 1);
  assert(s.reports[0]!.won && s.reports[0]!.heroes.length === 2);
  valid(s);
});

test('먼저 온 부대가 이겨 보호막이 생기면, 뒤따르던 부대는 싸우지 않고 돌아온다', () => {
  const s = strong();
  assert(go(s, m(A, 'far')).ok && go(s, m(F, 'far', 10)).ok);
  run(s, 1000);
  assert.equal(s.reports.length, 1);
  assert.deepEqual([cityHeroes(s, 'home').length, s.armies], [2, {}]);
  assert.equal(headcount(s.cities.home!.troops), 4000 - headcount(s.reports[0]!.sent) + headcount(s.reports[0]!.left));
});

test('이겨도 상대의 전투력에 견준 만큼 잃고, 지면 영웅만 남는다', () => {
  const s = strong(), few = lossRate(s, C, m(A, 'far', 60)), many = lossRate(s, C, m(A, 'far', 150));
  assert(few > many && many > 0 && few < 0.95);
  assert(go(s, m(A, 'far', 60)).ok);
  run(s, 400);
  const r = s.reports[0]!;
  assert(Math.abs(headcount(r.left) / 120 - (1 - few)) < 0.03, `${headcount(r.left)} ${few}`);
  assert.deepEqual([r.enemyLeft, r.rounds.at(-1)], [{}, [headcount(r.left), 0]]);
  // 전멸한 수비군은 조금씩 다시 찬다
  const def = realm(s, C, 'far')!, n = headcount(realmTroops(s, C, def));
  run(s, R.realmHeal / 2);
  assert(headcount(realmTroops(s, C, def)) > n);
  const t = newGame(C, 'first', 1, 'human');
  assert(go(t, m(A, 'far', 1)).ok);
  run(t, 200);
  assert.deepEqual([t.reports[0]!.won, t.reports[0]!.left], [false, {}]);
  run(t, 400);
  assert.equal(t.heroes[A]!.cityId, 'home');
});

test('사냥에서 이기면 저절로 돌아온다', () => {
  const s = strong(), all = headcount(s.cities.home!.troops);
  assert(go(s, m(A, wild.id)).ok);
  while (!s.reports.length) tick(s, C);
  const a = Object.values(s.armies)[0]!;
  assert(s.reports[0]!.won && !a.camped && a.toId === 'home' && a.arriveAt > s.tick);
  valid(s);
  run(s, a.arriveAt - s.tick);
  assert.deepEqual([s.heroes[A]!.cityId, headcount(s.cities.home!.troops)], ['home', all - headcount(s.reports[0]!.sent) + headcount(s.reports[0]!.left)]);
});

test('내 숲과 광산에는 부대를 머물게 해 지키고, 이어서 다른 곳을 치거나 부를 수 있다', () => {
  const s = strong();
  hold(s);
  assert(go(s, m(A, 'home-quarry')).ok);
  run(s, 400);
  const [a] = garrison(s, C, 'home-quarry');
  assert(a!.camped && a!.heroId === A && !s.reports.length);
  valid(s);
  const slow = structuredClone(s);
  runClosed(s, C, 3000); for (let i = 0; i < 3000; i++) tick(slow, C);
  assert.deepEqual(s, slow);
  assert(!go(s, { ...m(A, wild.id), troops: { clubman: 1 } }).ok, '부대는 모두 함께 움직인다');
  assert(go(s, { ...m(A, wild.id), troops: garrison(s, C, 'home-quarry')[0]!.troops }).ok);
  run(s, 800);
  assert(s.reports[0]!.won && s.heroes[A]!.cityId === 'home' && !garrison(s, C, 'home-quarry').length);
  // 다 캐면 지키던 부대는 저절로 돌아온다
  assert(go(s, m(A, 'home-quarry')).ok);
  run(s, 400);
  s.sites['home-quarry']!.until = s.tick + 1;
  run(s, 400);
  assert.equal(s.heroes[A]!.cityId, 'home');
  valid(s);
});

test('적이 내 숲과 광산을 빼앗으러 온다. 지키는 부대가 이기면 그대로 머물고, 없거나 지면 빼앗긴다', () => {
  for (const [guard, enemy, kept] of [[0, 5, false], [150, 5, true], [1, 400, false]] as const) {
    const s = strong(), site = s.sites['home-quarry']!;
    hold(s);
    if (guard) { assert(go(s, m(A, site.id, guard)).ok); run(s, 400); }
    foe(s, site.id).troops = { clubman: enemy };
    assert.deepEqual(threats(s).map(f => f.toId), [site.id]);
    valid(s);
    run(s, 1);
    const r = s.reports[0]!;
    assert.deepEqual([r.won, r.placeId, site.cityId, garrison(s, C, site.id).length, threats(s).length], [kept, site.id, kept ? 'home' : null, Number(kept), 0]);
    valid(s);
    run(s, 800);
    assert.equal(s.heroes[A]!.cityId, kept ? null : 'home');
    valid(s);
  }
});

/** far를 함락해 포로를 얻는다 */
const conquer = (s: GameState) => { s.sieges.far = { lost: 200, at: s.tick, shield: 0 }; assert(go(s, m(A, 'far')).ok); run(s, 400); return s.cities.far!; };

test('함락한 성을 지키던 영웅을 사로잡아 받아들이거나 처형한다', () => {
  for (const accept of [true, false]) {
    const s = strong(), c = conquer(s), h = c.captives[0]!;
    assert(h.grade >= 1 && h.level >= 1 && h.name === s.reports[0]!.rival!.name, '맞서 싸운 장수다');
    valid(s);
    assert(!go(s, { type: 'captive', cityId: 'home', heroId: h.id, accept }).ok);
    assert(go(s, { type: 'captive', cityId: 'far', heroId: h.id, accept }).ok);
    assert(!go(s, { type: 'captive', cityId: 'far', heroId: h.id, accept }).ok);
    assert.equal(s.heroes[h.id]?.cityId, accept ? 'far' : undefined);
    assert(!c.captives.some(x => x.id === h.id));
    valid(s);
  }
});

test('내 성도 내구도가 다하면 함락되고, 영웅은 다른 성으로 물러난다. 마지막 성은 버틴다', () => {
  const s = strong(), c = conquer(s);
  s.heroes[F]!.cityId = 'far';
  c.captives = [];
  const stock = c.resources.gold!;
  s.sieges = {};
  foe(s, 'far');
  run(s, 1);
  assert(s.cities.far && s.reports[0]!.wall!.left > 0 && c.resources.gold! < stock);
  foe(s, 'far');
  run(s, 1);
  assert.equal(s.reports.filter(r => r.defend).length, 1, '보호막이 있으면 공격하지 못한다');
  s.sieges.far = { lost: 100000, at: s.tick, shield: 0 };
  foe(s, 'far');
  run(s, 1);
  assert.deepEqual([s.cities.far, s.heroes[F]!.cityId, s.reports[0]!.wall!.left, s.world.lords.far], [undefined, 'home', 0, 'middle']);
  assert(realm(s, C, 'far'), '다시 다른 성이 된다');
  valid(s);
  // 마지막 성
  s.cities.home!.troops = {};
  s.sieges.home = { lost: 100000, at: s.tick, shield: 0 };
  foe(s);
  run(s, 1);
  assert(!s.reports[0]!.won && s.cities.home!.ownerId === 'player' && siege(s, C, 'home').left === 1);
  valid(s);
});

test('처음 시작한 성이 함락되면 적이 지키는 성이 되고, 되찾을 수 있다. 밖에 있던 부대는 다른 성으로 돌아간다', () => {
  const s = strong();
  conquer(s);
  hold(s);
  assert(go(s, m(A, 'home-quarry')).ok);
  run(s, 400);
  s.cities.home!.troops = {};
  s.heroes[F]!.cityId = 'far';
  s.sieges.home = { lost: 100000, at: s.tick, shield: 0 };
  foe(s);
  run(s, 1);
  assert.equal(s.cities.home!.ownerId, null);
  assert.equal(Object.values(s.armies)[0]!.homeId, 'far');
  valid(s);
  assert.equal(s.sites['home-quarry']!.cityId, null);
  run(s, 1000);
  assert.equal(s.heroes[A]!.cityId, 'far', '지키던 곳도 잃어 저절로 돌아온다');
  s.sieges.home = { lost: 100000, at: s.tick, shield: 0 };
  s.cities.far!.troops = { clubman: 500, slinger: 500 };
  assert(go(s, m(A, 'home', 150, 'far')).ok);
  run(s, 400);
  assert.equal(s.cities.home!.ownerId, 'player');
  valid(s);
});

test('성이 함락돼도 짓던 건물이 남지 않고, 이미 다른 성으로 가던 영웅은 제 자리에 들어간다', () => {
  const s = strong(), far = conquer(s), home = s.cities.home!, hero = s.heroes[A]!;
  far.captives = [];
  s.heroes[F]!.cityId = 'far';
  for (let i = 1; i < R.heroesPerCity - 1; i++) s.heroes[`h${900 + i}`] = { ...structuredClone(hero), id: `h${900 + i}`, name: `영웅${i}`, cityId: 'far' };
  s.nextId = 1000;
  Object.assign(home.resources, { food: 900, wood: 900, stone: 900 });
  assert(raise(s, C, 'home', 'warehouse').ok);
  assert(go(s, m(A, 'far')).ok);
  home.troops = {};
  s.sieges.home = { lost: 100000, at: s.tick, shield: 0 };
  foe(s);
  run(s, 1);
  assert.equal(home.ownerId, null);
  assert(Object.values(home.buildings).every(b => b.level > 0));
  valid(s);
  run(s, 1000);
  assert.equal(s.heroes[A]?.cityId, 'far');
  valid(s);
});

test('영웅마다 충성의 말이 다르고, 같은 영웅은 늘 같은 말을 한다', () => {
  const all = Array.from({ length: 300 }, (_, i) => oath(`h${i}`, `이름${i}`, '새벽성'));
  assert.deepEqual(oath('h1', '이름1', '새벽성'), all[1]);
  assert(new Set(all.map(x => x.voice)).size === 10 && new Set(all.map(x => x.text)).size > 150);
  assert(all.every(x => !/[{}]/.test(x.text)));
});

test('조사는 앞 글자의 받침에 맞춘다', () => {
  assert.equal(josa('서울을(를) 광주을(를) 서울(으)로 광주(으)로 부산(으)로 카엘이라(라) 미라이다(다)'), '서울을 광주를 서울로 광주로 부산으로 카엘이라 미라다');
  for (let i = 0; i < 300; i++) for (const n of ['카엘', '미라']) assert.doesNotMatch(oath(`h${i}`, n, '서울').text, /[가-힣]\([가-힣]+\)|서울를|카엘라|미라이라/);
});
