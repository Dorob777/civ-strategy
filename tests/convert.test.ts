/* 옛 병종을 새 시대의 병종으로 바꾸기, 영웅의 나라 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as C } from '../src/content/index.ts';
import { HEROES, NATIONS } from '../src/content/names.ts';
import { checkState } from '../src/core/save.ts';
import { convertStep, execute, nextUnits, olderUnits, runClosed, type Command, type GameState } from '../src/core/sim.ts';
import { newGame, put } from './help.ts';

const go = (s: GameState, cmd: Command) => execute(s, C, 'player', cmd), valid = (s: GameState) => assert.deepEqual(checkState(s, C), []);
const convert = (from: string, unitId: string, count: number): Command => ({ type: 'convert', cityId: 'home', from, unitId, count });
function iron(): GameState {
  const s = newGame(C, 'first', 1, 'human'), city = s.cities.home!;
  put(C, city, { town: 6, barracks: 3, archery: 3 });
  s.factions.player!.ageId = city.ageId = 'iron';
  city.resources = { food: 2000, wood: 2000, stone: 2000, gold: 2000, metal: 2000 };
  city.troops = { clubman: 30, slinger: 20 };
  return s;
}

test('옛 병종은 차액과 시간을 들여 두 시대 위의 병종으로도 바뀐다', () => {
  const s = iron(), city = s.cities.home!, people = city.population;
  assert.deepEqual(olderUnits(C, 'iron-swordsman').map(u => u.id), ['clubman', 'bronze-spearman']);
  assert.deepEqual(convertStep(C, 'clubman', 'iron-swordsman'), { cost: { food: 40, wood: 10, metal: 35 }, time: 8 });
  assert(go(s, convert('clubman', 'iron-swordsman', 30)).ok);
  assert.deepEqual([city.troops, city.resources.metal, city.population], [{ slinger: 20 }, 2000 - 35 * 30, people]);
  valid(s);
  runClosed(s, C, 600);
  assert.deepEqual(city.troops, { slinger: 20, 'iron-swordsman': 30 });
  valid(s);
});

test('마지막 시대를 뺀 모든 병종은 바로 다음 시대의 같은 줄 병종으로 이어진다', () => {
  for (const u of C.units) {
    const age = C.ages.findIndex(a => a.id === u.ageId), next = nextUnits(C, u.id)[0];
    if (age === C.ages.length - 1) assert(!next, u.id); else assert.deepEqual([next?.ageId, next?.row, next?.fly], [C.ages[age + 1]!.id, u.row, u.fly], u.id);
  }
});

test('취소하면 옛 병종으로 돌아온다', () => {
  const s = iron(), city = s.cities.home!;
  assert(go(s, convert('slinger', 'longbowman', 5)).ok);
  assert(go(s, { type: 'cancelTask', taskId: Object.keys(s.tasks)[0]! }).ok);
  assert.deepEqual(city.troops, { clubman: 30, slinger: 20 });
  valid(s);
});

test('다른 갈래, 지난 시대, 없는 병력, 아직 열지 않은 시대, 모자란 자원으로는 바꿀 수 없다', () => {
  const s = iron(), before = JSON.stringify(s);
  for (const c of [convert('clubman', 'longbowman', 1), convert('iron-swordsman', 'clubman', 1), convert('clubman', 'iron-swordsman', 31), convert('clubman', 'iron-swordsman', -1), convert('bronze-spearman', 'iron-swordsman', 1), convert('clubman', 'legionary', 1), convert('', 'iron-swordsman', 1)]) assert(!go(s, c).ok);
  assert.equal(JSON.stringify(s), before);
  s.cities.home!.resources.metal = 34;
  assert(!go(s, convert('clubman', 'iron-swordsman', 1)).ok);
});

test('새 병종의 훈련소를 지어야 그곳에서 바꿀 수 있다', () => {
  const s = iron(), city = s.cities.home!;
  put(C, city, { archery: 0 });
  for (const to of ['bronze-archer', 'longbowman']) assert.match((go(s, convert('slinger', to, 1)) as { reason: string }).reason, /궁병 훈련소.*먼저 지어/);
  assert(go(s, convert('clubman', 'iron-swordsman', 1)).ok);
  put(C, city, { archery: 1 });
  assert(go(s, convert('slinger', 'longbowman', 1)).ok);
  assert.equal(Object.values(s.tasks).length, 2); // 훈련소마다 대기열이 따로다
});

test('모든 영웅 이름은 한 나라에만 있다', () => {
  const names = [...new Set(Object.values(HEROES).flat().flatMap(x => x.trim().split(/\s+/)))].sort();
  assert.deepEqual(Object.values(NATIONS).flat().sort(), names);
});
