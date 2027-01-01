import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame } from '../src/app/game.ts';
import type { Store } from '../src/app/storage.ts';
import type { Content } from '../src/core/content.ts';
import { decode, encode } from '../src/core/save.ts';
import { CONTENT, put, raise } from './help.ts';
import { cityStats, cityTasks, execute, lanesOf, levelOf, newGame, runClosed, tick, type GameState } from '../src/core/sim.ts';

// 실제 밸런스가 바뀌어도 깨지지 않게 시험용 자료를 쓴다
const level = (n: number, effects: [string, number][], requires: any[] = []) =>
  ({ cost: { wood: 100 * n }, time: 100 * n, requires, effects: effects.map(([stat, value]) => ({ stat, value })) });
const C: Content = {
  ...CONTENT,
  siteKinds: [], roles: CONTENT.roles.map(r => ({ ...r, effects: {} })), races: CONTENT.races.map(r => ({ ...r, effects: [] })), scenarios: CONTENT.scenarios.map(x => ({ ...x, sites: [] })),
  rules: { ...CONTENT.rules, buildQueue: 3, slotPrices: { build: [{ wood: 100 }, { wood: 200 }], research: [] }, refundStarted: 0.5, startPopulation: 10 },
  resources: [
    { id: 'food', name: '식량', icon: '', ageId: 'primitive', start: 0 },
    { id: 'wood', name: '목재', icon: '', ageId: 'primitive', start: 1000 },
  ],
  buildings: [
    { id: 'town', name: '중앙성', icon: '', about: '', startLevel: 1, size: 1, plots: [{ x: 0, y: 0, town: 1 }], levels: [1, 2, 3].map(n => level(n, [['store', 5000], ['buildSpeed', n === 1 ? 0 : 25]])) },
    { id: 'house', name: '민가', icon: '', about: '', startLevel: 1, size: 1, plots: [{ x: 1, y: 0, town: 1 }], levels: [1, 2, 3].map(n => level(n, [['popCap', 50 * n], ['popGrow', 10]])) },
    { id: 'farm', name: '농장', icon: '', about: '', startLevel: 1, size: 1, plots: [{ x: 2, y: 0, town: 1 }], levels: [1, 2, 3].map(n => level(n, [['produce:food', 70 * n]])) },
    { id: 'mine', name: '광산', icon: '', about: '', startLevel: 0, size: 1, plots: [{ x: 3, y: 0, town: 1 }], levels: [level(1, [], [{ type: 'building', id: 'town', level: 2 }, { type: 'population', min: 20 }])] },
  ],
};
const fresh = () => newGame(C, 'first', 1);
const build = (s: GameState, buildingId: string, cityId = 'home') => raise(s, C, cityId, buildingId);
const cancel = (s: GameState, taskId: string) => execute(s, C, 'player', { type: 'cancelTask', taskId });
const run = (s: GameState, n: number) => { while (n--) tick(s, C); };
const wood = (s: GameState) => s.cities.home!.resources.wood;

test('자원은 시간당 생산량만큼 정확히, 한도까지만 쌓인다', () => {
  const s = fresh(), c = s.cities.home!;
  run(s, 3600);
  assert.equal(c.resources.food, 70);
  assert.equal(c.population, 20);
  c.resources.food = 4999;
  run(s, 3600);
  assert.equal(c.resources.food, 5000);
  c.resources.food = 9000; // 환불이나 점령으로 한도를 넘은 것은 줄이지 않는다
  run(s, 3600);
  assert.equal(c.resources.food, 9000);
});

test('건설은 비용을 한 번 내고, 끝날 때 한 번만 올라간다', () => {
  const s = fresh(), c = s.cities.home!;
  assert(build(s, 'farm').ok);
  assert.equal(wood(s), 800);
  run(s, 199);
  assert.equal(levelOf(c, 'farm'), 1);
  run(s, 1);
  assert.equal(levelOf(c, 'farm'), 2);
  run(s, 1000);
  assert.equal(levelOf(c, 'farm'), 2);
  assert.equal(wood(s), 800);
  assert.deepEqual(s.tasks, {});
});

test('세 가지를 함께 짓고, 같은 건물과 네 번째는 받지 않는다. 금화로 다섯 칸까지 늘린다', () => {
  const s = fresh(), c = s.cities.home!;
  c.resources.wood = 5000;
  assert(build(s, 'town').ok && build(s, 'house').ok && build(s, 'farm').ok);
  const before = structuredClone(s);
  assert(!build(s, 'farm').ok && !build(s, 'mine').ok);
  assert.deepEqual(s, before);
  run(s, 200);
  assert.deepEqual([levelOf(c, 'town'), levelOf(c, 'house'), levelOf(c, 'farm')], [2, 2, 2]);
  assert.deepEqual(s.tasks, {});
  c.resources.wood = 50;
  const slot = () => execute(s, C, 'player', { type: 'slot', cityId: 'home', kind: 'build' });
  assert(!slot().ok, '값이 부족하다');
  c.resources.wood = 500;
  assert(slot().ok && slot().ok && !slot().ok);
  assert.deepEqual([c.slots.build, c.resources.wood], [5, 200]);
  assert(decode(encode({ seq: 1, savedAt: 1, state: s }), C).ok);
  c.slots.build = 6;
  assert(!decode(encode({ seq: 1, savedAt: 1, state: s }), C).ok);
});

test('조건, 자원, 소유권이 맞지 않으면 상태가 그대로다', () => {
  const s = fresh();
  s.cities.home!.resources.wood = 199;
  s.cities.home!.population = 30;
  const before = structuredClone(s);
  assert(!build(s, 'farm').ok, '자원 부족');
  assert(!build(s, 'mine').ok, '중앙성 레벨 부족');
  assert(!build(s, 'nope').ok && !build(s, '__proto__').ok);
  assert(!build(s, 'farm', 'far').ok, '남의 도시');
  assert(!cancel(s, 't1').ok && !cancel(s, 'constructor').ok);
  assert.deepEqual(s, before);
  put(C, s.cities.home!, { town: 2 });
  s.cities.home!.resources.wood = 100;
  assert(build(s, 'mine').ok);
  assert.equal(wood(s), 0);
});

test('취소하면 절반을 돌려받고, 다른 건설은 그대로 진행된다', () => {
  const s = fresh();
  build(s, 'farm'); build(s, 'house');
  assert.equal(wood(s), 600);
  const [first, second] = cityTasks(s, 'home', 'build');
  assert(cancel(s, second!.id).ok);
  assert.equal(wood(s), 700);
  assert.equal(cityTasks(s, 'home', 'build')[0], first);
  assert(!cancel(s, second!.id).ok);
  assert.equal(wood(s), 700);
});

test('여러 도시가 서로 영향 없이 함께 돌아간다', () => {
  const s = fresh();
  s.cities.far!.ownerId = 'player';
  assert(build(s, 'farm', 'far').ok && build(s, 'house', 'home').ok);
  run(s, 200);
  assert.equal(levelOf(s.cities.far!, 'farm'), 2);
  assert.equal(levelOf(s.cities.home!, 'farm'), 1);
  assert.equal(levelOf(s.cities.home!, 'house'), 2);
  assert.equal(wood(s), 800);
});

test('꺼 둔 동안에도 시간은 켜 둔 것과 똑같이 흐른다', () => {
  const a = fresh(), b = fresh();
  for (const s of [a, b]) { build(s, 'farm'); build(s, 'house'); build(s, 'town'); }
  run(a, 5000);
  runClosed(b, C, 5000);
  assert.deepEqual(b, a);

  const c = fresh(), d = structuredClone(C);
  d.buildings[0]!.levels[0]!.effects = [{ stat: 'store', value: 50000 }];
  d.buildings[2]!.levels[1]!.time = 40 * 3600;
  raise(c, d, 'home', 'farm');
  raise(c, d, 'home', 'house');
  runClosed(c, d, 72 * 3600);
  assert.equal(c.tick, 72 * 3600);
  assert.equal(c.cities.home!.resources.food, 70 * 40 + 140 * 32);
  assert.deepEqual([levelOf(c.cities.home!, 'farm'), levelOf(c.cities.home!, 'house')], [2, 2]);
});

const memory = () => {
  const data = new Map<string, string>();
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); }, removeItem: (k: string) => { data.delete(k); } } satisfies Store & { data: unknown };
};

test('앱이 가려지거나 꺼진 시간은 정확히 한 번만 반영된다', () => {
  const H = 3600_000, store = memory();
  let now = 0;
  const open = () => createGame(C, store, () => now, () => 1);
  const g = open();
  g.save(); // 가려짐
  now = 3 * H; g.save(); // 3시간 뒤 완전히 닫힘
  now = 4 * H;
  const again = open();
  again.save(); // 화면이 뜨기 전에 다시 가려져도 잃지 않는다
  now = 5 * H;
  const backup = JSON.parse(again.exportSave()!); // 돌아온 직후 내보내도 비운 시간이 들어간다
  assert.equal(backup.state.tick, 5 * 3600);
  assert.equal(again.state!.cities.home!.resources.food, 350);
  assert.match(again.notice, /식량 \+350/);
  again.frame();
  const third = open();
  third.frame();
  assert.equal(third.state!.tick, 5 * 3600);
  now = 1 * H; // 기기 시계를 뒤로 돌림
  const fourth = open();
  fourth.frame();
  assert.equal(fourth.state!.tick, 5 * 3600);
  now += 5000;
  fourth.frame();
  assert.equal(fourth.state!.tick, 5 * 3600 + 5);
});

test('백업을 내보냈다가 불러오면 같고, 잘못된 파일은 지금 진행을 건드리지 않는다', () => {
  let now = 0;
  const g = createGame(C, memory(), () => now, () => 1);
  g.command({ type: 'upgrade', cityId: 'home', at: 'farm' });
  const backup = g.exportSave()!, saved = structuredClone(g.state);
  g.restart();
  const current = structuredClone(g.state);
  assert.equal(g.importSave('사진.jpg').ok, false);
  assert.equal(g.importSave(backup.replace('"level":2', '"level":3')).ok, false);
  assert.deepEqual(g.state, current);
  now = 90 * 86400_000;
  assert(g.importSave(backup).ok);
  g.frame();
  assert.deepEqual(g.state, { ...saved, epoch: now / 1000 }); // 낮과 밤은 지금 시각에 맞춘다
});

test('건물과 작업이 규칙에 어긋난 저장을 거절한다', () => {
  for (const breakIt of [
    (s: any) => { s.cities.home.resources.wood = -1; }, (s: any) => { s.cities.home.resources.gem = 5; }, (s: any) => { s.cities.home.population = 1.5; },
    (s: any) => { s.cities.home.buildings.farm.level = 99; }, (s: any) => { s.cities.home.buildings.nope = 1; }, (s: any) => { delete s.cities.home.accrued; },
    (s: any) => { s.tasks.t1.level = 3; }, (s: any) => { s.tasks.t1.cityId = 'nope'; }, (s: any) => { s.tasks.t1.finishAt = null; }, (s: any) => { s.tasks.t2.startedAt = null; },
    (s: any) => { s.tasks.t2.buildingId = 'farm'; }, (s: any) => { s.tasks.t1.paid.wood = 'x'; }, (s: any) => { s.nextId = 1; }, (s: any) => { s.tasks = null; }, (s: any) => { s.tasks.t1 = null; },
  ]) {
    const s = fresh();
    build(s, 'farm'); build(s, 'house');
    assert(decode(encode({ seq: 1, savedAt: 1, state: s }), C).ok);
    breakIt(s);
    assert.equal(decode(encode({ seq: 1, savedAt: 1, state: s }), C).ok, false, breakIt.toString());
  }
});

test('건물 효과는 레벨에 적힌 전체 값이다', () => {
  const s = fresh();
  put(C, s.cities.home!, { farm: 3 });
  assert.equal(cityStats(s, C, s.cities.home!)['produce:food'], 210);
});

test('도시의 시대가 오를 때마다 동시에 지을 수 있는 수가 2개씩 늘고, 금화로 늘린 칸은 그대로 더해진다', () => {
  const s = newGame(CONTENT, 'first', 1), c = Object.values(s.cities).find(x => x.ownerId === 'player')!, many = () => lanesOf(s, CONTENT, c, 'build'), [, bronze, iron] = CONTENT.ages;
  assert.equal(many(), 3);
  s.factions.player!.ageId = c.ageId = bronze!.id;
  assert.equal(many(), 5);
  s.factions.player!.ageId = c.ageId = iron!.id;
  assert.equal(many(), 7);
  c.slots.build++;
  assert.deepEqual([many(), lanesOf(s, CONTENT, c, 'research')], [8, c.slots.research]);
});
