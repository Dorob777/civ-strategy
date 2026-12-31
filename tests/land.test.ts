import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame } from '../src/app/game.ts';
import { nextRandom, resolveBattle } from '../src/core/battle.ts';
import { checkContent, type Content } from '../src/core/content.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { buildBlock, cityStats, cityTasks, execute, headcount, marchTime, newGame, tick, troopCap, upgradeBlock, winChance, type Command, type GameState } from '../src/core/sim.ts';
import { CONTENT, put, toV3 } from './help.ts';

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
  s.sites[toId]!.troops = {};
  const heroId = Object.keys(s.heroes)[0]!;
  assert(go(s, { type: 'march', fromCityId: 'home', toId, heroId, troops: { slinger: 1 } }, c).ok);
  run(s, 400, c);
  assert(go(s, { type: 'recall', heroId }, c).ok, '이기면 그 자리에 머문다');
  run(s, 400, c);
  assert.equal(s.heroes[heroId]!.cityId, 'home');
};

test('건물은 정해진 자리에만 서고, 하나뿐인 건물은 한 채만 짓는다', () => {
  const s = fresh(), c = s.cities.home!;
  assert.deepEqual(c.buildings.town, { defId: 'town', level: 1, plot: 0 });
  const before = structuredClone(s);
  for (const plot of [1, -1, 0.5, NaN]) assert(!build(s, 'warehouse', plot).ok, `${plot}`);
  assert(!build(s, 'lumber').ok, '제재소는 도시 안에 지을 수 없다');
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
  for (let plot = last; plot > 1; plot--) { assert(build(s, 'house', plot).ok, '순서와 상관없이 고른다'); run(s, 100); }
  assert.equal(buildBlock(s, C, c, 'house'), '지을 자리를 모두 썼습니다');
  assert.deepEqual(checkState(s, C), []);
});

test('민가와 농장은 여러 채를 따로 레벨 20까지 올리고 효과를 더한다', () => {
  const s = fresh(), c = s.cities.home!, food = () => cityStats(s, C, c)['produce:food']!, one = food();
  c.buildings.town!.level = 2;
  assert(build(s, 'farm', 1).ok && build(s, 'farm', 2).ok);
  assert.equal(food(), one, '다 지어야 나온다');
  run(s, 100);
  assert.equal(Object.values(c.buildings).filter(b => b.defId === 'farm' && b.level === 1).length, 3);
  assert(Math.abs(food() - one * 3) <= 2);
  put(C, c, { town: 12 });
  c.buildings.farm!.level = 19;
  assert(go(s, { type: 'upgrade', cityId: 'home', at: 'farm' }).ok);
  c.buildings.house!.level = 20;
  assert.equal(upgradeBlock(s, C, c, 'house'), '최고 레벨입니다');
  assert.equal(C.buildings.filter(b => b.plots.length > 1).map(b => `${b.id}${b.levels.length}`).join(), 'house20,farm20');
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

test('제재소는 차지한 숲에만 짓고, 채석장은 차지한 뒤 넣은 인부만큼 석재가 나온다', () => {
  const s = fresh(), c = s.cities.home!, rate = (r: string) => cityStats(s, C, c)[`produce:${r}`] ?? 0;
  assert.equal(rate('wood') + rate('stone'), 0);
  assert(go(s, { type: 'upgrade', cityId: 'home', at: 'home-forest' }).ok);
  assert(!go(s, { type: 'upgrade', cityId: 'home', at: 'middle-forest' }).ok, '내 숲이 아니다');
  run(s, 60);
  assert(rate('wood') > 0);
  const staff = (count: number, siteId = 'home-quarry') => go(s, { type: 'workers', cityId: 'home', siteId, count }).ok;
  assert(!staff(5), '아직 차지하지 않았다');
  take(s, 'home-quarry');
  const people = c.population, before = structuredClone(s);
  for (const n of [-1, 0.5, NaN, 51]) assert(!staff(n));
  assert(!staff(1, 'home-forest'));
  assert.deepEqual(s, before);
  assert(staff(50));
  assert.deepEqual([c.population, rate('stone')], [people - 50, Math.floor(50 * C.siteKinds[1]!.perWorker! * 1.1)]); // 재정형 영웅 10%
  run(s, 3600);
  assert(c.population + 50 <= cityStats(s, C, c).popCap!, '인부도 인구 한도에 든다');
  assert(staff(0));
  assert.equal(rate('stone'), 0);
  assert(!go(s, { type: 'march', fromCityId: 'home', toId: 'home-quarry', heroId: 'human-attack', troops: { slinger: 1 } }).ok, '이미 내 것');
  assert(reload(s).ok);
});

test('적의 자원지를 빼앗으면 제재소는 다시 지어야 하고, 인부는 적의 도시로 돌아간다', () => {
  const s = fresh(), far = s.cities.far!, people = far.population;
  assert(go(s, { type: 'upgrade', cityId: 'far', at: 'far-forest' }, C, 'rival').ok || upgradeBlock(s, C, far, 'far-forest'));
  put(C, far, { town: 3 });
  Object.assign(far.resources, { food: RICH, stone: RICH });
  assert(cityTasks(s, 'far', 'build').length || go(s, { type: 'upgrade', cityId: 'far', at: 'far-forest' }, C, 'rival').ok);
  for (const t of Object.values(s.tasks)) t.finishAt = 1e6;
  take(s, 'far-forest');
  assert.deepEqual(s.sites['far-forest'], { id: 'far-forest', cityId: 'home', level: 0, workers: 0, troops: {} });
  assert.deepEqual(s.tasks, {});
  assert(go(s, { type: 'upgrade', cityId: 'home', at: 'far-forest' }).ok);
  assert.deepEqual([s.reports[0]!.placeId, s.reports[0]!.won, s.reports[0]!.loot], ['far-forest', true, {}]);
  take(s, 'far-quarry');
  assert.equal(s.sites['far-quarry']!.cityId, 'home');
  assert(far.population >= people + 40);
  assert(reload(s).ok);
});

test('자원지에서 지면 주인이 그대로이고 영웅만 돌아온다', () => {
  const s = fresh();
  s.sites['home-quarry']!.troops = { clubman: 500 };
  assert(go(s, { type: 'march', fromCityId: 'home', toId: 'home-quarry', heroId: 'human-attack', troops: { clubman: 5 } }).ok);
  run(s, 200);
  assert.equal(s.sites['home-quarry']!.cityId, null);
  assert(!s.reports[0]!.won && s.heroes['human-attack']!.cityId === 'home');
  assert.deepEqual(s.reports[0]!.left, {});
});

test('성을 빼앗으면 딸린 자원지는 주인 없는 땅이 된다', () => {
  const s = fresh();
  s.cities.far!.troops = {};
  assert(go(s, { type: 'march', fromCityId: 'home', toId: 'far', heroId: 'human-attack', troops: { slinger: 1 } }).ok);
  run(s, 400);
  assert.equal(s.cities.far!.ownerId, 'player');
  for (const id of ['far-forest', 'far-quarry']) assert.deepEqual(s.sites[id], { id, cityId: null, level: 0, workers: 0, troops: {} });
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
  assert.equal(troopCap(as('demon'), CONTENT, as('demon').heroes['demon-attack']!), 60);
  const farm = (r: string) => cityStats(as(r), CONTENT, as(r).cities.home!)['produce:food']!;
  assert(farm('beast') > farm('orc') && farm('orc') > farm('demon'));
  // 천족의 성은 치기 어렵지만, 성벽이 없는 자원지에서는 차이가 없다
  const chance = (rival: string, toId: string) => {
    const s = fresh(CONTENT), n = toId === 'far' ? 15 : 3;
    s.factions.rival!.raceId = rival;
    return Array.from({ length: 80 }, (_, i) => i).find(i => winChance(s, CONTENT, { type: 'march', heroId: 'human-attack', fromCityId: 'home', toId, troops: { clubman: n + i, slinger: n + i } }) > 0.5)!;
  };
  assert(chance('angel', 'far') > chance('beast', 'far'));
  assert(chance('angel', 'far-forest') <= chance('beast', 'far-forest'));
});

test('언데드는 전사자 일부가 돌아오고, 승패는 바뀌지 않는다', () => {
  const lost = (race: string) => {
    const c = structuredClone(C);
    c.races.find(r => r.id === 'undead')!.effects = [{ stat: 'revive', value: 25 }];
    const s = fresh(c, race);
    s.sites['home-quarry']!.troops = { clubman: 20, slinger: 16 };
    s.cities.home!.troops = { clubman: 42 };
    assert(go(s, { type: 'march', fromCityId: 'home', toId: 'home-quarry', heroId: `${race}-attack`, troops: { clubman: 40 } }, c).ok);
    run(s, 200, c);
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
  for (const x of new Set(CONTENT.techs.flatMap(t => t.series ?? []))) assert.equal(CONTENT.techs.filter(t => t.series === x).length, 6);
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
  assert.deepEqual(Object.fromEntries(Object.values(home.buildings).map(b => [b.defId, b.level])), { town: 4, house: 6, farm: 5, warehouse: 2, market: 0, barracks: 1 });
  assert.deepEqual([s.sites['home-forest']!.level, s.sites['home-quarry']!.cityId, s.sites['home-quarry']!.workers], [3, 'home', 40]);
  assert.equal(home.population, 60);
  assert(cityStats(s, C, home).popCap! >= 220 && cityStats(s, C, home)['produce:food']! >= 1100, '예전 레벨의 효과보다 줄지 않는다');
  assert.deepEqual(home.resources, { food: 10, wood: 120, stone: 30 + 1200, gold: 40 });
  assert(!s.tasks.t1 && s.tasks.t2!.finishAt !== null && s.tasks.t3!.finishAt !== null, '함께 진행한다');
  assert(headcount(s.sites['far-forest']!.troops) > 0, '적의 수비군은 그대로다');
  run(s, 1000);
  assert.deepEqual([home.buildings.market!.level, s.sites['home-forest']!.level], [1, 4]);
  assert.deepEqual(checkState(s, C), []);
});

test('공개했던 버전에서 적의 성을 빼앗은 저장에 인부나 수비군이 새로 생기지 않는다', () => {
  const old = toV3(newGame(C, 'first', 1));
  Object.assign(old.cities.far, { ownerId: 'player', population: 0 });
  const r = decode(JSON.stringify({ seq: 1, savedAt: 1, state: old }), C);
  assert(r.ok, JSON.stringify(r));
  for (const id of ['far-forest', 'far-quarry']) assert.deepEqual([r.file.state.sites[id]!.cityId, r.file.state.sites[id]!.workers, r.file.state.sites[id]!.troops], ['far', 0, {}]);
});

test('자원과 병력을 모두 잃어도 어느 종족이든 다시 채석장까지 차지할 수 있다', () => {
  for (const r of CONTENT.races) {
    const s = newGame(CONTENT, 'first', 1, r.id), c = s.cities.home!;
    c.troops = {};
    for (const id of Object.keys(c.resources)) c.resources[id] = 0;
    for (let i = 0; i < 12 * 60 && s.sites['home-quarry']!.cityId === null; i++) {
      go(s, { type: 'upgrade', cityId: 'home', at: 'home-forest' }, CONTENT);
      go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 5 }, CONTENT);
      if ((c.troops.clubman ?? 0) >= 40) go(s, { type: 'march', fromCityId: 'home', toId: 'home-quarry', heroId: `${r.id}-attack`, troops: { clubman: 40 } }, CONTENT);
      run(s, 60, CONTENT);
    }
    assert.equal(s.sites['home-quarry']!.cityId, 'home', r.id);
  }
});

test('건물의 자리와 자원지가 어긋난 저장을 거절한다', () => {
  for (const breakIt of [
    (s: any) => { s.cities.home.buildings.farm.plot = 8; }, (s: any) => { delete s.cities.home.buildings.farm.plot; }, (s: any) => { s.cities.home.buildings.farm.level = 0; }, (s: any) => { s.cities.home.buildings.farm = null; },
    (s: any) => { s.cities.home.buildings.b9 = { defId: 'farm', level: 1, plot: 0 }; }, (s: any) => { s.cities.home.buildings.b9 = { defId: 'town', level: 1, plot: 0 }; }, (s: any) => { s.cities.home.buildings.b99 = { defId: 'house', level: 1, plot: 1 }; },
    (s: any) => { s.cities.home.buildings.x1 = { defId: 'lumber', level: 1, plot: 0 }; }, (s: any) => { delete s.sites; }, (s: any) => { s.sites.ghost = { ...s.sites['home-forest'], id: 'ghost' }; }, (s: any) => { s.sites['home-forest'].cityId = 'middle'; },
    (s: any) => { s.sites['home-forest'].workers = 3; }, (s: any) => { s.sites['home-quarry'].workers = 3; }, (s: any) => { s.sites['far-quarry'].workers = 9999; }, (s: any) => { s.sites['home-forest'].level = 99; }, (s: any) => { s.tasks.t1.at = 'home-quarry'; }, (s: any) => { s.tasks.t1.at = 'farm'; }, (s: any) => { s.factions.player.raceId = 'x'; },
  ]) {
    const s = fresh();
    assert(go(s, { type: 'upgrade', cityId: 'home', at: 'home-forest' }).ok);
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
    for (const x of Object.values(s.sites)) if (random(2)) x.troops = {};
    for (let i = 0; i < 120; i++) {
      const c = s.cities.home!, was = structuredClone(s), site = pick(Object.keys(s.sites)), plot = random(9), hero = pick(Object.keys(s.heroes)), b = pick(CONTENT.buildings).id;
      const cmd = pick<Command>([
        { type: 'build', cityId: 'home', buildingId: b, plot }, { type: 'upgrade', cityId: 'home', at: pick([site, ...Object.keys(c.buildings)]) },
        { type: 'workers', cityId: 'home', siteId: site, count: random(60) },
        { type: 'march', fromCityId: 'home', toId: pick([site, 'middle']), heroId: hero, troops: { clubman: random(12), slinger: random(8) } }, { type: 'cancelTask', taskId: pick([...Object.keys(s.tasks), 'none']) },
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
    (c: Content) => { c.scenarios[0]!.sites[0]!.kindId = 'x'; }, (c: Content) => { c.scenarios[0]!.sites[0]!.cityId = 'middle'; }, (c: Content) => { c.scenarios[0]!.sites[1]!.workers = 5; }, (c: Content) => { c.scenarios[0]!.sites[1]!.troops = { ghost: 1 }; }, (c: Content) => { c.scenarios[0]!.sites[1]!.id = 'home'; },
    (c: Content) => { Object.assign(c.scenarios[0]!.sites[0]!, { x: 20, y: 82 }); }, (c: Content) => { c.siteKinds[0]!.resourceId = 'x'; }, (c: Content) => { delete c.siteKinds[1]!.perWorker; }, (c: Content) => { c.buildings[0]!.size = 19; }, (c: Content) => { c.buildings[1]!.plots[0]!.x = 27; }, (c: Content) => { c.buildings[1]!.plots[0] = { ...c.buildings[1]!.plots[1]! }; }, (c: Content) => { c.buildings[1]!.plots[0]!.town = 0; }, (c: Content) => { c.buildings[0]!.plots = []; }, (c: Content) => { c.rules.village = 0; },
  ]) {
    const c = structuredClone(CONTENT);
    breakIt(c);
    assert(checkContent(c).length, breakIt.toString());
  }
});
