import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame } from '../src/app/game.ts';
import { nextRandom, resolveBattle } from '../src/core/battle.ts';
import { checkContent, type Content } from '../src/core/content.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { buildBlock, cityStats, cityTasks, execute, garrison, headcount, marchTime, position, preyAt, runClosed, siteGone, siteKind, siteLeft, siteSeconds, tick, troopCap, upgradeBlock, winChance, type Command, type GameState } from '../src/core/sim.ts';
import { CONTENT as REAL } from '../src/content/index.ts';
import { CONTENT, put, toV3, newGame } from './help.ts';

// 실제 균형이 바뀌어도 깨지지 않게 종족의 효과를 없앤 자료를 쓴다
const C: Content = structuredClone(CONTENT);
for (const r of C.races) r.effects = [];
Object.assign(C.rules, { retreat: 0, castleLevel: 0, castleAge: 0 });
const RICH = 1e7;
const fresh = (c = C, race?: string) => {
  const s = newGame(c, 'first', 1, race);
  for (const r of c.resources) s.cities.home!.resources[r.id] = RICH;
  return s;
};
const go = (s: GameState, cmd: Command, c = C, actor = 'player') => execute(s, c, actor, cmd);
const run = (s: GameState, n: number, c = C) => { while (n--) tick(s, c); };
const build = (s: GameState, buildingId: string, plot = 0) => go(s, { type: 'build', cityId: 'home', buildingId, plot });
const reload = (s: GameState, c = C) => decode(encode({ seq: 1, savedAt: 1, state: s }), c);
const take = (s: GameState, toId: string, c = C) => {
  const heroId = Object.keys(s.heroes)[0]!;
  s.heroes[heroId]!.level = 30;
  s.cities.home!.troops = { clubman: 170, slinger: 170 };
  assert(go(s, { type: 'march', fromCityId: 'home', toId, heroId, troops: { clubman: 150, slinger: 150 } }, c).ok);
  run(s, 800, c);
  assert.equal(s.heroes[heroId]!.cityId, 'home', '차지하면 저절로 돌아온다');
};

test('건물은 정해진 자리에만 서고, 하나뿐인 건물은 한 채만 짓는다', () => {
  const s = fresh(), c = s.cities.home!;
  assert.deepEqual(c.buildings.town, { defId: 'town', level: 1, plot: 0 });
  const before = structuredClone(s);
  for (const plot of [1, -1, 0.5, NaN]) assert(!build(s, 'warehouse', plot).ok, `${plot}`);
  assert(!build(s, 'town').ok && !build(s, 'nope').ok && !build(s, 'house').ok, '이미 찬 자리');
  assert.deepEqual(s, before);
  assert(build(s, 'warehouse').ok);
  assert(!build(s, 'warehouse').ok, '짓는 중에도 하나로 센다');
  assert.deepEqual(checkState(s, C), []);
});

test('민가 자리는 중앙성의 레벨에 따라 하나씩 열리고, 다 쓰면 더 지을 수 없다', () => {
  const s = fresh(), c = s.cities.home!, last = C.buildings.find(b => b.id === 'house')!.plots.length - 1;
  assert(!build(s, 'house', 2).ok, '아직 열리지 않은 자리');
  assert(build(s, 'house', 1).ok);
  assert.equal(buildBlock(s, C, c, 'house'), '중앙성 레벨 2에 자리가 하나 더 열립니다');
  c.buildings.b99 = { defId: 'house', level: 1, plot: 2 }; // 옛 저장에서 옮겨 온 건물은 열리지 않은 자리에도 선다
  assert.equal(buildBlock(s, C, c, 'house'), '중앙성 레벨 3에 자리가 하나 더 열립니다');
  delete c.buildings.b99;
  c.buildings.town!.level = 12;
  for (let plot = last; plot > 1; plot--) { assert(build(s, 'house', plot).ok, '순서와 상관없이 고른다'); run(s, 200); }
  assert.equal(buildBlock(s, C, c, 'house'), '지을 자리를 모두 썼습니다');
  assert.deepEqual(checkState(s, C), []);
});

test('민가와 농장은 여러 채를 따로 레벨 33까지 올리고 효과를 더한다', () => {
  const s = fresh(), c = s.cities.home!, food = () => cityStats(s, C, c)['produce:food']!, one = food();
  c.buildings.town!.level = 2;
  assert(build(s, 'farm', 1).ok && build(s, 'farm', 2).ok);
  assert.equal(food(), one, '다 지어야 나온다');
  run(s, 200);
  assert.equal(Object.values(c.buildings).filter(b => b.defId === 'farm' && b.level === 1).length, 3);
  assert(Math.abs(food() - one * 3) <= 2);
  put(C, c, { town: 16 });
  c.buildings.farm!.level = 26;
  assert(go(s, { type: 'upgrade', cityId: 'home', at: 'farm' }).ok);
  c.buildings.house!.level = 33;
  assert.equal(upgradeBlock(s, C, c, 'house'), '최고 레벨입니다');
  assert.equal(C.buildings.filter(b => b.plots.length > 1).map(b => `${b.id}${b.levels.length}`).join(), 'house33,farm33,lumber33');
});

test('처음 짓다가 취소하면 자리가 비고, 올리다가 취소하면 건물은 남는다', () => {
  const s = fresh(), c = s.cities.home!, before = Object.keys(c.buildings);
  assert(build(s, 'warehouse').ok && go(s, { type: 'upgrade', cityId: 'home', at: 'farm' }).ok);
  assert(!go(s, { type: 'upgrade', cityId: 'home', at: 'farm' }).ok);
  for (const t of cityTasks(s, 'home', 'build')) assert(go(s, { type: 'cancelTask', taskId: t.id }).ok);
  assert.deepEqual(Object.keys(c.buildings), before);
  assert.equal(c.buildings.farm!.level, 1);
});

test('타일이 있던 버전 11의 저장은 건물이 저마다의 자리로 옮겨지고, 넓힌 값과 남는 건물의 값을 돌려받는다', () => {
  const s = fresh(), old: any = structuredClone(s), c = old.cities.home;
  c.land = 6;
  c.buildings = { town: { defId: 'town', level: 5, x: 0, y: 0 }, farm: { defId: 'farm', level: 1, x: 2, y: 0 }, b1: { defId: 'lab', level: 3, x: 5, y: 5 } };
  for (let i = 0; i < 10; i++) c.buildings[`b${i + 2}`] = { defId: 'house', level: i === 9 ? 0 : i + 1, x: i % 6, y: 2 + Math.floor(i / 6) };
  old.nextId = 20;
  old.tasks = { t1: { id: 't1', cityId: 'home', kind: 'build', buildingId: 'house', at: 'b11', level: 1, paid: { wood: 1 }, startedAt: 0, finishAt: 50 } };
  const r = decode(JSON.stringify({ seq: 1, savedAt: 1, state: { ...old, schemaVersion: 11 } }), C);
  assert(r.ok, JSON.stringify(r));
  const home = r.file.state.cities.home!, houses = Object.values(home.buildings).filter(b => b.defId === 'house');
  assert.deepEqual(home.buildings.b1, { defId: 'lab', level: 3, plot: 0 });
  assert.deepEqual(houses.map(b => b.level).sort((a, b) => a - b), [0, 3, 4, 5, 6, 7, 8, 9], '짓던 것과 레벨이 높은 것이 남는다');
  assert.deepEqual(houses.map(b => b.plot).sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
  const steps = C.buildings.find(b => b.id === 'house')!.levels, paid = steps[0]!.cost.wood! * 2 + steps[1]!.cost.wood!;
  assert.deepEqual([home.resources.gold, home.resources.wood], [RICH + 2000, RICH + paid]);
  assert(!('land' in home));
});

test('제재소는 도시에 다섯 채까지 레벨 33까지 짓고, 같은 레벨의 숲이 더 많이 낸다', () => {
  const s = fresh(REAL), c = s.cities.home!, def = REAL.buildings.find(b => b.id === 'lumber')!;
  assert.deepEqual(Object.values(c.buildings).map(b => [b.defId, b.level]), [['town', 1], ['house', 1], ['farm', 1], ['lumber', 1], ['tavern', 1]], '처음에는 성과 민가, 농장, 제재소, 선술집 한 채씩이다');
  assert.deepEqual([def.plots.length, def.levels.length], [5, 33]);
  c.buildings.town!.level = 12;
  for (let plot = 1; plot < 5; plot++) { assert(build(s, 'lumber', plot).ok); run(s, 200); }
  assert(!build(s, 'lumber', 4).ok);
  const wood = (n: number) => def.levels[n - 1]!.effects.find(e => e.stat === 'produce:wood')!.value;
  REAL.siteKinds.find(k => k.id === 'forest')!.levels.forEach((x, i) => assert(x.perMinute * 60 > wood(i + 1), `Lv.${i + 1}`));
  assert.deepEqual(checkState(s, REAL), []);
});

test('숲과 광산은 지키는 몬스터를 이겨야 차지하고, 레벨이 높을수록 매장량과 생산량이 많고 지키는 힘이 세다', () => {
  for (const k of REAL.siteKinds) for (let i = 1; i < k.levels.length; i++) assert(k.levels[i]!.perMinute > k.levels[i - 1]!.perMinute && k.levels[i]!.reserve > k.levels[i - 1]!.reserve);
  const real = newGame(REAL, 'first', 1), at = (level: number) => { real.sites['home-quarry']!.level = level; const m = preyAt(real, REAL, 'home-quarry')!; assert.equal(m.level, level, '같은 레벨의 몬스터가 지킨다'); assert.equal(m.boss, 0); return m.attack * m.hp * m.count ** 2; };
  for (let n = 2; n <= 20; n++) assert(at(n) > at(n - 1));
  const s = fresh(), c = s.cities.home!, rate = () => cityStats(s, C, c)['produce:stone'] ?? 0;
  c.troops = { clubman: 2 };
  assert(go(s, { type: 'march', fromCityId: 'home', toId: 'home-quarry', heroId: 'human-attack', troops: { clubman: 1 } }).ok);
  run(s, 400);
  assert(!s.reports[0]!.won && s.sites['home-quarry']!.cityId === null && s.heroes['human-attack']!.cityId === 'home', '지면 영웅만 돌아온다');
  assert.equal(rate(), 0);
  take(s, 'home-quarry');
  const r = s.reports[0]!;
  assert.deepEqual([r.won, r.placeId, Object.keys(r.enemy)], [true, 'home-quarry', [preyAt(s, C, 'home-quarry')!.id]]);
  assert(r.xp > 0 && r.loot.gold! > 0, '몬스터를 잡은 것과 똑같이 얻는다');
  assert(rate() >= C.siteKinds[1]!.levels[0]!.perMinute * 60);
  const guard: Command = { type: 'march', fromCityId: 'home', toId: 'home-quarry', heroId: 'human-attack', troops: { slinger: 1 } };
  assert(go(s, guard).ok, '내 것이면 지키러 간다');
  run(s, 400);
  assert(garrison(s, C, 'home-quarry').length === 1 && s.reports[0] === r && !go(s, guard).ok);
  assert(reload(s).ok);
});

test('다 캔 숲은 사라졌다가 때가 되면 다른 자리에 다른 레벨로 다시 생긴다. 꺼 두어도 같다', () => {
  const s = newGame(REAL, 'first', 3), x = s.sites['home-forest']!, kind = siteKind(s, REAL, x.id), was = { x: 62, y: 91 };
  Object.assign(x, { cityId: 'home', until: siteSeconds(kind, x.level) });
  const all = x.left, need = x.until!;
  assert.equal(siteLeft(s, REAL, x), all);
  const slow = structuredClone(s);
  runClosed(s, REAL, need - 1);
  assert(siteLeft(s, REAL, x) <= kind.levels[0]!.perMinute && x.cityId === 'home');
  runClosed(s, REAL, 2);
  assert(siteGone(x) && siteLeft(s, REAL, x) === 0);
  assert(!go(s, { type: 'march', fromCityId: 'home', toId: 'home-forest', heroId: 'human-attack', troops: { clubman: 5 } }, REAL).ok, '사라진 곳으로는 갈 수 없다');
  assert(reload(s, REAL).ok);
  runClosed(s, REAL, REAL.rules.siteBack);
  assert(!siteGone(x) && x.cityId === null && x.at && (x.at.x !== was.x || x.at.y !== was.y));
  assert.equal(x.left, kind.levels[x.level - 1]!.reserve);
  assert(reload(s, REAL).ok);
  run(slow, need + 1 + REAL.rules.siteBack, REAL);
  assert.deepEqual(slow, s);
});

test('성을 빼앗으면 딸린 숲과 광산은 남은 매장량을 지닌 채 주인 없는 땅이 된다', () => {
  const s = fresh(), x = s.sites['far-forest']!, all = x.left;
  Object.assign(x, { cityId: 'far', until: siteSeconds(siteKind(s, C, x.id), x.level) });
  s.cities.far!.troops = {};
  assert(go(s, { type: 'march', fromCityId: 'home', toId: 'far', heroId: 'human-attack', troops: { slinger: 1 } }).ok);
  run(s, 400);
  assert.equal(s.cities.far!.ownerId, 'player');
  assert(x.cityId === null && x.until === null && x.left < all && x.left > all * 0.9);
  assert(reload(s).ok);
});

test('종족마다 특색이 다르고, 고른 종족의 영웅과 효과로 시작한다', () => {
  assert.equal(CONTENT.races.length, 10);
  assert.equal(new Set(CONTENT.races.map(r => JSON.stringify(r.effects))).size, 10);
  const base = fresh(), m = { fromCityId: 'home', toId: 'middle', troops: { clubman: 10 } };
  const as = (race: string) => fresh(CONTENT, race);
  for (const r of CONTENT.races) {
    const s = as(r.id);
    assert.deepEqual(checkState(s, CONTENT), []);
    assert.deepEqual(Object.keys(s.heroes), [`${r.id}-attack`, `${r.id}-finance`]);
    assert.notEqual(s.factions.rival!.raceId, r.id);
    const d = reload(s, CONTENT);
    assert(d.ok);
    assert.deepEqual(d.file.state, s, '다시 열어도 다른 종족의 영웅이 끼어들지 않는다');
  }
  assert(marchTime(as('beast'), CONTENT, m) < marchTime(base, C, m) && marchTime(as('dwarf'), CONTENT, m) > marchTime(base, C, m));
  assert.equal(troopCap(as('demon'), CONTENT, as('demon').heroes['demon-attack']!), 57); // 50 +15%
  const farm = (r: string) => cityStats(as(r), CONTENT, as(r).cities.home!)['produce:food']!;
  assert(farm('beast') > farm('orc') && farm('orc') > farm('demon'));
  // 천족의 성은 치기 어렵다
  const chance = (rival: string, toId: string) => {
    const s = fresh(CONTENT), n = toId === 'far' ? 15 : 3;
    s.cities[toId]!.raceId = rival;
    return Array.from({ length: 80 }, (_, i) => i).find(i => winChance(s, CONTENT, { type: 'march', heroId: 'human-attack', fromCityId: 'home', toId, troops: { clubman: n + i, slinger: n + i } }) > 0.5)!;
  };
  assert(chance('angel', 'far') > chance('beast', 'far'));
});

test('언데드는 전사자 일부가 돌아오고, 승패는 바뀌지 않는다', () => {
  const lost = (race: string) => {
    const c = structuredClone(C);
    c.races.find(r => r.id === 'undead')!.effects = [{ stat: 'revive', value: 25 }];
    const s = fresh(c, race);
    s.sites['home-quarry']!.level = 2;
    s.cities.home!.troops = { clubman: 42 };
    assert(go(s, { type: 'march', fromCityId: 'home', toId: 'home-quarry', heroId: `${race}-attack`, troops: { clubman: 40 } }, c).ok);
    while (!s.reports.length) tick(s, c);
    const r = s.reports[0]!;
    assert.deepEqual(Object.values(s.armies)[0]!.troops, r.left);
    return { won: r.won, n: headcount(r.sent) - headcount(r.left) };
  };
  const human = lost('human'), undead = lost('undead');
  assert(human.n >= 4, '시험이 되려면 전사자가 있어야 한다');
  assert.deepEqual(undead, { won: human.won, n: human.n - Math.floor(human.n * 0.25) });
});

test('병종 강화는 자기 줄에만 쓰이고 단계 순서대로 배운다', () => {
  const units = CONTENT.units, side = (troops: any, rows?: any) => ({ troops, attack: 0, defense: 0, rows });
  const row = (front: number, back: number) => ({ front: { attack: front, defense: front }, back: { attack: back, defense: back } });
  const left = (rows: any, troops: any) => { const r = resolveBattle(units, side(troops, rows), side({ clubman: 40 }), 0, 3); return headcount(r.attacker) * 1000 - headcount(r.defender); };
  assert(left(row(50, 0), { clubman: 40 }) > left(row(0, 50), { clubman: 40 }));
  assert.equal(left(row(0, 50), { clubman: 40 }), left(undefined, { clubman: 40 }));
  assert(left(row(0, 50), { slinger: 40 }) > left(row(50, 0), { slinger: 40 }));
  const s = fresh();
  put(C, s.cities.home!, { lab: 12, town: 12 });
  const study = (techId: string) => go(s, { type: 'research', cityId: 'home', techId }).ok;
  assert(!study('front-attack-2') && study('front-attack-1'));
  run(s, 400);
  assert(study('front-attack-2') && !study('front-attack-3'), '3단계는 청동기부터');
  for (const x of new Set(CONTENT.techs.flatMap(t => t.series ?? []))) assert.equal(CONTENT.techs.filter(t => t.series === x).length, CONTENT.ages.length * 2);
});

test('공개했던 버전의 저장에서 건물, 제재소, 채석장, 짓던 것이 잃는 것 없이 옮겨진다', () => {
  const now = newGame(C, 'first', 1), old = toV3(now), c = old.cities.home;
  Object.assign(c, { population: 100, buildings: { town: 4, house: 4, farm: 3, lumber: 3, warehouse: 2, quarry: 3 }, resources: { food: 10, wood: 20, stone: 30, gold: 40 } });
  const task = (id: string, buildingId: string, level: number, active: boolean) => ({ id, cityId: 'home', kind: 'build', buildingId, level, paid: { wood: 100 }, startedAt: active ? 0 : null, finishAt: active ? 50 : null });
  old.tasks = { t1: task('t1', 'quarry', 4, true), t2: task('t2', 'market', 1, false), t3: task('t3', 'lumber', 4, false) };
  old.nextId = 4;
  const r = decode(JSON.stringify({ seq: 1, savedAt: 1, state: old }), C);
  assert(r.ok, JSON.stringify(r));
  const s = r.file.state, home = s.cities.home!;
  assert.deepEqual(Object.fromEntries(Object.values(home.buildings).map(b => [b.defId, b.level])), { town: 4, house: 6, farm: 5, lumber: 5, warehouse: 2, market: 0, barracks: 1 });
  assert.equal(s.sites['home-quarry']!.cityId, 'home');
  assert.equal(home.population, 100, '캐던 인부가 돌아온다');
  assert(!s.tasks.t1 && s.tasks.t2!.finishAt !== null && s.tasks.t3!.finishAt !== null, '함께 진행한다');
  run(s, 3000);
  assert.deepEqual([home.buildings.market!.level, home.buildings.lumber!.level], [1, 6]);
  assert.deepEqual(checkState(s, C), []);
});

test('버전 12의 저장에서 숲마다 있던 제재소가 도시로 들어오고, 차지한 곳과 인부는 그대로 내 것이다', () => {
  const s = newGame(REAL, 'first', 1), old: any = structuredClone(s), c = old.cities.home, wood = c.resources.wood, people = c.population;
  delete c.buildings.lumber;
  c.buildings.town.level = 6;
  for (const x of Object.values<any>(old.sites)) old.sites[x.id] = { id: x.id, cityId: null, level: 0, workers: 0, troops: { clubman: 9 } };
  Object.assign(old.sites['home-forest'], { cityId: 'home', level: 5, troops: {} });
  Object.assign(old.sites['middle-forest'], { cityId: 'home', level: 0, troops: {} });
  Object.assign(old.sites['far-forest'], { cityId: 'home', level: 2, troops: {} });
  Object.assign(old.sites['home-quarry'], { cityId: 'home', workers: 30, troops: {} });
  old.tasks = { t1: { id: 't1', cityId: 'home', kind: 'build', buildingId: 'lumber', at: 'far-forest', level: 3, paid: { food: 5 }, startedAt: 0, finishAt: 50 } };
  old.nextId = 20;
  const r = decode(JSON.stringify({ seq: 1, savedAt: 1, state: { ...old, schemaVersion: 12, contentVersion: '11' } }), REAL);
  assert(r.ok, JSON.stringify(r));
  const now = r.file.state, home = now.cities.home!, mills = Object.values(home.buildings).filter(b => b.defId === 'lumber');
  assert.deepEqual(mills.map(b => b.level).sort(), [4, 8], '12까지이던 레벨이 20까지로 나뉘었다');
  assert.equal(home.population, people + 30);
  assert(home.resources.wood! >= wood);
  for (const id of ['home-forest', 'middle-forest', 'far-forest', 'home-quarry']) assert(now.sites[id]!.cityId === 'home' && now.sites[id]!.until! > 0, id);
  run(now, 60, REAL);
  assert.deepEqual(mills.map(b => b.level).sort(), [5, 8], '올리던 제재소가 이어서 완성된다');
  assert.deepEqual(checkState(now, REAL), []);
});

test('자원과 병력을 모두 잃어도 어느 종족이든 다시 광산까지 차지할 수 있다', () => {
  for (const r of REAL.races) {
    const s = newGame(REAL, 'first', 1, r.id), c = s.cities.home!;
    c.troops = {};
    s.sites['home-quarry']!.level = 1;
    for (const id of Object.keys(c.resources)) c.resources[id] = 0;
    for (let i = 0; i < 24 * 60 && s.sites['home-quarry']!.cityId === null; i++) {
      go(s, { type: 'build', cityId: 'home', buildingId: 'barracks', plot: 0 }, REAL);
      go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 5 }, REAL);
      if ((c.troops.clubman ?? 0) >= 40) go(s, { type: 'march', fromCityId: 'home', toId: 'home-quarry', heroId: `${r.id}-attack`, troops: { clubman: 40 } }, REAL);
      runClosed(s, REAL, 60);
    }
    assert.equal(s.sites['home-quarry']!.cityId, 'home', r.id);
  }
});

test('건물의 자리와 자원지가 어긋난 저장을 거절한다', () => {
  for (const breakIt of [
    (s: any) => { s.cities.home.buildings.farm.plot = 8; }, (s: any) => { delete s.cities.home.buildings.farm.plot; }, (s: any) => { s.cities.home.buildings.farm.level = 0; }, (s: any) => { s.cities.home.buildings.farm = null; },
    (s: any) => { s.cities.home.buildings.b9 = { defId: 'farm', level: 1, plot: 0 }; }, (s: any) => { s.cities.home.buildings.b9 = { defId: 'town', level: 1, plot: 0 }; }, (s: any) => { s.cities.home.buildings.b99 = { defId: 'house', level: 1, plot: 1 }; },
    (s: any) => { s.cities.home.buildings.b98 = { defId: 'lumber', level: 1, plot: 5 }; }, (s: any) => { delete s.sites; }, (s: any) => { s.sites.ghost = { ...s.sites['home-forest'], id: 'ghost' }; }, (s: any) => { s.sites['home-forest'].cityId = 'middle'; }, (s: any) => { s.sites['home-forest'].cityId = 'home'; },
    (s: any) => { s.sites['home-forest'].left = -1; }, (s: any) => { s.sites['home-quarry'].left = 1e12; }, (s: any) => { s.sites['home-forest'].until = -5; }, (s: any) => { s.sites['home-forest'].level = 0; }, (s: any) => { s.sites['home-forest'].at = { x: 'a', y: 1 }; }, (s: any) => { s.sites['home-forest'].level = 99; }, (s: any) => { s.tasks.t1.at = 'home-quarry'; }, (s: any) => { s.tasks.t1.at = 'farm'; }, (s: any) => { s.factions.player.raceId = 'x'; },
  ]) {
    const s = fresh();
    assert(go(s, { type: 'upgrade', cityId: 'home', at: 'lumber' }).ok);
    s.nextId = 20;
    assert(reload(s).ok);
    breakIt(s);
    assert(!reload(s).ok, breakIt.toString());
  }
});

test('화면에서는 종족을 고를 때까지 시작하지 않고, 고른 종족이 저장된다', () => {
  const data = new Map<string, string>(), store = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, removeItem: (k: string) => { data.delete(k); } };
  const open = () => createGame(CONTENT, store, () => 0, () => 1, true);
  const g = open();
  g.frame(); g.save();
  assert(!g.state && !g.error && !data.size);
  assert(g.restart('elf'));
  assert.equal(open().state!.factions.player!.raceId, 'elf');
});

test('무작위로 짓고 올리고 빼앗아도 저장이 규칙에 맞고, 막힌 명령은 상태를 바꾸지 않는다', () => {
  let seed = 3;
  const random = (n: number) => { const [v, next] = nextRandom(seed); seed = next; return Math.floor(v * n); };
  const pick = <T>(list: T[]) => list[random(list.length)]!;
  for (let game = 0; game < 25; game++) {
    let s = fresh(CONTENT, pick(CONTENT.races).id);
    s.cities.home!.troops = { clubman: 200, slinger: 200 };
    for (let i = 0; i < 120; i++) {
      const c = s.cities.home!, was = structuredClone(s), site = pick(Object.keys(s.sites)), plot = random(9), hero = pick(Object.keys(s.heroes)), b = pick(CONTENT.buildings).id;
      const cmd = pick<Command>([
        { type: 'build', cityId: 'home', buildingId: b, plot }, { type: 'upgrade', cityId: 'home', at: pick([site, ...Object.keys(c.buildings)]) },
        { type: 'march', fromCityId: 'home', toId: pick([site, 'middle']), heroId: hero, troops: { clubman: random(30), slinger: random(30) } }, { type: 'recall', heroId: hero }, { type: 'cancelTask', taskId: pick([...Object.keys(s.tasks), 'none']) },
        { type: 'train', cityId: 'home', unitId: 'clubman', count: 1 + random(10) },
      ]);
      const block = cmd.type === 'build' ? buildBlock(s, CONTENT, c, b) : cmd.type === 'upgrade' ? upgradeBlock(s, CONTENT, c, cmd.at) : null;
      const r = go(s, cmd, CONTENT);
      if (block) assert.deepEqual(r, { ok: false, reason: block });
      if (!r.ok) assert.deepEqual(s, was);
      run(s, random(60), CONTENT);
      assert.deepEqual(checkState(s, CONTENT), []);
      const d = reload(s, CONTENT);
      assert(d.ok);
      assert.deepEqual(d.file.state, s);
      s = d.file.state;
    }
  }
});

test('검사기가 잘못된 종족, 자원지, 마을의 자리를 잡는다', () => {
  for (const breakIt of [
    (c: Content) => { c.races[0]!.effects = [{ stat: 'luck', value: 1 }]; }, (c: Content) => { c.races[0]!.effects = [{ stat: 'attack', value: -80 }]; }, (c: Content) => { c.races[1]!.id = 'human'; }, (c: Content) => { c.races[2]!.icon = ''; c.races[2]!.classes = []; }, (c: Content) => { c.scenarios[0]!.factions[0]!.raceId = 'x'; },
    (c: Content) => { c.scenarios[0]!.sites[0]!.kindId = 'x'; }, (c: Content) => { c.scenarios[0]!.sites[0]!.level = 0; }, (c: Content) => { c.scenarios[0]!.sites[1]!.level = 99; }, (c: Content) => { c.scenarios[0]!.monsters = []; }, (c: Content) => { c.rules.siteCells = 0; }, (c: Content) => { c.scenarios[0]!.sites[1]!.id = 'home'; },
    (c: Content) => { Object.assign(c.scenarios[0]!.sites[0]!, { x: 20, y: 82 }); }, (c: Content) => { c.siteKinds[0]!.resourceId = 'x'; }, (c: Content) => { c.siteKinds[1]!.levels[0]!.perMinute = 0; }, (c: Content) => { c.siteKinds[1]!.levels[2]!.reserve = -1; }, (c: Content) => { c.buildings[0]!.size = 19; }, (c: Content) => { c.buildings[1]!.plots[0]!.x = 39; }, (c: Content) => { c.buildings[1]!.plots[0] = { ...c.buildings[1]!.plots[1]! }; }, (c: Content) => { c.buildings[1]!.plots[0]!.town = 0; }, (c: Content) => { c.buildings[0]!.plots = []; }, (c: Content) => { c.rules.village = 0; },
  ]) {
    const c = structuredClone(CONTENT);
    breakIt(c);
    assert(checkContent(c).length, breakIt.toString());
  }
});

test('금속 광산은 금속을 내고, 하던 게임의 지도에도 몬스터나 숲과 겹치지 않게 생긴다', () => {
  const s = newGame(REAL, 'first', 3), veins = REAL.scenarios[0]!.sites.filter(x => x.kindId === 'vein'), rate = () => cityStats(s, REAL, s.cities.home!)['produce:metal'] ?? 0;
  assert(veins.length > 20);
  assert.equal(rate(), 0);
  Object.assign(s.sites['home-vein']!, { cityId: 'home', until: 9 * 3600 });
  assert(rate() > 0);
  const old = JSON.parse(encode({ seq: 1, savedAt: 1, state: newGame(REAL, 'first', 3) })), busy = veins[5]!.id, free = veins[6]!.id, where = position(s, REAL, busy);
  const mob = REAL.scenarios[0]!.monsters.find(m => !m.boss && !m.water)!.id;
  old.state.wilds[mob] = { ...where, like: mob };
  for (const v of veins) delete old.state.sites[v.id];
  const d = decode(JSON.stringify(old), REAL);
  assert(d.ok, JSON.stringify(d));
  const now = d.file.state;
  assert(now.sites[busy]!.until !== null && now.sites[free]!.until === null && now.sites[free]!.left > 0);
  runClosed(now, REAL, 60);
  const p = position(now, REAL, busy);
  assert(now.sites[busy]!.until === null && Math.hypot(p.x - where.x, p.y - where.y) > 5, '다른 빈자리에 생긴다');
});
