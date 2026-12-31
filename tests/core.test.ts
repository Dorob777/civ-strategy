import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { createGame } from '../src/app/game.ts';
import { createSaver, type Store } from '../src/app/storage.ts';
import { CONTENT } from '../src/content/index.ts';
import { checkContent } from '../src/core/content.ts';
import { decode, encode } from '../src/core/save.ts';
import { execute, newGame, SCHEMA, tick } from '../src/core/sim.ts';

const memory = (init: Record<string, string> = {}) => {
  const data = new Map(Object.entries(init));
  const store: Store & { data: Map<string, string>; full: boolean } = {
    data, full: false,
    getItem: k => data.get(k) ?? null,
    setItem(k, v) { if (store.full) throw new Error('QuotaExceeded'); data.set(k, v); },
    removeItem: k => { data.delete(k); },
  };
  return store;
};
const open = (store: Store) => createGame(CONTENT, store, () => 1000, () => 7);
const fresh = () => newGame(CONTENT, 'first', 7);

test('게임 자료에 문제가 없고, 검사기가 잘못된 자료를 잡는다', () => {
  assert.deepEqual(checkContent(CONTENT), []);
  const bad = structuredClone(CONTENT);
  bad.ages[1]!.order = 10;
  bad.scenarios[0]!.cities[0]!.ageId = 'nope';
  bad.scenarios[0]!.cities[1]!.ownerId = 'ghost';
  bad.scenarios[0]!.cities[2]!.id = 'middle';
  assert.equal(checkContent(bad).length, 6); // 없어진 도시에 딸린 자원지 둘도 잡힌다
});

test('core는 화면, 실제 시계, Math.random을 쓰지 않는다', () => {
  for (const f of readdirSync('src/core')) {
    const code = readFileSync(`src/core/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
    assert.doesNotMatch(code, /Math\.random|Date\b|window|document|localStorage|from 'react/, f);
  }
});

test('화면이 자주 그려지든 끊기든 같은 시간이면 상태가 같다', () => {
  const run = (step: number) => {
    let now = 0;
    const store = memory(), start = () => createGame(CONTENT, store, () => now, () => 7);
    let g = start();
    for (; now <= 63_000; now += step) {
      g.frame();
      if (step === 700) { g.save(); g = start(); } // 매번 완전히 껐다 켜도 1초 미만의 시간까지 잃지 않는다
    }
    return g.state;
  };
  assert.equal(run(20)!.tick, 63);
  for (const step of [700, 1000, 4200]) assert.deepEqual(run(step), run(20));
});
test('명령은 실패하면 상태를 바꾸지 않는다', () => {
  const s = fresh(), before = structuredClone(s);
  for (const [actor, cityId, name] of [['player', 'far', '내 성'], ['player', 'nope', '내 성'], ['player', '__proto__', '내 성'], ['player', 'home', '   '], ['player', 'home', '가'.repeat(13)]] as const)
    assert.equal(execute(s, CONTENT, actor, { type: 'renameCity', cityId, name }).ok, false);
  assert.deepEqual(s, before);
  assert.equal(execute(s, CONTENT, 'player', { type: 'renameCity', cityId: 'home', name: ' 새벽성 ' }).ok, true);
  assert.equal(s.cities.home!.name, '새벽성');
});

test('저장하고 다시 열면 상태가 같다', () => {
  let now = 0;
  const store = memory(), g = createGame(CONTENT, store, () => now, () => 7);
  now = 5000;
  g.command({ type: 'renameCity', cityId: 'home', name: '새벽성' });
  assert.equal(g.state!.tick, 5);
  assert.deepEqual(open(store).state, g.state);
});

test('한쪽 저장이 깨져도 직전 저장으로 열고, 정상 저장을 덮어쓰지 않는다', () => {
  const store = memory(), saver = createSaver(store, CONTENT), s = fresh();
  saver.save(s, 1); tick(s, CONTENT); saver.save(s, 2);
  store.data.set('civ-save-b', store.getItem('civ-save-b')!.slice(0, 40));
  const again = createSaver(store, CONTENT), r = again.load();
  assert(r.kind === 'ok' && r.warning);
  assert.equal(r.state.tick, 0);
  const good = store.getItem('civ-save-a');
  again.save(r.state, 3);
  assert.equal(store.getItem('civ-save-a'), good);
});

test('저장 공간이 가득 차면 알리고, 직전 저장이 남는다', () => {
  const store = memory(), g = open(store), before = [...store.data];
  store.full = true;
  g.save();
  assert.equal(g.saveFailed, true);
  assert.deepEqual([...store.data], before);
  store.full = false;
  g.save();
  assert.equal(g.saveFailed, false);
});

test('읽을 수 없는 저장은 새 게임을 시작하기 전까지 건드리지 않고, 시작할 때 따로 보관한다', () => {
  const store = memory({ 'civ-save-a': '깨짐' }), g = open(store);
  assert(g.error && !g.state);
  g.frame(); g.save();
  assert.equal(store.getItem('civ-save-a'), '깨짐');
  store.full = true;
  assert.equal(g.restart(), false);
  store.full = false;
  assert.equal(g.restart(), true);
  assert.equal(store.getItem('civ-save-a-broken'), '깨짐');
  assert(open(store).state);
});

test('더 새로운 버전의 저장은 덮어쓰지 않는다', () => {
  const store = memory(), s = fresh();
  createSaver(store, CONTENT).save(s, 1);
  store.data.set('civ-save-b', encode({ seq: 2, savedAt: 2, state: { ...s, schemaVersion: 99 } }));
  assert(open(store).error);
});

test('새 버전 저장을 두고 새 게임을 시작하면, 다시 열어도 새 게임이 이어진다', () => {
  for (const [newer, old] of [['civ-save-a', 'civ-save-b'], ['civ-save-b', 'civ-save-a']] as const) {
    const future = encode({ seq: 10, savedAt: 2, state: { ...fresh(), schemaVersion: 99 } });
    const store = memory({ [newer]: future, [old]: encode({ seq: 9, savedAt: 1, state: { ...fresh(), tick: 500 } }) });
    const g = open(store);
    assert.equal(g.restart(), true);
    const again = open(store);
    assert.equal(again.error, '');
    assert.equal(again.state!.tick, 0);
    assert.equal(store.getItem(`${newer}-broken`), future);
  }
});

test('옛 버전의 저장을 차례로 바꾸고, 바꿀 방법이 없으면 거절한다', () => {
  const raw = encode({ seq: 1, savedAt: 1, state: fresh() });
  const r = decode(raw, CONTENT, { [SCHEMA]: s => ({ ...s, tick: s.tick + 1 }), [SCHEMA + 1]: s => ({ ...s, tick: s.tick * 10 }) }, SCHEMA + 2);
  assert(r.ok && r.migratedFrom === SCHEMA);
  assert.equal(r.file.state.tick, 10);
  assert.equal(r.file.state.schemaVersion, SCHEMA + 2);
  assert.equal(decode(raw, CONTENT, {}, SCHEMA + 1).ok, false);
});

test('개발 1단계의 저장이 이름과 시간을 지키며 열린다', () => {
  const { home, middle, far } = fresh().cities;
  const old = (c: any, name = c.name) => ({ id: c.id, name, ownerId: c.ownerId, ageId: c.ageId });
  const raw = JSON.stringify({ seq: 3, savedAt: 5, state: {
    schemaVersion: 1, contentVersion: '1', tick: 77, rng: 7, scenarioId: 'first', playerFactionId: 'player',
    factions: Object.fromEntries(['player', 'rival'].map(id => [id, { id, ageId: 'primitive' }])), cities: { home: old(home, '새벽성'), middle: old(middle), far: old(far) },
  } });
  const r = decode(raw, CONTENT);
  assert(r.ok, JSON.stringify(r));
  assert.equal(r.migratedFrom, 1);
  const { sites } = fresh();
  sites['home-forest']!.level = sites['far-forest']!.level = 1; // 그때는 도시마다 제재소가 있었다
  sites['far-quarry']!.workers = 0;
  assert.deepEqual(r.file.state, { ...fresh(), tick: 77, sites, cities: { home: { ...home, name: '새벽성' }, middle, far } });
});

test('업데이트로 도시와 세력이 늘어나도 진행 중인 게임이 이어진다', () => {
  const s = fresh();
  s.tick = 500;
  s.cities.home!.name = '새벽성';
  s.cities.far!.ownerId = 'player';
  const bigger = structuredClone(CONTENT);
  bigger.scenarios[0]!.factions.push({ id: 'north', name: '북쪽 세력', raceId: 'elf', ageId: 'bronze' });
  bigger.scenarios[0]!.cities.push({ id: 'north-gate', name: '북문', ownerId: 'north', ageId: 'bronze', x: 1, y: 1, troops: {} });
  const r = decode(encode({ seq: 1, savedAt: 1, state: s }), bigger);
  assert(r.ok);
  assert.equal(r.file.state.cities['north-gate']!.ownerId, 'north');
  assert.deepEqual({ ...s.cities, 'north-gate': r.file.state.cities['north-gate'] }, r.file.state.cities);
  assert.equal(r.file.state.tick, 500);
});

test('규칙에 어긋난 저장을 거절한다', () => {
  for (const breakIt of [
    (s: any) => { s.tick = -1; }, (s: any) => { s.tick = 1.5; }, (s: any) => { s.scenarioId = 'x'; },
    (s: any) => { s.cities.home.ownerId = 'ghost'; }, (s: any) => { s.cities.home.ownerId = null; }, (s: any) => { s.cities.home.ageId = 'x'; },
    (s: any) => { s.factions = []; }, (s: any) => { s.cities.home = null; },
    (s: any) => { s.playerFactionId = 'rival'; }, (s: any) => { s.cities.ghost = { ...s.cities.home, id: 'ghost' }; },
  ]) {
    const s = fresh();
    breakIt(s);
    assert.equal(decode(encode({ seq: 1, savedAt: 1, state: s }), CONTENT).ok, false, breakIt.toString());
  }
});
