/* 다른 성이 먼저 보내는 요청 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENT as REAL } from '../src/content/index.ts';
import type { Content } from '../src/core/content.ts';
import { checkState, decode } from '../src/core/save.ts';
import { execute, resting, runClosed, scenario, tick, tradeGoods, realm, type Command, type GameState, type Plea } from '../src/core/sim.ts';
import { newGame } from './help.ts';

const quiet = { weatherSeconds: 0, bandChance: 0, foeChance: 0, realmWars: 0, realmPactChance: 0, sunBonus: 0, offerChance: 0 };
const C: Content = { ...REAL, rules: { ...REAL.rules, ...quiet, pleaChance: 0, eventChance: 0 } }, ASK: Content = { ...C, rules: { ...C.rules, pleaChance: 100 } }, R = C.rules;
const fresh = (seed = 1): GameState => ({ ...newGame(C, 'first', seed, 'human'), nextId: 200 });
const go = (s: GameState, cmd: Command) => execute(s, C, 'player', cmd);
const valid = (s: GameState) => assert.deepEqual(checkState(s, C), []);
const plea = (s: GameState, more: Partial<Plea>): Plea => s.pleas.p1 = { id: 'p1', kind: 'trade', realmId: 'middle', targetId: 'food', take: 'gold', state: 'asked', until: s.tick + 1000, ...more };
const wild = C.scenarios[0]!.monsters.find(m => !m.boss && m.level === 1)!, favor = (s: GameState, id = 'middle') => s.realms[id]?.favor ?? 0;

test('가까운 성이 할 수 있는 일을 부탁하고, 쉬는 시간에는 보내지 않으며 한꺼번에 쌓이지 않는다', () => {
  const kinds = new Set<string>();
  for (let seed = 1; seed <= 12; seed++) {
    const s = fresh(seed);
    s.epoch = 3 * 3600; // 한국시간 정오
    s.heroes[Object.keys(s.heroes)[0]!]!.level = 8;
    for (let i = 0; i < 24; i++) {
      const before = Object.keys(s.pleas);
      runClosed(s, ASK, 3600);
      const added = Object.values(s.pleas).filter(p => !before.includes(p.id));
      if (resting(s, ASK)) assert.equal(added.length, 0);
      for (const p of added) {
        kinds.add(p.kind);
        if (p.kind === 'hunt') assert(scenario(s, ASK).monsters.find(m => m.id === p.targetId)!.level <= 8);
      }
      assert(Object.keys(s.pleas).length <= R.pleaMax);
      valid(s);
    }
  }
  assert.deepEqual([...kinds].sort(), ['avenge', 'hunt', 'trade']);
});

test('무역 요청을 받아들이면 바로 바꾸고, 거절하면 친밀도가 조금 내려간다', () => {
  const s = fresh(), home = s.cities.home!, goods = tradeGoods(s, C, home, realm(s, C, 'middle')!);
  home.resources.food = 0;
  plea(s, {});
  assert(!go(s, { type: 'plea', pleaId: 'p1', accept: true }).ok, '줄 것이 없다');
  assert(s.pleas.p1);
  Object.assign(home.resources, { food: goods.food, gold: 0 });
  assert(go(s, { type: 'plea', pleaId: 'p1', accept: true }).ok);
  assert.deepEqual([home.resources.food, home.resources.gold, favor(s), Object.keys(s.pleas).length], [0, goods.gold, R.pleaFavor.trade, 0]);
  plea(s, {});
  assert(go(s, { type: 'plea', pleaId: 'p1', accept: false }).ok);
  assert.equal(favor(s), R.pleaFavor.trade - R.pleaRefuse);
  assert(!go(s, { type: 'plea', pleaId: 'p1', accept: true }).ok);
  valid(s);
});

test('맡은 사냥을 해내면 친해지고, 때를 넘기면 실망한다. 남이 먼저 잡으면 없던 일이 된다', () => {
  for (const how of ['win', 'late', 'other'] as const) {
    const s = fresh(), hero = Object.values(s.heroes)[0]!;
    hero.level = 20;
    s.realms.middle = { name: null, favor: 40, ally: false, word: null, giftAt: 0, hurt: null, vassal: false, why: [] };
    plea(s, { kind: 'hunt', targetId: wild.id, take: '' });
    assert(go(s, { type: 'plea', pleaId: 'p1', accept: true }).ok);
    assert.deepEqual([s.pleas.p1!.state, s.pleas.p1!.until], ['taken', s.tick + R.pleaSeconds.hunt]);
    assert(!go(s, { type: 'plea', pleaId: 'p1', accept: false }).ok, '맡은 것은 거절할 수 없다');
    if (how === 'win') { s.cities.home!.troops = { clubman: 50 }; assert(go(s, { type: 'march', fromCityId: 'home', toId: wild.id, heroId: hero.id, troops: { clubman: 40 } }).ok); }
    if (how === 'other') { s.slain[wild.id] = s.tick + 9999; tick(s, C); assert.deepEqual([Object.keys(s.pleas).length, favor(s)], [0, 40]); continue; }
    runClosed(s, C, R.pleaSeconds.hunt + 1);
    assert.deepEqual([s.pleas.p1!.state, favor(s)], how === 'win' ? ['done', 40 + R.pleaFavor.hunt] : ['failed', 40 - R.pleaFail]);
    if (how === 'win') assert.equal(s.realms.middle!.word, 'offer', '충분히 친해지면 동맹을 제안한다');
    valid(s);
    assert(go(s, { type: 'plea', pleaId: 'p1', accept: true }).ok);
    assert.equal(Object.keys(s.pleas).length, 0);
  }
});

test('도움 요청은 그 성을 한 번 이기면 끝난다. 성을 함락해도 마찬가지다', () => {
  for (const lost of [0, 1000]) {
    const s = fresh(), hero = Object.values(s.heroes)[0]!;
    hero.level = 30;
    s.cities.home!.troops = { clubman: 500 };
    if (lost) s.sieges.middle = { lost: 1, at: s.tick, shield: 0 };
    const rules = { ...C, rules: { ...C.rules, wallHit: lost || R.wallHit, captiveChance: 0 } };
    plea(s, { kind: 'avenge', realmId: 'far', targetId: 'middle', take: '' });
    assert(execute(s, rules, 'player', { type: 'plea', pleaId: 'p1', accept: true }).ok);
    assert(execute(s, rules, 'player', { type: 'march', fromCityId: 'home', toId: 'middle', heroId: hero.id, troops: { clubman: 100 } }).ok);
    runClosed(s, rules, 3600);
    assert.equal(s.reports[0]!.won, true);
    assert.deepEqual([s.pleas.p1!.state, favor(s, 'far'), !!s.cities.middle], ['done', R.pleaFavor.avenge, !!lost]);
    valid(s);
  }
});

test('포로를 돌려보내면 크게 친해지고, 처형하면 크게 나빠진다', () => {
  for (const how of ['free', 'keep', 'kill'] as const) {
    const s = fresh(), { ownerId: _o, cityId: _c, ...hero } = Object.values(s.heroes)[0]!;
    s.cities.home!.captives = [{ ...hero, id: 'h99', name: '포로' }];
    s.realms.middle = { name: null, favor: 40, ally: false, word: null, giftAt: 0, hurt: null, vassal: false, why: [] };
    plea(s, { kind: 'ransom', targetId: 'h99', take: '' });
    valid(s);
    assert(go(s, how === 'free' ? { type: 'plea', pleaId: 'p1', accept: true } : { type: 'captive', cityId: 'home', heroId: 'h99', accept: how === 'keep' }).ok);
    assert.deepEqual([favor(s), !!s.heroes.h99, s.cities.home!.captives.length, Object.keys(s.pleas).length], [how === 'free' ? 70 : how === 'keep' ? 35 : 10, how === 'keep', 0, 0]);
    valid(s);
  }
});

test('요청이 가득 차 있으면 포로를 돌려 달라는 요청도 오지 않는다', () => {
  for (const full of [false, true]) {
    const s = fresh(), hero = Object.values(s.heroes)[0]!, rules = { ...C, rules: { ...C.rules, wallHit: 1000, captiveChance: 100 } };
    s.epoch = 3 * 3600;
    hero.level = 30;
    s.cities.home!.troops = { clubman: 500 };
    const others = REAL.scenarios[0]!.realms.filter(r => r.id !== 'middle').slice(-R.pleaMax);
    if (full) others.forEach((r, i) => { s.pleas[`p${i + 1}`] = { id: `p${i + 1}`, kind: 'trade', realmId: r.id, targetId: 'food', take: 'gold', state: 'asked', until: s.tick + 9999 }; });
    assert(execute(s, rules, 'player', { type: 'march', fromCityId: 'home', toId: 'middle', heroId: hero.id, troops: { clubman: 100 } }).ok);
    runClosed(s, rules, 3600);
    assert(s.cities.middle!.captives.length);
    assert.equal(Object.keys(s.pleas).length, full ? R.pleaMax : 1);
    valid(s);
  }
});

test('답하지 않은 요청은 때가 지나면 사라지고, 부탁한 성을 빼앗아도 사라진다. 버전 8 저장도 열린다', () => {
  const s = fresh();
  plea(s, {});
  runClosed(s, C, 1001);
  assert.deepEqual([Object.keys(s.pleas).length, favor(s)], [0, 0]);
  const { pleas, ...old } = structuredClone(s);
  const d = decode(JSON.stringify({ seq: 1, savedAt: 1, state: { ...old, schemaVersion: 8 } }), C);
  assert(d.ok && Object.keys(d.file.state.pleas).length === 0 && pleas);
});
