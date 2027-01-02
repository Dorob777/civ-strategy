/* 월드맵의 몬스터: 다른 곳에 다른 레벨로 다시 나타나고, 다른 성의 부대도 사냥한다 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as C } from '../src/content/index.ts';
import { checkState, decode, MIGRATIONS } from '../src/core/save.ts';
import { survey } from '../src/ui/ground.ts';
import { breed, friendly, monster, monsters, newGame, position, respawnIn, runClosed, scenario, tick, type GameState } from '../src/core/sim.ts';

const S = C.scenarios[0]!, key = (s: GameState, id: string) => { const p = position(s, C, id); return `${p.x},${p.y}`; };
const places = (s: GameState) => [...S.cities, ...S.sites, ...S.realms, ...S.monsters].map(d => key(s, d.id));

test('쓰러진 몬스터는 때가 되면 다른 빈자리에 무작위 레벨로 나타나고, 보스는 자리만 바뀐다', () => {
  const s = newGame(C, 'first', 7, 'human'), wilds = S.monsters.filter(m => !m.boss && m.id !== 'start-m6').slice(0, 60), boss = S.monsters.find(m => m.boss === 10)!;
  const before = new Map([...wilds, boss].map(m => [m.id, key(s, m.id)]));
  for (const m of [...wilds, boss]) s.slain[m.id] = s.tick + 1;
  s.slain['start-m6'] = s.tick + 100;
  tick(s, C);
  assert.deepEqual(Object.keys(s.slain), ['start-m6']);
  assert(respawnIn(s, 'start-m6') > 0 && !s.wilds['start-m6']);
  for (const [id, was] of before) assert.notEqual(key(s, id), was, id);
  assert.equal(new Set(places(s)).size, places(s).length); // 아무 데도 겹치지 않는다
  const levels = new Set(wilds.map(m => monster(s, C, m.id)!.level));
  assert(levels.size >= 6 && levels.has(1), [...levels].join());
  assert.equal(monster(s, C, boss.id)!.boss, 10);
  assert(wilds.every(m => monster(s, C, m.id)!.id === m.id && monsters(s, C).find(x => x.id === m.id)!.level === monster(s, C, m.id)!.level));
  assert.deepEqual(checkState(s, C), []);
  for (const bad of [{ x: 1, y: 1, like: 'x' }, { x: -1, y: 1, like: 'start-m1' }, { x: 1, y: 1, like: boss.id }, { x: 1, y: 9999, like: 'start-m1' }]) assert.notDeepEqual(checkState({ ...s, wilds: { 'start-m1': bad } }, C), []);
});

test('누가 가고 있는 몬스터는 그 부대가 닿을 때까지 나타나지 않는다', () => {
  const s = newGame(C, 'first', 7, 'human'), id = 'start-m1';
  s.slain[id] = s.tick + 1;
  s.foes.f999 = { id: 'f999', realmId: 'middle', name: '적장', sex: 'm', classId: 'sword', level: 2, troops: { clubman: 5 }, toId: id, departAt: s.tick, arriveAt: s.tick + 50, goneAt: null, bandId: null };
  const was = key(s, id);
  runClosed(s, C, 50);
  assert.deepEqual([key(s, id), respawnIn(s, id)], [was, 1]);
  runClosed(s, C, 1);
  assert(!s.slain[id] && key(s, id) !== was);
});

test('다른 성의 부대가 몬스터를 사냥한다. 시작하는 땅의 몬스터와 보스는 노리지 않고, 거의 언제나 이긴다', () => {
  const s = newGame(C, 'first', 3, 'human'), sent = new Set<string>();
  let wins = 0, most = 0;
  for (let i = 0; i < 48 * 2; i++) {
    runClosed(s, C, 1800);
    const out = Object.values(s.foes).filter(f => f.goneAt === null && breed(s, C, f.toId));
    most = Math.max(most, out.length);
    for (const f of out) { if (!sent.has(f.id)) { sent.add(f.id); assert(!monster(s, C, f.toId)!.boss && monster(s, C, f.toId)!.level <= f.level && !friendly(s, f.realmId) && !f.toId.startsWith('start-')); } }
    wins += Object.values(s.slain).filter(at => at > s.tick).length ? 1 : 0;
  }
  assert(sent.size > 30 && most > 3 && most <= C.rules.hunterMax && wins > 10, `${sent.size} ${most} ${wins}`);
  assert(s.world.news.filter(n => n.kind === 'hunt').length <= 3);
  const slow = structuredClone(s);
  runClosed(s, C, 9000);
  for (let i = 0; i < 9000; i++) tick(slow, C);
  assert.deepEqual(s, slow);
});

test('정찰병이 나가 있던 버전 14의 저장도 이어진다', () => {
  const { wilds, ...old } = newGame(C, 'first', 7, 'human') as any;
  Object.assign(old, { schemaVersion: 14, scouts: { middle: { at: 27, until: 7227 } } });
  const d = decode(JSON.stringify({ seq: 1, savedAt: 0, state: old }), C);
  assert(d.ok, JSON.stringify(d).slice(0, 200));
});

test('버전 16의 저장: 이미 다시 나타난 몬스터는 그대로 있고, 새 몬스터가 옮겨 온 숲과 겹치면 비켜난다', () => {
  const s = newGame(C, 'first', 7, 'human'), fresh = S.monsters.find(m => m.id === 'l1-w1')!, site = Object.values(s.sites).find(x => x.id.startsWith('l1-'))!;
  const { wilds, ...old } = structuredClone(s) as any;
  old.sites[site.id].at = { ...position(s, C, fresh.id) };
  old.tick = 1000;
  old.slain = { 'start-m1': 500, 'start-m2': 2000 };
  const next = MIGRATIONS[16]!(old, C) as GameState;
  assert.deepEqual(next.slain, { 'start-m2': 2000, 'l1-w1': 1000 });
  tick(next, C);
  assert.equal(new Set(places(next)).size, places(next).length);
  assert.equal(scenario(next, C).monsters.filter(m => !m.boss).length, 606 + 152);
});

test('물에 사는 몬스터는 어디서 시작해도 물 위에 있고, 쓰러지면 같은 종류의 물에 다시 나타난다', () => {
  const swim = S.monsters.filter(m => m.water), w = S.world!, X = 18, Y = 27, land = [...S.cities, ...S.realms, ...S.monsters.filter(m => !m.water), ...S.sites];
  const kindAt = (s: GameState, id: string) => { const p = position(s, C, id); return w.waters.find(q => q.x === p.x && q.y === p.y)?.kind; };
  for (let seed = 1; seed <= 200; seed++) {
    const s = newGame(C, 'first', seed * 7919, 'human');
    assert(swim.every(m => kindAt(s, m.id) === m.water));
    assert.equal(new Set(swim.map(m => key(s, m.id))).size, swim.length, String(seed));
    if (seed > 8) continue;
    const f = survey([...land.map(d => position(s, C, d.id)), ...w.cells].map((p): [number, number] => [p.x * X, p.y * Y]), w.width * X, w.height * Y);
    for (const p of w.waters) if (!(p.x > s.origin.x - w.shore && p.x < s.origin.x + w.size + w.shore && p.y > s.origin.y - w.shore && p.y < s.origin.y + w.size + w.shore)) assert(f.water(p.x * X, p.y * Y) < -8, `${seed} ${p.x},${p.y}`);
  }
  const s = newGame(C, 'first', 7, 'human');
  for (const m of swim) s.slain[m.id] = s.tick + 1;
  tick(s, C);
  assert(swim.every(m => kindAt(s, m.id) === m.water && monster(s, C, m.id)!.water === m.water));
  assert.deepEqual(checkState(s, C), []);
});
