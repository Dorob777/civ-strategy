import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextRandom } from '../src/core/battle.ts';
import { checkContent, type Content } from '../src/core/content.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { CONTENT, put, raise, toV3 } from './help.ts';
import { cityStats, cityTasks, execute, headcount, newGame, runClosed, tick, troopCap, winChance, type Command, type GameState } from '../src/core/sim.ts';

// 실제 균형이 바뀌어도 깨지지 않게 수치를 정해 둔다
const C: Content = structuredClone(CONTENT);
for (const x of [...C.races, ...C.classes]) x.effects = [];
C.grades.forEach((g, i) => { g.points = 4 + i; g.perLevel = 1 + i; }); // 병력의 규칙을 보는 시험이라 영웅의 전투력은 아주 작게 둔다. 영웅은 hero.test.ts에서 본다
Object.assign(C.rules, { trainQueue: 2, castleLevel: 0, castleAge: 0, retreat: 0.3, captureKeep: 0.5, heroXp: 10, heroMaxLevel: 5, heroRatio: 0, startPopulation: 80 });
Object.assign(C.units[0]!, { attack: 2, defense: 0, hp: 10, speed: 60, cost: { food: 10 }, time: 5, population: 1 });
Object.assign(C.units[1]!, { attack: 4, defense: 0, hp: 5, speed: 120, cost: { food: 10, wood: 10 }, time: 5, population: 1 });
Object.assign(C.roles.find(r => r.id === 'attack')!, { troopCap: { base: 50, perLevel: 10 }, effects: { attack: { base: 10, perLevel: 5 } } });
Object.assign(C.roles.find(r => r.id === 'finance')!, { troopCap: { base: 20, perLevel: 2 }, effects: { produce: { base: 10, perLevel: 1 } } });
const [home, middle, far] = C.scenarios[0]!.cities as [any, any, any];
Object.assign(home, { x: 0, y: 0, troops: { clubman: 40, slinger: 20 } });
Object.assign(middle, { x: 30, y: 40, troops: { clubman: 10 } });
Object.assign(far, { x: 60, y: 80, troops: { clubman: 100 } });

const fresh = () => newGame(C, 'first', 1);
const run = (s: GameState, n: number) => { while (n--) tick(s, C); };
const go = (s: GameState, cmd: Command, actor = 'player') => execute(s, C, actor, cmd);
const march = (s: GameState, heroId: string, toId: string, troops: Record<string, number>, fromCityId = 'home') => go(s, { type: 'march', heroId, fromCityId, toId, troops });
const A = 'human-attack', F = 'human-finance';

test('시험용 자료와 시작 상태가 정상이다', () => {
  assert.deepEqual(checkContent(C), []);
  assert.deepEqual(checkState(fresh(), C), []);
});

test('검사기가 잘못된 병종, 영웅, 시작 배치를 잡는다', () => {
  for (const breakIt of [
    (c: Content) => { c.units[0]!.hp = 0; }, (c: Content) => { c.units[0]!.cost.gem = 1; }, (c: Content) => { c.units[0]!.speed = 0; }, (c: Content) => { c.units[1]!.id = 'clubman'; },
    (c: Content) => { c.races[0]!.classes = ['cook']; }, (c: Content) => { c.roles[0]!.troopCap.perLevel = 0; }, (c: Content) => { c.roles[0]!.effects.attack!.base = 0.5; },
    (c: Content) => { c.scenarios[0]!.cities[1]!.troops = { ghost: 1 }; }, (c: Content) => { Object.assign(c.scenarios[0]!.cities[1]!, { x: 0, y: 0 }); },
    (c: Content) => { c.rules.retreat = 2; }, (c: Content) => { c.rules.heroXp = 0; },
  ]) {
    const c = structuredClone(C);
    breakIt(c);
    assert(checkContent(c).length, breakIt.toString());
  }
});

test('훈련은 비용과 인구를 한 번 내고, 끝나면 한 번에 들어온다. 건설과 따로 진행한다', () => {
  const s = fresh(), c = s.cities.home!;
  assert(raise(s, C, 'home', 'house').ok);
  const food = c.resources.food!;
  assert(go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 20 }).ok);
  assert.deepEqual([c.resources.food, c.population], [food - 200, 60]);
  assert(go(s, { type: 'train', cityId: 'home', unitId: 'slinger', count: 10 }).ok);
  assert(!go(s, { type: 'train', cityId: 'home', unitId: 'slinger', count: 1 }).ok, '대기열');
  run(s, 99);
  assert.equal(c.troops.clubman, 40);
  run(s, 1);
  assert.equal(c.troops.clubman, 60);
  const [t] = cityTasks(s, 'home', 'train'), before = { ...c.resources }, people = c.population;
  assert(go(s, { type: 'cancelTask', taskId: t!.id }).ok);
  assert.deepEqual([c.resources.food! - before.food!, c.population - people, c.troops.slinger], [50, 10, 20]);
  const same = structuredClone(s);
  for (const [unitId, count] of [['clubman', 0], ['clubman', 1.5], ['clubman', -5], ['clubman', NaN], ['clubman', 1e9], ['ghost', 1]] as const)
    assert(!go(s, { type: 'train', cityId: 'home', unitId, count }).ok);
  assert.deepEqual(s, same);
});

test('출정할 수 없으면 상태가 그대로다', () => {
  const s = fresh(), before = structuredClone(s);
  assert(!march(s, A, 'middle', { clubman: 51 }).ok, '없는 병력');
  assert(!march(s, A, 'middle', { clubman: 40, slinger: 11 }).ok, '영웅의 한도');
  assert(!march(s, A, 'middle', {}).ok && !march(s, A, 'middle', { clubman: 0 }).ok, '빈 부대');
  for (const n of [-1, 0.5, NaN]) assert(!march(s, A, 'middle', { clubman: n }).ok);
  assert(!march(s, A, 'home', { clubman: 1 }).ok && !march(s, A, 'nope', { clubman: 1 }).ok && !march(s, '__proto__', 'middle', { clubman: 1 }).ok);
  assert(!march(s, A, 'middle', { clubman: 1 }, 'far').ok, '남의 도시');
  assert.deepEqual(s, before);
  assert(march(s, A, 'middle', { clubman: 1 }).ok);
  assert(!march(s, A, 'middle', { clubman: 1 }).ok, '이미 나간 영웅');
});

test('성을 함락하면 바로 운영하고, 영웅과 남은 병력은 제 성으로 돌아간다', () => {
  const s = fresh(), wood = s.cities.middle!.resources.wood!;
  assert(march(s, A, 'middle', { clubman: 30, slinger: 20 }).ok);
  assert.deepEqual(s.cities.home!.troops, { clubman: 10 });
  run(s, 49); // 거리 50, 가장 느린 병종의 속도 60
  assert.equal(s.cities.middle!.ownerId, null);
  run(s, 1);
  const c = s.cities.middle!, r = s.reports[0]!;
  assert.equal(c.ownerId, 'player');
  assert.deepEqual([s.heroes[A]!.cityId, Object.values(s.armies)[0]!.toId], [null, 'home']);
  assert(r.won && r.xp === 10 && r.levels === 1);
  assert.deepEqual([c.troops, Object.values(s.armies)[0]!.troops], [{}, r.left]);
  assert(Math.abs(c.resources.wood! - wood / 2) <= 5); // 행군하는 동안의 생산이 조금 더해진다
  assert.equal(troopCap(s, C, s.heroes[A]!), 60);
  assert(raise(s, C, 'middle', 'farm').ok);
  assert(go(s, { type: 'train', cityId: 'middle', unitId: 'clubman', count: 5 }).ok);
  run(s, 50);
  assert.deepEqual([s.heroes[A]!.cityId, headcount(s.cities.home!.troops)], ['home', 10 + headcount(r.left)]);
  assert.deepEqual(checkState(s, C), []);
});

test('지면 영웅만 돌아오고, 이긴 수비군도 전투력에 견준 만큼 잃는다', () => {
  const s = fresh();
  assert(march(s, A, 'far', { clubman: 40 }).ok);
  run(s, 100);
  const r = s.reports[0]!, back = Object.values(s.armies)[0]!;
  assert(!r.won && s.cities.far!.ownerId === 'rival');
  assert.deepEqual(s.cities.far!.troops, r.enemyLeft);
  assert(headcount(r.enemyLeft) < 100 && headcount(r.enemyLeft) > 70 && headcount(back.troops) === 0);
  assert.equal(back.arriveAt - s.tick, 100);
  run(s, 100);
  assert.deepEqual(s.armies, {});
  assert.equal(s.heroes[A]!.cityId, 'home');
  assert.equal(s.cities.home!.troops.clubman ?? 0, 0);
});

test('나중에 도착한 부대는 이미 내 것이 된 성에 주둔한다', () => {
  const s = fresh();
  assert(march(s, A, 'middle', { clubman: 30 }).ok && march(s, F, 'middle', { clubman: 10 }).ok);
  run(s, 50);
  assert.equal(s.reports.length, 1);
  assert.equal(s.cities.middle!.troops.clubman, 10);
  assert.equal(s.heroes[F]!.cityId, 'middle');
});

test('재정형 영웅의 생산 효과는 도시에 있을 때만 있다', () => {
  const s = fresh(), rate = () => cityStats(s, C, s.cities.home!)['produce:food'];
  assert.equal(rate(), 550);
  assert(march(s, F, 'middle', { slinger: 1 }).ok);
  assert.equal(rate(), 500);
});

test('점령당한 성의 작업은 취소되고 비용은 자원과 같은 비율로 넘어간다', () => {
  const s = fresh(), c = s.cities.far!;
  c.troops = {};
  s.sites['far-quarry']!.workers = 0;
  s.sites['far-forest']!.level = 0;
  const wood = c.resources.wood!;
  assert(raise(s, C, 'far', 'warehouse', 'rival').ok);
  assert(go(s, { type: 'train', cityId: 'far', unitId: 'slinger', count: 40 }, 'rival').ok);
  s.tasks[cityTasks(s, 'far', 'build')[0]!.id]!.finishAt = 1e6;
  assert(march(s, A, 'far', { slinger: 1 }).ok);
  run(s, 50);
  assert.equal(c.ownerId, 'player');
  assert.deepEqual(s.tasks, {});
  assert(Math.abs(c.resources.wood! - wood / 2) <= 5);
  assert(c.population >= 80 && c.population <= 82);
});

test('꺼 둔 동안에도 행군, 전투, 훈련이 끝난다', () => {
  const s = fresh();
  march(s, A, 'middle', { clubman: 30 });
  go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 10 });
  run(s, 20);
  runClosed(s, C, 24 * 3600);
  assert.equal(s.reports.length, 1);
  assert.equal(s.cities.home!.troops.clubman, 20 + s.reports[0]!.left.clubman!);
  assert.equal(s.cities.middle!.ownerId, 'player');
});

test('승률 예상은 상태를 바꾸지 않고, 병력이 많으면 높다', () => {
  const s = fresh(), before = structuredClone(s);
  const chance = (n: number) => winChance(s, C, { type: 'march', heroId: A, fromCityId: 'home', toId: 'middle', troops: { clubman: n } });
  assert.equal(chance(40), 1);
  assert.equal(chance(3), 0);
  assert.deepEqual(s, before);
});

test('2단계의 저장이 진행을 지키며 열리고 병력과 영웅을 얻는다', () => {
  const now = fresh();
  now.cities.home!.name = '새벽성';
  put(C, now.cities.home!, { farm: 5 });
  now.sites['home-forest']!.level = 2;
  now.sites['far-quarry']!.workers = 0;
  raise(now, C, 'home', 'house');
  const old = toV3(now);
  old.schemaVersion = 2;
  for (const k of ['heroes', 'armies', 'reports']) delete old[k];
  for (const c of Object.values<any>(old.cities)) delete c.troops;
  const r = decode(JSON.stringify({ seq: 1, savedAt: 1, state: old }), C);
  assert(r.ok, JSON.stringify(r));
  assert.deepEqual(r.file.state, now);
});

test('영웅, 부대, 병력이 어긋난 저장을 거절한다', () => {
  for (const breakIt of [
    (s: any) => { s.cities.home.troops.clubman = -1; }, (s: any) => { s.cities.home.troops.ghost = 1; }, (s: any) => { delete s.cities.home.troops; },
    (s: any) => { s.heroes[A].cityId = 'home'; }, (s: any) => { s.heroes[F].cityId = null; }, (s: any) => { s.heroes[F].cityId = 'far'; }, (s: any) => { s.heroes[F].level = 0; }, (s: any) => { s.heroes[F].level = 99; },
    (s: any) => { s.armies = {}; }, (s: any) => { s.armies.a1.heroId = F; }, (s: any) => { s.armies.a1.toId = 'x'; }, (s: any) => { s.armies.a1.homeId = 'far'; }, (s: any) => { s.armies.a1.camped = true; }, (s: any) => { delete s.armies.a1.from; }, (s: any) => { s.sieges = { x: { lost: 1, at: 0, shield: 0 } }; }, (s: any) => { delete s.cities.home.captives; }, (s: any) => { s.armies.a1.troops.clubman = 0.5; }, (s: any) => { s.armies.a1.arriveAt = null; },
    (s: any) => { s.armies.a9 = { ...s.armies.a1, id: 'a9' }; }, (s: any) => { s.tasks.t2.count = 0; }, (s: any) => { s.tasks.t2.unitId = 'ghost'; }, (s: any) => { s.reports = [{}]; }, (s: any) => { s.reports = null; },
  ]) {
    const s = fresh();
    march(s, A, 'middle', { clubman: 30 });
    go(s, { type: 'train', cityId: 'home', unitId: 'clubman', count: 10 });
    assert(decode(encode({ seq: 1, savedAt: 1, state: s }), C).ok);
    breakIt(s);
    assert(!decode(encode({ seq: 1, savedAt: 1, state: s }), C).ok, breakIt.toString());
  }
});

test('무작위로 플레이해도 병력과 영웅이 복제되거나 사라지지 않고, 저장해도 같다', () => {
  let seed = 5;
  const random = (n: number) => { const [v, next] = nextRandom(seed); seed = next; return Math.floor(v * n); };
  const pick = <T>(list: T[]) => list[random(list.length)]!;
  for (let game = 0; game < 40; game++) {
    let s = newGame(C, 'first', game);
    const mine = () => Object.values(s.cities).reduce((n, c) => n + (c.ownerId === 'player' ? headcount(c.troops) : 0), 0) + Object.values(s.armies).reduce((n, a) => n + headcount(a.troops), 0);
    for (let step = 0; step < 150; step++) {
      const cities = Object.keys(s.cities), before = mine();
      const at = pick(Object.values(s.heroes)).cityId ?? 'home';
      const kind = random(4);
      if (kind < 2) march(s, pick([A, F]), pick([...cities, ...Object.keys(s.sites)]), { clubman: random(40), slinger: random(20) }, at);
      else if (kind === 2) go(s, { type: 'train', cityId: pick(cities), unitId: pick(['clubman', 'slinger']), count: 1 + random(15) });
      else if (Object.keys(s.tasks).length) go(s, { type: 'cancelTask', taskId: pick(Object.keys(s.tasks)) });
      assert.equal(mine(), before, '명령만으로 병력 수가 바뀌지 않는다');
      for (let i = random(60); i > 0; i--) {
        const was = mine(), last = s.reports[0]?.id;
        const due = Object.values(s.tasks).reduce((n, t) => n + (t.kind === 'train' && t.finishAt === s.tick + 1 ? t.count : 0), 0);
        tick(s, C);
        const fresh = s.reports.slice(0, last ? s.reports.findIndex(r => r.id === last) : undefined);
        const lost = fresh.reduce((n, r) => n + headcount(r.sent) - headcount(r.left), 0);
        assert.equal(mine(), was + due - lost);
      }
      assert.deepEqual(checkState(s, C), []);
      const r = decode(encode({ seq: 1, savedAt: 1, state: s }), C);
      assert(r.ok);
      assert.deepEqual(r.file.state, s);
      s = r.file.state;
    }
  }
});
