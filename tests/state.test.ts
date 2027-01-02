import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as REAL } from '../src/content/index.ts';
import { checkState, decode } from '../src/core/save.ts';
import { cityStats, execute, happiness, headcount, marchTime, powers, scoutStep, runClosed, tick, untilWeather, weatherAt, type Command, type GameState } from '../src/core/sim.ts';
import { CONTENT as C, newGame, put, raise } from './help.ts';

const fresh = () => newGame(C, 'first', 5, 'human');
const cityId = 'home', heroId = 'human-attack';
const go = (s: GameState, cmd: Command) => execute(s, C, 'player', cmd).ok;

test('주민 배치와 행복도 50의 생산, 잔치와 보호막이 끝나는 순간', () => {
  const s = fresh(), c = s.cities.home!, before = cityStats(s, C, c);
  assert.equal(happiness(s, C, c).value, 50);
  assert(!go(s, { type: 'jobs', cityId, jobs: { farm: 7, rest: 4 } }));
  assert(go(s, { type: 'jobs', cityId, jobs: { farm: 7, rest: 3 } }));
  assert.equal(happiness(s, C, c).value, 59);
  assert(cityStats(s, C, c)['produce:food']! > before['produce:food']!);
  assert(go(s, { type: 'jobs', cityId, jobs: {} }));
  assert.deepEqual(cityStats(s, C, c), before);
  Object.assign(c.resources, { bread: 200, gold: 500 });
  assert(go(s, { type: 'feast', cityId }));
  assert.equal(c.resources.bread, 0);
  assert.equal(c.feastUntil, 28800);
  assert.equal(happiness(s, C, c).value, 70);
  runClosed(s, C, c.feastUntil - 3);
  s.sieges.home = { shield: s.tick + 7, lost: 1, at: s.tick };
  const slow = structuredClone(s);
  runClosed(s, C, 15);
  for (let i = 0; i < 15; i++) tick(slow, C);
  assert.deepEqual(s, slow);
  assert.equal(happiness(s, C, c).value, 50);
});

test('날씨는 지역과 시각으로 정하고 마디를 건너뛰어도 같다', () => {
  const s = fresh(), content = { ...C, rules: { ...C.rules, weatherSeconds: 31 } };
  s.epoch = 29;
  assert.equal(untilWeather(s, content), 2);
  const slow = structuredClone(s), kinds = new Set<string>();
  for (let i = 0; i < 500; i++) { kinds.add(weatherAt(slow, content, cityId).id); tick(slow, content); }
  assert(kinds.size > 1 && !kinds.has('sand'));
  runClosed(s, content, 500);
  assert.deepEqual(s, slow);
});

test('가공은 한 줄에서 시작하고 취소한 몫은 완성되지 않는다', () => {
  const s = fresh(), c = s.cities.home!;
  put(C, c, { town: 3, mill: 1 });
  const make = () => go(s, { type: 'craft', cityId, recipeId: 'bread', count: 10 });
  const food = c.resources.food!;
  assert(make() && make());
  const [first, next] = Object.values(s.tasks);
  assert.equal(next!.startedAt, null);
  assert.equal(c.resources.food, food - 100);
  assert.deepEqual(checkState(s, C), []);
  assert(go(s, { type: 'cancelTask', taskId: next!.id }));
  assert.equal(c.resources.food, food - 50);
  runClosed(s, C, first!.finishAt!);
  assert.equal(c.resources.bread, 10);
  assert(!go(s, { type: 'cancelTask', taskId: first!.id }));
  c.resources.bread = cityStats(s, C, c).store! - 10;
  assert(make() && !make());
  const taskId = Object.keys(s.tasks)[0]!, n = c.resources.bread;
  assert(go(s, { type: 'cancelTask', taskId }));
  runClosed(s, C, 50);
  assert.equal(c.resources.bread, n);
});

test('건설 자재는 한 번만 투입한다', () => {
  const s = fresh(), c = s.cities.home!;
  Object.assign(c.resources, { plank: 100, brick: 100 });
  assert(raise(s, C, cityId, 'farm').ok);
  const t = Object.values(s.tasks)[0]!, end = t.finishAt!;
  const rush = () => go(s, { type: 'rush', taskId: t.id });
  assert(rush() && !rush());
  assert.equal(t.finishAt, Math.ceil(end * 0.75));
  assert(c.resources.plank! < 100);
  const broken = structuredClone(s);
  Object.assign(broken.tasks[t.id]!, { rushed: false });
  assert(checkState(broken, C).length);
  assert.deepEqual(checkState(s, C), []);
});

test('태수는 이 성에 남길 몫을 지키고 해고되면 자리를 비운다', () => {
  const s = fresh(), c = s.cities.home!, other = s.cities.middle!;
  other.ownerId = 'player';
  assert(go(s, { type: 'governor', cityId, heroId, work: ['train'] }));
  const keep = Math.ceil(cityStats(s, C, c).store! / 5);
  for (const id in c.resources) c.resources[id] = keep;
  s.tick = 3599;
  tick(s, C);
  assert.equal(Object.keys(s.tasks).length, 0);
  for (const id in c.resources) c.resources[id] = keep + 100;
  s.tick = 7199;
  tick(s, C);
  assert(Object.values(s.tasks).some(t => t.kind === 'train'));
  assert(Object.values(c.resources).every(n => n >= keep));
  assert(go(s, { type: 'dismiss', cityId, heroId }));
  assert.equal(c.governor, null);
});

test('세 성이 함께 습격하고 길에서 쓰러진 부대는 전투에서 빠진다', () => {
  const content = { ...REAL, rules: { ...REAL.rules, foeTown: 1, bandTown: 1, bandChance: 100, foeChance: 100, foeRaid: 100, hunterSend: 0, realmWars: 0, foeSeconds: 900 } };
  const s = newGame(content, 'first', 5, 'human');
  s.cities.home!.troops = { clubman: 5000, slinger: 5000 };
  s.heroes[heroId]!.level = 30;
  runClosed(s, content, 3600);
  const group = Object.values(s.foes);
  assert.equal(group.length, 3);
  assert(group.every(f => f.bandId && f.bandId === group[0]!.bandId && f.arriveAt === 4500));
  assert.deepEqual(checkState(s, content), []);
  const broken = structuredClone(s);
  broken.foes[group[0]!.id]!.bandId = 'missing';
  assert(checkState(broken, content).length);
  const cut = structuredClone(s);
  assert(execute(cut, content, 'player', { type: 'march', fromCityId: cityId, toId: group[0]!.id, heroId, troops: { clubman: 60, slinger: 60 } }).ok);
  for (const game of [s, cut]) {
    runClosed(game, content, 900);
    const fights = game.reports.filter(r => r.defend), alive = group.slice(game === s ? 0 : 1);
    assert.equal(fights.length, 1);
    assert(fights[0]!.title?.endsWith(`외 ${alive.length - 1}곳 연합군`));
    assert.equal(headcount(fights[0]!.enemy), alive.reduce((n, f) => n + headcount(f.troops), 0));
    assert(alive.every(f => game.realms[f.realmId]?.hurt));
    assert.deepEqual(checkState(game, content), []);
  }
});

test('태수는 작업이 끝나면 바로 다음 일을 시작하고 꺼 둔 동안에도 같다', () => {
  const s = fresh(), c = s.cities.home!;
  for (const id in c.resources) c.resources[id] = 100000;
  assert(go(s, { type: 'governor', cityId, heroId, work: ['build', 'research'] }));
  s.tick = 3599;
  tick(s, C);
  const first = Object.values(s.tasks).find(t => t.kind === 'build')!;
  const slow = structuredClone(s), seconds = first.finishAt! - s.tick;
  runClosed(s, C, seconds);
  for (let i = 0; i < seconds; i++) tick(slow, C);
  assert.deepEqual(s, slow);
  assert(Object.values(s.tasks).some(t => t.kind === 'build' && t.startedAt === s.tick));
  assert.deepEqual(checkState(s, C), []);
});

test('태수가 다른 성에 정착하기 전에는 일만 멈춘다', () => {
  const s = fresh(), c = s.cities.home!;
  s.cities.middle!.ownerId = 'player';
  c.troops = { clubman: 10 };
  assert(go(s, { type: 'governor', cityId, heroId, work: ['build'] }));
  assert.equal(happiness(s, C, c).value, 58);
  assert(go(s, { type: 'march', heroId, fromCityId: cityId, toId: 'middle', troops: { clubman: 1 } }));
  assert.equal(happiness(s, C, c).value, 50);
  assert.equal(c.governor?.heroId, heroId);
  assert.deepEqual(checkState(s, C), []);
  runClosed(s, C, Object.values(s.armies)[0]!.arriveAt);
  assert.equal(c.governor, null);
});

test('폭풍 때 태엽 매는 양쪽 모두 공격력만 8% 줄고 비행장은 정찰을 앞당긴다', () => {
  const s = fresh(), storm = { ...C, rules: { ...C.rules, weatherSeconds: 100 }, weathers: C.weathers.filter(w => w.id === 'storm') };
  const m = { type: 'march' as const, heroId, fromCityId: cityId, toId: 'far', troops: { 'gear-hawk': 100 } };
  s.cities.far!.troops = { ...m.troops };
  assert(marchTime(s, storm, m) > marchTime(s, C, m));
  const clear = powers(s, C, m);
  powers(s, storm, m).forEach((p, i) => {
    assert(Math.abs(p.base.attack - clear[i]!.base.attack * 0.92) < 1);
    assert.equal(p.defense, clear[i]!.defense);
  });
  const world = newGame(REAL, 'first', 5), target = REAL.scenarios[0]!.realms.at(-1)!;
  const before = scoutStep(world, REAL, target);
  put(REAL, world.cities.home!, { aerie: 2 });
  assert(scoutStep(world, REAL, target).time < before.time);
});

test('17 저장을 옮기고 망가진 배치와 태수, 가공 작업을 거절한다', () => {
  const s = fresh(), old: any = structuredClone(s);
  old.schemaVersion = 17;
  old.contentVersion = '17';
  for (const c of Object.values<any>(old.cities)) {
    delete c.jobs; delete c.governor; delete c.feastUntil;
    for (const r of C.recipes) delete c.resources[r.id];
  }
  const loaded = decode(JSON.stringify({ state: old, seq: 1, savedAt: 1 }), C);
  assert(loaded.ok);
  assert.deepEqual(loaded.file.state, s);
  for (const bad of [{ jobs: { farm: -1 } }, { jobs: { farm: 0.5 } }, { jobs: { a: 1 } }, { jobs: { farm: 8, dig: 3 } }, { feastUntil: -1 },
    { governor: { heroId, work: ['other'] } }, { governor: { heroId: 'lost', work: [] } }]) {
    const broken = structuredClone(s);
    Object.assign(broken.cities.home!, bad);
    assert(checkState(broken, C).length);
  }
  put(C, s.cities.home!, { town: 3, mill: 1 });
  assert(go(s, { type: 'craft', cityId, recipeId: 'bread', count: 1 }));
  for (const bad of [{ count: -1 }, { count: 1.1 }, { recipeId: 'missing' }, { paid: { food: 500 } }]) {
    const broken = structuredClone(s);
    Object.assign(Object.values(broken.tasks)[0]!, bad);
    assert(checkState(broken, C).length);
  }
});
