import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame } from '../src/app/game.ts';
import { nextRandom } from '../src/core/battle.ts';
import { checkContent, type Content } from '../src/core/content.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { CONTENT, put, raise, toV3, moved, newGame } from './help.ts';
import { advanceBlock, cityAge, cityStats, execute, nextAge, researchBlock, runClosed, tick, winChance, type Command, type GameState } from '../src/core/sim.ts';

// 실제 균형이 바뀌어도 깨지지 않게 연구와 시대의 수치를 정해 둔다
const lab = (level: number) => ({ type: 'building' as const, id: 'lab', level });
const tech = (id: string) => ({ type: 'tech' as const, id });
const C: Content = structuredClone(CONTENT);
C.rules.researchQueue = 2;
for (const r of C.races) r.effects = []; // 종족의 특색은 land.test.ts에서 본다
C.buildings.find(b => b.id === 'lab')!.levels.forEach((l, i) => { l.effects = [{ stat: 'researchSpeed', value: 25 * (i + 1) }]; });
const base = { name: '', icon: '', about: '' };
C.techs = [
  { ...base, id: 'farming', ageId: 'primitive', cost: { food: 100 }, time: 100, requires: [lab(1)], effects: [{ stat: 'boost:food', value: 20 }] },
  { ...base, id: 'spears', ageId: 'primitive', cost: { wood: 100 }, time: 50, requires: [lab(1)], effects: [{ stat: 'attack', value: 50 }, { stat: 'defense', value: 50 }] },
  { ...base, id: 'casting', ageId: 'primitive', cost: { gold: 100 }, time: 100, requires: [lab(1), tech('farming')], effects: [] },
  { ...base, id: 'smelting', ageId: 'bronze', cost: { gold: 100 }, time: 100, requires: [lab(1)], effects: [{ stat: 'trainSpeed', value: 100 }] },
];
const step = (time: number, ...requires: any[]) => ({ cost: { food: 100 }, time, requires });
Object.assign(C.ages[1]!, { nation: step(60, { type: 'building', id: 'town', level: 2 }, tech('casting')), city: step(30) });
Object.assign(C.ages[2]!, { nation: step(60, tech('smelting')), city: step(30) });
Object.assign(C.ages[3]!, { nation: step(60, { type: 'age', id: 'iron' }), city: step(30) });
Object.assign(C.ages[4]!, { nation: step(80, { type: 'age', id: 'empire' }), city: step(40) });
Object.assign(C.ages[5]!, { nation: step(80, { type: 'age', id: 'medieval' }), city: step(40) });

const fresh = (built = true) => {
  const s = newGame(C, 'first', 1), c = s.cities.home!;
  if (built) put(C, c, { lab: 1, town: 2 });
  return s;
};
const go = (s: GameState, cmd: Command, actor = 'player', c = C) => execute(s, c, actor, cmd);
const study = (s: GameState, techId: string, cityId = 'home') => go(s, { type: 'research', cityId, techId });
const advance = (s: GameState, kind: 'nation' | 'age', cityId = 'home', c = C) => go(s, { type: 'advance', cityId, kind }, 'player', c);
const run = (s: GameState, n: number, c = C) => { while (n--) tick(s, c); };
const learn = (s: GameState, ...ids: string[]) => { s.factions.player!.techs.push(...ids); };

test('시험용 자료가 정상이고, 검사기가 잘못된 연구와 시대를 잡는다', () => {
  assert.deepEqual(checkContent(C), []);
  for (const [breakIt, word] of [
    [(c: Content) => { c.techs[0]!.ageId = 'lost'; }, '없는 시대'], [(c: Content) => { c.techs[1]!.id = 'farming'; }, '겹치는 ID'], [(c: Content) => { c.techs[0]!.requires.push(tech('ghost')); }, '없는 연구'],
    [(c: Content) => { c.techs[0]!.effects[0]!.stat = 'produce:food'; }, '없는 효과'], [(c: Content) => { c.techs[0]!.cost = { gem: 1 }; }, '없는 자원'], [(c: Content) => { c.techs[0]!.time = 0; }, '잘못된 시간'],
    [(c: Content) => { delete c.ages[1]!.city; }, '발전 조건'], [(c: Content) => { c.ages[1]!.nation!.requires.push(tech('ghost')); }, '없는 연구'],
    // 서로 기다려 영영 할 수 없는 조건
    [(c: Content) => { c.techs[0]!.requires.push(tech('casting')); }, 'farming: 배울 수 없다'], [(c: Content) => { c.ages[1]!.nation!.requires.push(tech('smelting')); }, 'bronze: 발전할 수 없다'],
    [(c: Content) => { c.ages[1]!.city!.cost = { metal: 1 }; c.siteKinds = c.siteKinds.filter(k => k.id !== 'vein'); for (const s of c.scenarios) s.sites = s.sites.filter(x => x.kindId !== 'vein'); }, 'iron: 발전할 수 없다'], [(c: Content) => { c.ages[2]!.nation!.requires.push({ type: 'building', id: 'town', level: 9 }); }, 'town Lv.9'],
  ] as const) {
    const c = structuredClone(C);
    breakIt(c);
    assert(checkContent(c).some(e => e.includes(word)), `${breakIt} → ${checkContent(c)}`);
  }
});

test('연구는 비용을 한 번 내고 연구소 속도로 끝나며, 나라의 모든 도시가 함께 쓴다', () => {
  const s = fresh();
  s.cities.middle!.ownerId = 'player';
  const rate = (id: string) => cityStats(s, C, s.cities[id]!)['produce:food']!;
  const [home, middle, far] = [rate('home'), rate('middle'), rate('far')], food = s.cities.home!.resources.food!;
  assert(study(s, 'farming').ok);
  assert.equal(s.cities.home!.resources.food, food - 100);
  run(s, 79); // 100초를 +25%로
  assert.deepEqual(s.factions.player!.techs, []);
  run(s, 1);
  assert.deepEqual(s.factions.player!.techs, ['farming']);
  assert.deepEqual(s.tasks, {});
  assert.deepEqual([rate('middle'), rate('far')], [Math.floor(middle * 1.2), far]);
  assert.equal(rate('home'), Math.floor(home / 1.1 * 1.3)); // 영웅의 10%와 연구의 20%는 더한다
});

test('같은 연구는 한 나라에서 한 번만 하고, 다른 도시는 다른 연구를 함께 한다', () => {
  const s = fresh();
  s.cities.middle!.ownerId = 'player';
  assert(!study(s, 'farming', 'middle').ok, '연구소 없음');
  put(C, s.cities.middle!, { lab: 1 });
  assert(study(s, 'farming').ok);
  const before = structuredClone(s);
  for (const [id, city] of [['farming', 'home'], ['farming', 'middle'], ['casting', 'home'], ['smelting', 'home'], ['ghost', 'home'], ['spears', 'far']] as const) assert(!study(s, id, city).ok, id);
  assert.deepEqual(s, before);
  assert(study(s, 'spears', 'middle').ok);
  run(s, 80);
  assert.deepEqual(s.factions.player!.techs, ['spears', 'farming']);
  assert(!study(s, 'farming').ok);
});

test('조건이 모자라면 발전할 수 없고, 나라가 연 다음 도시가 발전해야 새것이 열린다', () => {
  const s = fresh(), c = s.cities.home!, train = () => go(s, { type: 'train', cityId: 'home', unitId: 'bronze-spearman', count: 1 });
  const before = structuredClone(s);
  assert(!advance(s, 'nation').ok, '연구 없음');
  assert(!advance(s, 'age').ok, '나라가 아직');
  assert.match(advanceBlock(s, C, c, 'age')!, /나라가 먼저/);
  assert.deepEqual(s, before);
  learn(s, 'farming', 'casting');
  const food = c.resources.food!;
  assert(advance(s, 'nation').ok);
  assert.equal(c.resources.food, food - 100);
  assert(!advance(s, 'nation').ok && !advance(s, 'age').ok);
  run(s, 60);
  assert.deepEqual([s.factions.player!.ageId, c.ageId], ['bronze', 'primitive']);
  c.resources.metal = 1000;
  assert(!train().ok);
  assert(!study(s, 'smelting').ok);
  assert(advance(s, 'age').ok && !advance(s, 'age').ok);
  run(s, 30);
  assert.equal(c.ageId, 'bronze');
  assert(train().ok && study(s, 'smelting').ok);
  assert.equal(s.factions.rival!.ageId, 'primitive');
  assert.deepEqual(checkState(s, C), []);
});

test('마지막 시대에서는 더 발전하지 않는다', () => {
  const s = fresh();
  s.factions.player!.ageId = s.cities.home!.ageId = 'renaissance';
  assert(!advance(s, 'nation').ok && !advance(s, 'age').ok);
});

test('나라보다 앞선 성을 점령해도 나라가 따라잡을 때까지 새것을 쓰지 못한다', () => {
  const s = fresh(), c = s.cities.far!;
  c.ageId = 'bronze';
  c.resources.metal = 1000;
  s.factions.rival!.ageId = 'bronze';
  assert.equal(cityAge(s, C, c).id, 'bronze');
  c.ownerId = 'player';
  assert.equal(cityAge(s, C, c).id, 'primitive');
  assert(!go(s, { type: 'train', cityId: 'far', unitId: 'bronze-spearman', count: 1 }).ok);
  s.factions.player!.ageId = 'bronze';
  assert(go(s, { type: 'train', cityId: 'far', unitId: 'bronze-spearman', count: 1 }).ok);
});

test('성을 빼앗으면 거기서 하던 연구와 발전은 취소되고, 배운 연구는 넘어가지 않는다', () => {
  const s = fresh(), c = s.cities.far!;
  c.troops = {};
  put(C, c, { lab: 1, town: 2 });
  s.factions.rival!.techs = ['farming', 'casting'];
  assert(go(s, { type: 'research', cityId: 'far', techId: 'spears' }, 'rival').ok && go(s, { type: 'advance', cityId: 'far', kind: 'nation' }, 'rival').ok);
  for (const t of Object.values(s.tasks)) t.finishAt = 1e6;
  assert(go(s, { type: 'march', fromCityId: 'home', toId: 'far', heroId: 'human-attack', troops: { slinger: 1 } }).ok);
  run(s, 400);
  assert.equal(c.ownerId, 'player');
  assert.deepEqual([s.tasks, s.factions.player!.techs, s.factions.rival!.techs, s.factions.rival!.ageId], [{}, [], ['farming', 'casting'], 'primitive']);
});

test('공격과 방어 연구는 배운 나라의 전투에만 쓰인다', () => {
  const s = fresh(), chance = (n: number) => winChance(s, C, { type: 'march', heroId: 'human-attack', fromCityId: 'home', toId: 'middle', troops: { clubman: n, slinger: n } });
  const n = Array.from({ length: 40 }, (_, i) => i + 1).find(i => chance(i) >= 0.5)!;
  const before = chance(n - 1);
  learn(s, 'spears');
  const learned = chance(n - 1);
  assert(learned > before);
  s.cities.middle!.ownerId = 'rival';
  s.factions.rival!.techs = ['spears'];
  assert(chance(n - 1) < learned);
});

test('취소하면 환불되고 다음 연구가 시작된다. 꺼 둔 동안에도 연구와 발전이 끝난다', () => {
  const s = fresh(), c = s.cities.home!;
  study(s, 'farming'); study(s, 'spears');
  const food = c.resources.food!;
  assert(go(s, { type: 'cancelTask', taskId: 't1' }).ok);
  assert.equal(c.resources.food, food + 50);
  assert.equal(s.tasks.t2!.startedAt, s.tick);
  learn(s, 'farming', 'casting');
  assert(advance(s, 'nation').ok);
  runClosed(s, C, 20 * 3600);
  assert.deepEqual(s.factions.player, { id: 'player', raceId: 'human', ageId: 'bronze', techs: ['farming', 'casting', 'spears'] });
});

test('끝난 연구와 시대 발전은 보고 있을 때도, 꺼 두었을 때도 알린다', () => {
  let now = 0;
  const data = new Map<string, string>();
  const g = createGame(CONTENT, { getItem: k => data.get(k) ?? null, setItem: (k, v) => { data.set(k, v); }, removeItem: k => { data.delete(k); } }, () => now, () => 1);
  put(CONTENT, g.state!.cities.home!, { lab: 1 });
  const { time, name } = CONTENT.techs[0]!, wait = (s: number) => { for (let i = 0; i < s; i++) { now += 1000; g.frame(); } };
  assert(g.command({ type: 'research', cityId: 'home', techId: CONTENT.techs[0]!.id }).ok);
  wait(time);
  assert.equal(g.notice, `완료: ${name} 연구`);
  assert(g.command({ type: 'research', cityId: 'home', techId: CONTENT.techs[1]!.id }).ok);
  now += 3600_000;
  g.frame();
  assert.match(g.notice, new RegExp(`완료: ${CONTENT.techs[1]!.name} 연구`));
});

test('개발 2.5단계의 저장이 행군과 훈련까지 그대로 이어진다', () => {
  const now = fresh(false);
  go(now, { type: 'march', fromCityId: 'home', toId: 'middle', heroId: 'human-attack', troops: { clubman: 5 } });
  go(now, { type: 'train', cityId: 'home', unitId: 'clubman', count: 5 });
  raise(now, C, 'home', 'farm');
  run(now, 3);
  const old = toV3(now);
  const r = decode(JSON.stringify({ seq: 1, savedAt: 1, state: old }), C);
  assert(r.ok, JSON.stringify(r));
  assert.equal(r.migratedFrom, 3);
  assert.deepEqual(r.file.state, moved(now));
});

test('연구와 시대가 어긋난 저장을 거절한다', () => {
  for (const breakIt of [
    (s: any) => { s.factions.player.techs = ['ghost']; }, (s: any) => { s.factions.player.techs = ['spears', 'spears']; }, (s: any) => { delete s.factions.player.techs; }, (s: any) => { s.factions.player.techs.push('farming'); },
    (s: any) => { s.tasks.t1.techId = 'ghost'; }, (s: any) => { s.tasks.t2.techId = 'farming'; }, (s: any) => { s.tasks.t3.ageId = 'primitive'; }, (s: any) => { s.tasks.t3.ageId = 'x'; },
    (s: any) => { s.tasks.t4 = { ...s.tasks.t3, id: 't4', cityId: 'middle' }; }, (s: any) => { s.tasks.t3.kind = 'age'; }, (s: any) => { s.tasks.t3.kind = 'party'; }, (s: any) => { s.tasks.t1.cityId = 'middle'; s.cities.middle.ownerId = null; },
  ]) {
    const s = fresh();
    s.cities.middle!.ownerId = 'player';
    study(s, 'farming'); study(s, 'spears');
    learn(s, 'casting');
    assert(advance(s, 'nation').ok);
    s.nextId = 9;
    assert(decode(encode({ seq: 1, savedAt: 1, state: s }), C).ok);
    breakIt(s);
    assert(!decode(encode({ seq: 1, savedAt: 1, state: s }), C).ok, breakIt.toString());
  }
});

test('시대와 병종을 자료로만 더해도 진행 중이던 저장에서 그 시대까지 간다', () => {
  const more = structuredClone(C);
  more.ages.push({ id: 'star', order: 70, name: '별', nation: step(10, { type: 'age', id: 'renaissance' }), city: step(10) });
  more.ages.push({ id: 'copper', order: 15, name: '구리', nation: step(10), city: step(10) }); // 이미 있는 시대 사이에 끼운다
  more.units.push({ ...more.units[0]!, id: 'star-guard', ageId: 'star', next: undefined });
  assert.deepEqual(checkContent(more), []);
  const old = fresh();
  learn(old, 'farming', 'casting', 'smelting');
  assert(advance(old, 'nation').ok); // 끼워 넣기 전에 시작한 발전도 약속한 시대로 끝난다
  const r = decode(encode({ seq: 1, savedAt: 1, state: old }), more);
  assert(r.ok, JSON.stringify(r));
  const s = r.file.state, c = s.cities.home!;
  run(s, 60, more);
  assert.equal(s.factions.player!.ageId, 'bronze');
  for (let i = 0; i < 40 && c.ageId !== 'star'; i++) { advance(s, 'nation', 'home', more); advance(s, 'age', 'home', more); run(s, 60, more); }
  assert.equal(c.ageId, 'star');
  assert.equal(nextAge(more, 'primitive')!.id, 'copper');
  assert(go(s, { type: 'train', cityId: 'home', unitId: 'star-guard', count: 1 }, 'player', more).ok);
});

test('무작위로 연구하고 발전하고 취소해도 자원이 음수가 되지 않고, 막힌 명령은 이유가 있으며, 저장해도 같다', () => {
  let seed = 11;
  const random = (n: number) => { const [v, next] = nextRandom(seed); seed = next; return Math.floor(v * n); };
  const pick = <T>(list: T[]) => list[random(list.length)]!;
  const reached = new Set<string>();
  for (let game = 0; game < 30; game++) {
    let s = fresh();
    Object.assign(s.cities.middle!, { ownerId: 'player' });
    put(C, s.cities.middle!, { lab: 1 });
    for (let i = 0; i < 120; i++) {
      const cityId = pick(['home', 'middle']), c = s.cities[cityId]!, was = structuredClone(s), kind = random(5);
      const techId = pick(C.techs).id, who = pick(['nation', 'age'] as const);
      const block = kind < 2 ? researchBlock(s, C, c, techId) : kind < 4 ? advanceBlock(s, C, c, who) : null;
      const r = kind < 2 ? study(s, techId, cityId) : kind < 4 ? advance(s, who, cityId) : go(s, { type: 'cancelTask', taskId: pick([...Object.keys(s.tasks), 'none']) });
      if (kind < 4) assert.deepEqual(r, block ? { ok: false, reason: block } : { ok: true });
      if (!r.ok) assert.deepEqual(s, was);
      if (random(4)) run(s, random(80)); else runClosed(s, C, random(400));
      assert.deepEqual(checkState(s, C), []);
      const d = decode(encode({ seq: 1, savedAt: 1, state: s }), C);
      assert(d.ok);
      assert.deepEqual(d.file.state, s);
      s = d.file.state;
    }
    reached.add(s.factions.player!.ageId);
  }
  assert(reached.has('renaissance'), '시험이 끝 시대까지 가 보아야 한다');
});

test('건물은 레벨을 올릴 때마다 좋아지는 것이 있다', () => {
  for (const b of CONTENT.buildings) b.levels.forEach((l, i) => assert(!i || l.effects.some(e => e.value > (b.levels[i - 1]!.effects.find(x => x.stat === e.stat)?.value ?? 0)), `${b.name} ${i + 1}`));
});
