import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as C } from '../src/content/index.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { execute, marketGoods, marketLeft, marketRate, newGame, runClosed, tick, type Command, type GameState } from '../src/core/sim.ts';
import { put } from './help.ts';

const go = (s: GameState, cmd: Command) => execute(s, C, 'player', cmd);
const start = (seed = 1, race = 'human') => { const s = newGame(C, 'first', seed, race); tick(s, C); return { s, c: s.cities.home! }; };
const same = (s: GameState) => { const r = decode(encode({ seq: 1, savedAt: 1, state: s }), C); assert(r.ok); assert.deepEqual(r.file.state, s); };

test('영웅 없이 선술집과 후보 다섯으로 시작하고, 첫 영웅만 무료다', () => {
  for (const r of C.races) {
    const { s, c } = start(1, r.id);
    assert.deepEqual(s.heroes, {});
    assert.equal(c.tavern!.offers.length, 5);
    assert(c.tavern!.offers.every(h => h.raceId === r.id));
    c.resources.gold = 0;
    const [a, b] = c.tavern!.offers;
    assert(go(s, { type: 'hire', cityId: 'home', heroId: a!.id }).ok, '금화가 없어도 된다');
    const was = structuredClone(s);
    assert(!go(s, { type: 'hire', cityId: 'home', heroId: b!.id }).ok);
    assert.deepEqual(s, was);
    c.resources.gold = 1e6;
    assert(go(s, { type: 'hire', cityId: 'home', heroId: b!.id }).ok);
    assert.equal(c.resources.gold, 1e6 - C.grades[b!.grade - 1]!.cost.gold!);
    same(s);
  }
  const all = Array.from({ length: 40 }, (_, i) => start(i + 1).c.tavern!.offers).flat();
  assert(new Set(all.map(h => h.grade)).size >= 4 && new Set(all.map(h => h.classId)).size === 4 && new Set(all.map(h => h.roleId)).size === C.roles.length, '등급과 직업과 유형이 모두 섞여 나온다');
});

test('다시 뽑기는 세 번까지 무료이고, 그 뒤로는 값이 두 배씩 오르다가 새 영웅이 오면 돌아온다', () => {
  const { s, c } = start(), roll = () => go(s, { type: 'reroll', cityId: 'home' });
  c.resources.gold = 0;
  const { until } = c.tavern!, seen = new Set(c.tavern!.offers.map(h => h.id));
  for (let i = 0; i < 3; i++) {
    assert(roll().ok);
    assert.equal(c.tavern!.offers.length, 5);
    for (const h of c.tavern!.offers) { assert(!seen.has(h.id)); seen.add(h.id); }
  }
  const was = structuredClone(s);
  assert(!roll().ok);
  assert.deepEqual(s, was);
  c.resources.gold = 700;
  assert(roll().ok && roll().ok && roll().ok);
  assert.equal(c.resources.gold, 0, '100 + 200 + 400');
  assert.equal(c.tavern!.until, until, '새 영웅이 오는 때는 그대로다');
  same(s);
  runClosed(s, C, C.rules.tavernSeconds);
  assert.deepEqual([c.tavern!.paid, s.freeRerolls], [0, 0]);
  delete c.buildings.tavern; c.tavern = null;
  assert(!roll().ok);
});

test('버전 13의 저장은 영웅을 그대로 이어 가고, 첫 고용은 무료가 아니다', () => {
  const { s, c } = start();
  assert(go(s, { type: 'hire', cityId: 'home', heroId: c.tavern!.offers[0]!.id }).ok);
  const old: any = structuredClone(s);
  old.schemaVersion = 13; delete old.freeHire; delete old.freeRerolls; delete old.cities.home.tavern.paid;
  const r = decode(JSON.stringify({ seq: 1, savedAt: 1, state: old }), C);
  assert(r.ok);
  assert.deepEqual(r.file.state, s);
});

test('시장의 비율은 여섯 시간마다 바뀌고, 바꾼 만큼만 오간다', () => {
  const { s, c } = start(), swap = (give: string, take: string, amount: number) => go(s, { type: 'exchange', cityId: 'home', give, take, amount });
  assert(!swap('food', 'wood', 100).ok, '시장이 없다');
  put(C, c, { market: 1 });
  Object.assign(c.resources, { food: 1000, wood: 100, gold: 100 });
  const rate = marketRate(s, C, 'food', 'wood');
  for (const [a, b, n] of [['food', 'food', 10], ['food', 'ore', 10], ['food', 'metal', 10], ['x', 'wood', 10], ['food', 'wood', 0], ['food', 'wood', -5], ['food', 'wood', 1.5], ['food', 'wood', NaN], ['food', 'wood', 1001]] as const) {
    const was = structuredClone(s);
    assert(!swap(a, b, n).ok, `${a} ${b} ${n}`);
    assert.deepEqual(s, was);
  }
  assert(swap('food', 'wood', 500).ok);
  assert.deepEqual([c.resources.food, c.resources.wood], [500, 100 + Math.floor(500 * rate / 100)]);
  c.resources.wood = 1e6;
  assert(!swap('food', 'wood', 100).ok, '창고가 가득 찼다');
  assert(swap('food', 'gold', 100).ok, '금화는 한도가 없다');
  assert.deepEqual(checkState(s, C).filter(x => !x.includes('자원')), []);

  const left = marketLeft(s, C), goods = marketGoods(s, C, c).map(r => r.id), table = () => goods.flatMap(a => goods.filter(b => b !== a).map(b => marketRate(s, C, a, b)));
  const now = table();
  s.tick += left - 1;
  assert.deepEqual(table(), now);
  s.tick += 1;
  assert.notDeepEqual(table(), now);
  assert.equal(marketLeft(s, C), 6 * 3600);
  for (let i = 0; i < 200; i++, s.tick += 6 * 3600) for (const a of goods) for (const b of goods) if (a !== b) assert(marketRate(s, C, a, b) >= 1 && marketRate(s, C, a, b) * marketRate(s, C, b, a) < 1e4, '같은 때에 되바꾸면 늘 손해다');
});
