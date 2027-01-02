/* 부상병과 병원, 정찰 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as REAL } from '../src/content/index.ts';
import type { Content } from '../src/core/content.ts';
import { checkState, decode } from '../src/core/save.ts';
import { cityStats, execute, freeBeds, headcount, healStep, position, realm, runClosed, scoutAt, scoutsLeft, scoutStep, seen, type Command, type GameState } from '../src/core/sim.ts';
import { put, newGame } from './help.ts';

const C: Content = { ...REAL, rules: { ...REAL.rules, weatherSeconds: 0, bandChance: 0, foeChance: 0, realmWars: 0, realmPactChance: 0, sunBonus: 0, pleaChance: 0, eventChance: 0 } }, R = C.rules;
const go = (s: GameState, cmd: Command) => execute(s, C, 'player', cmd);
const valid = (s: GameState) => assert.deepEqual(checkState(s, C), []);
/** 병원의 레벨을 정한 새 게임. 종족의 힘(부활)이 끼어들지 않게 인간으로 한다 */
function fresh(hospital: number): GameState {
  const s = newGame(C, 'first', 1, 'human'), city = s.cities.home!;
  put(C, city, { town: 3, hospital });
  city.resources = { food: 2000, wood: 2000, stone: 2000, gold: 5000 };
  return s;
}
/** 아주 센 성을 쳐서 모두 잃는다 */
function defeat(s: GameState, troops: Record<string, number>) {
  const strong = C.scenarios[0]!.realms.toSorted((a, b) => b.level - a.level)[0]!, hero = Object.values(s.heroes)[0]!;
  s.cities.home!.troops = { ...troops };
  assert(go(s, { type: 'march', fromCityId: 'home', toId: strong.id, heroId: hero.id, troops }).ok);
  s.armies[Object.keys(s.armies)[0]!]!.fightAt = s.armies[Object.keys(s.armies)[0]!]!.arriveAt = s.tick + 1;
  runClosed(s, C, 1);
  assert.equal(s.reports[0]!.won, false);
}

test('진 병력의 절반이 병원에 오고, 병원이 없으면 살지 못한다', () => {
  for (const level of [0, 1]) {
    const s = fresh(level);
    defeat(s, { clubman: 20, slinger: 10 });
    assert.deepEqual([s.cities.home!.wounded, s.reports[0]!.wounded], level ? [{ clubman: 10, slinger: 5 }, 15] : [{}, 0]);
    valid(s);
  }
});

test('자리가 모자라면 오래 훈련한 병종부터 살리고, 치료 중인 병사도 자리를 쓴다', () => {
  const s = fresh(1), city = s.cities.home!, beds = cityStats(s, C, city).beds!;
  city.wounded = { clubman: beds - 7 };
  assert(go(s, { type: 'heal', cityId: 'home', troops: { clubman: beds - 7 } }).ok);
  assert.equal(freeBeds(s, C, city), 7);
  defeat(s, { clubman: 20, slinger: 10 });
  assert.deepEqual([city.wounded.slinger, city.wounded.clubman, freeBeds(s, C, city)], [5, 2, 0]);
  valid(s);
});

test('치료는 새 훈련보다 싸고, 끝나면 주둔군이 된다. 취소하면 부상병으로 남는다', () => {
  const s = fresh(1), city = s.cities.home!, step = healStep(C, { clubman: 10 }), unit = C.units.find(u => u.id === 'clubman')!;
  assert.deepEqual(step, { cost: { food: Math.ceil(unit.cost.food! * 10 * R.healCost), wood: Math.ceil(unit.cost.wood! * 10 * R.healCost) }, time: unit.time * 10 * R.healTime });
  city.troops = {};
  city.wounded = { clubman: 12 };
  assert(!go(s, { type: 'heal', cityId: 'home', troops: { clubman: 13 } }).ok);
  assert(!go(s, { type: 'heal', cityId: 'home', troops: {} }).ok);
  assert(go(s, { type: 'heal', cityId: 'home', troops: { clubman: 10 } }).ok);
  assert(!go(s, { type: 'heal', cityId: 'home', troops: { clubman: 2 } }).ok, '한 번에 한 무리씩');
  valid(s);
  assert(go(s, { type: 'cancelTask', taskId: Object.keys(s.tasks)[0]! }).ok);
  assert.equal(city.wounded.clubman, 12);
  assert(go(s, { type: 'heal', cityId: 'home', troops: { clubman: 10 } }).ok);
  runClosed(s, C, step.time);
  assert.deepEqual([city.troops, city.wounded.clubman, Object.keys(s.tasks).length], [{ clubman: 10 }, 2, 0]);
  valid(s);
});

test('정찰병이 닿은 뒤 정해진 시간 동안만 다른 성의 병력이 보인다', () => {
  const s = fresh(0), def = realm(s, C, 'middle')!, { cost, time } = scoutStep(s, C, def), gold = s.cities.home!.resources.gold!;
  assert(!seen(s, C, 'middle') && seen(s, C, 'home'));
  assert(go(s, { type: 'scout', realmId: 'middle' }).ok);
  assert.equal(s.cities.home!.resources.gold, gold - cost.gold!);
  assert(!go(s, { type: 'scout', realmId: 'middle' }).ok);
  const [from, to] = [position(s, C, 'home'), position(s, C, 'middle')], near = (x: number, y: number, slack: number) => { const p = scoutAt(s, C, def); return Math.hypot(p.x - x, p.y - y) <= slack; }, step = Math.hypot(to.x - from.x, to.y - from.y) / time + 0.01;
  assert(near(from.x, from.y, 0.01), '내 성에서 떠난다');
  runClosed(s, C, time - 1);
  assert(near(to.x, to.y, step));
  assert(!seen(s, C, 'middle'));
  runClosed(s, C, 1);
  assert(seen(s, C, 'middle') && near(to.x, to.y, 0.01));
  valid(s);
  assert.equal(scoutsLeft(s, C, 'home'), R.scoutMax - 1);
  runClosed(s, C, time - 1);
  assert(near(from.x, from.y, step) && scoutsLeft(s, C, 'home') === R.scoutMax - 1, '확인하면 바로 돌아온다');
  runClosed(s, C, 1);
  assert(near(from.x, from.y, 0.01) && scoutsLeft(s, C, 'home') === R.scoutMax);
  runClosed(s, C, R.scoutSeconds - time - 1);
  assert(seen(s, C, 'middle'), '돌아온 뒤에도 확인한 병력이 보인다');
  runClosed(s, C, 1);
  assert(!seen(s, C, 'middle') && !s.scouts.middle);
  assert(go(s, { type: 'scout', realmId: 'middle' }).ok, '다시 보낼 수 있다');
  s.cities.home!.resources.gold = 0;
  assert(!go(s, { type: 'scout', realmId: 'far' }).ok, '금화가 든다');
});

test('버전 9 저장도 열린다', () => {
  const s = fresh(1);
  defeat(s, { clubman: 20 });
  const { scouts, ...old }: any = structuredClone(s);
  for (const c of Object.values<any>(old.cities)) delete c.wounded;
  for (const r of old.reports) delete r.wounded;
  const d = decode(JSON.stringify({ seq: 1, savedAt: 1, state: { ...old, schemaVersion: 9 } }), C);
  assert(d.ok && scouts);
  assert.equal(headcount(d.file.state.cities.home!.wounded), 0);
});

test('성마다 세 곳까지 동시에 정찰하고, 다 나가면 다음으로 가까운 성이 보낸다', () => {
  const s = fresh(0), ids = C.scenarios[0]!.realms.map(r => r.id).filter(id => id !== 'middle'), scout = (id: string) => go(s, { type: 'scout', realmId: id });
  s.cities.home!.resources.gold = 1e6;
  for (const id of ids.slice(0, 3)) assert(scout(id).ok);
  valid(s);
  assert(!scout(ids[3]!).ok);
  s.cities.middle = { ...structuredClone(s.cities.home!), id: 'middle' };
  for (const id of ids.slice(3, 6)) assert(scout(id).ok);
  assert.deepEqual(Object.values(s.scouts).map(x => x.from), ['home', 'home', 'home', 'middle', 'middle', 'middle']);
  assert(!scout(ids[6]!).ok);
  runClosed(s, C, s.scouts[ids[0]!]!.back - s.tick);
  assert(scout(ids[6]!).ok, '돌아온 정찰병은 다시 나간다');
});

test('버전 14 저장에서 나가 있던 정찰병도 돌아온다', () => {
  const s = fresh(0);
  assert(go(s, { type: 'scout', realmId: 'middle' }).ok);
  const { at, until } = s.scouts.middle!, d = decode(JSON.stringify({ seq: 1, savedAt: 1, state: { ...s, scouts: { middle: { at, until } }, schemaVersion: 14 } }), C);
  assert(d.ok);
  assert.deepEqual(d.file.state.scouts, s.scouts);
});
