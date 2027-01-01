import assert from 'node:assert/strict';
import { test } from 'node:test';
import { armyPower, nextRandom } from '../src/core/battle.ts';
import { checkContent, STATS, type Content } from '../src/core/content.ts';
import { gradeOdds, heroPower, heroStats, recruit, startHeroes, type Recruit } from '../src/core/hero.ts';
import { checkState, decode, encode } from '../src/core/save.ts';
import { cityHeroes, cityStats, execute, housed, marchTime, powers, runClosed, tick, winChance, type Command, type GameState } from '../src/core/sim.ts';
import { CONTENT as C, put, newGame } from './help.ts';

const go = (s: GameState, cmd: Command) => execute(s, C, 'player', cmd);
const reload = (s: GameState) => decode(encode({ seq: 1, savedAt: 1, state: s }), C);
/** 선술집이 있고 금이 많은 도시 */
function withTavern(raceId = 'human', level = 1) {
  const s = newGame(C, 'first', 1, raceId), c = s.cities.home!;
  put(C, c, { tavern: level });
  c.resources.gold = 1e6;
  tick(s, C);
  return { s, c };
}
const many = (raceId: string, luck: number, count: number) => {
  let rng = 7;
  return Array.from({ length: count }, (_, i) => { const [h, next] = recruit(C, raceId, luck, `h${i + 1}`, [], rng); rng = next; return h; });
};
const total = (h: Recruit) => STATS.reduce((n, k) => n + heroStats(C, h)[k], 0);

test('선술집을 지으면 그 종족의 영웅이 찾아오고, 때가 되면 바뀐다', () => {
  const s = newGame(C, 'first', 1, 'elf');
  tick(s, C);
  assert.equal(s.cities.home!.tavern, null, '선술집이 없으면 오지 않는다');
  const { s: t, c } = withTavern('elf'), first = c.tavern!;
  assert.equal(first.offers.length, C.rules.tavernOffers);
  assert(first.offers.every(h => h.raceId === 'elf' && C.races.find(r => r.id === 'elf')!.classes.includes(h.classId)));
  assert.equal(new Set(first.offers.map(h => h.name)).size, first.offers.length, '이름이 겹치지 않는다');
  runClosed(t, C, C.rules.tavernSeconds - 1);
  assert.equal(c.tavern, first);
  runClosed(t, C, 1);
  assert(c.tavern !== first && c.tavern!.offers.every(h => !first.offers.some(x => x.id === h.id)), '꺼 둔 동안에도 바뀐다');
  runClosed(t, C, 30 * 86400);
  assert(c.tavern!.until > t.tick);
  assert.equal((c.tavern!.until - first.until) % C.rules.tavernSeconds, 0, '오래 꺼 두어도 간격이 밀리지 않는다');
  assert.deepEqual(checkState(t, C), []);
  assert.deepEqual(withTavern('elf').c.tavern, withTavern('elf').c.tavern, '같은 난수면 같은 영웅');
});

test('고용은 값을 한 번 내고, 저장해도 그대로다. 없는 영웅은 고용할 수 없다', () => {
  const { s, c } = withTavern(), h = c.tavern!.offers[0]!, gold = c.resources.gold!, before = structuredClone(s);
  for (const heroId of ['x', '__proto__', 'human-attack']) assert(!go(s, { type: 'hire', cityId: 'home', heroId }).ok);
  c.resources.gold = 0;
  assert(!go(s, { type: 'hire', cityId: 'home', heroId: h.id }).ok, '금 부족');
  c.resources.gold = gold;
  assert.deepEqual(s, before);
  assert(go(s, { type: 'hire', cityId: 'home', heroId: h.id }).ok);
  assert.equal(c.resources.gold, gold - C.grades[h.grade - 1]!.cost.gold!);
  assert.deepEqual(s.heroes[h.id], { ...h, ownerId: 'player', cityId: 'home' });
  assert(!go(s, { type: 'hire', cityId: 'home', heroId: h.id }).ok, '두 번 고용할 수 없다');
  const r = reload(s);
  assert(r.ok);
  assert.deepEqual(r.file.state, s);
});

test('한 성의 영웅은 5명까지이고, 나가 있는 영웅의 자리도 남겨 둔다', () => {
  const { s, c } = withTavern();
  while (housed(s, 'home') < 5) {
    if (!c.tavern!.offers.length) runClosed(s, C, C.rules.tavernSeconds);
    assert(go(s, { type: 'hire', cityId: 'home', heroId: c.tavern!.offers[0]!.id }).ok);
  }
  runClosed(s, C, C.rules.tavernSeconds);
  const next = () => go(s, { type: 'hire', cityId: 'home', heroId: c.tavern!.offers[0]!.id });
  assert(!next().ok);
  c.troops = { clubman: 20 };
  assert(go(s, { type: 'march', heroId: 'human-attack', fromCityId: 'home', toId: 'middle', troops: { clubman: 5 } }).ok);
  assert(!next().ok, '행군 중인 영웅의 자리');
  assert(go(s, { type: 'dismiss', cityId: 'home', heroId: cityHeroes(s, 'home')[0]!.id }).ok);
  assert(next().ok);
  const broken: any = structuredClone(s);
  for (let i = 90; i < 95; i++) broken.heroes[`h${i}`] = { ...cityHeroes(s, 'home')[0], id: `h${i}` };
  broken.nextId = 100;
  assert(!reload(broken).ok);
});

test('마지막 영웅은 내보낼 수 없다', () => {
  const s = newGame(C, 'first', 1);
  assert(go(s, { type: 'dismiss', cityId: 'home', heroId: 'human-finance' }).ok);
  assert(!go(s, { type: 'dismiss', cityId: 'home', heroId: 'human-attack' }).ok);
  assert(!go(s, { type: 'dismiss', cityId: 'home', heroId: 'x' }).ok);
});

test('등급이 높을수록 처음 능력치와 레벨마다 오르는 양이 크고, 같은 유형도 능력치가 다르다', () => {
  const list = C.races.flatMap(r => many(r.id, 10, 400));
  assert.deepEqual([...new Set(list.map(h => h.grade))].sort(), [1, 2, 3, 4, 5]);
  let start = 0, grown = 0;
  for (const g of [1, 2, 3, 4, 5]) {
    const group = list.filter(h => h.grade === g), mean = (f: (h: Recruit) => number) => group.reduce((n, h) => n + f(h), 0) / group.length;
    const a = mean(total), b = mean(h => total({ ...h, level: 11 }) - total(h));
    assert(a > start && b > grown, `등급 ${g}`);
    [start, grown] = [a, b];
  }
  const same = list.filter(h => h.raceId === 'human' && h.roleId === 'attack' && h.grade === 1);
  assert(new Set(same.map(h => JSON.stringify(h.base))).size > 5);
  for (const c of C.classes) {
    const h = list.find(h => h.classId === c.id)!, up = { ...h, level: 20 }, best = STATS.toSorted((a, b) => c.stats[b] - c.stats[a])[0]!;
    assert(STATS.every(k => heroStats(C, up)[k] - h.base[k] <= heroStats(C, up)[best] - h.base[best]), `${c.name}은 주 능력치가 가장 많이 오른다`);
    assert(heroPower(C, up).attack > heroPower(C, h).attack && heroPower(C, up).defense > heroPower(C, h).defense);
  }
});

test('레벨이 오르면 등급에 적힌 만큼 정확히 오르고, 줄어드는 능력치가 없다', () => {
  for (const h of C.races.flatMap(r => many(r.id, 10, 30))) for (let level = 2; level <= C.rules.heroMaxLevel; level++) {
    const a = heroStats(C, { ...h, level: level - 1 }), b = heroStats(C, { ...h, level });
    assert(STATS.every(k => b[k] >= a[k]));
    assert.equal(STATS.reduce((n, k) => n + b[k] - a[k], 0), C.grades[h.grade - 1]!.perLevel);
  }
});

test('선술집의 레벨이 오르면 높은 등급이 더 자주 온다', () => {
  let last = -1;
  for (let luck = 0; luck <= 10; luck++) {
    const odds = gradeOdds(C, luck), high = odds[3]! + odds[4]!;
    assert(Math.abs(odds.reduce((a, b) => a + b, 0) - 100) < 1e-9 && odds.every(o => o >= 0) && high > last);
    last = high;
  }
  assert(cityStats(withTavern('human', 5).s, C, withTavern('human', 5).c).heroLuck === 5);
});

test('전투력은 영웅의 전투력에, 병력의 전투력 x (1 + 영웅의 전투력 비율)을 더한 값이다', () => {
  const troops = { clubman: 30, slinger: 10 }, side = { troops, attack: 20, defense: 10 };
  const alone = armyPower(C.units, side), hero = { attack: 40, defense: 30, ratio: 0.5 }, led = armyPower(C.units, { ...side, hero });
  assert.deepEqual(alone.hero, { attack: 0, defense: 0 });
  assert(Math.abs(led.attack - (40 + alone.attack * 1.2)) <= 1);
  assert(Math.abs(led.defense - led.hero.defense - alone.defense * 1.15) <= 1);
  const s = newGame(C, 'first', 1), m = { type: 'march', heroId: 'human-attack', fromCityId: 'home', toId: 'far', troops: { clubman: 20 } } as const;
  const weak = powers(s, C, m)[0], chance = winChance(s, C, m);
  s.heroes['human-attack']!.level = 25;
  assert(powers(s, C, m)[0].attack > weak.attack && winChance(s, C, m) >= chance);
});

test('방어형은 성을 지키고, 기동형은 빠르고, 연구형은 머무는 성의 연구를 돕는다', () => {
  const s = newGame(C, 'first', 1), h = s.heroes['human-finance']!;
  const m = { type: 'march', heroId: 'human-attack', fromCityId: 'home', toId: 'far', troops: { clubman: 20 } } as const;
  const time = marchTime(s, C, m), bare = powers(s, C, m)[1].defense, speed = cityStats(s, C, s.cities.home!).researchSpeed ?? 0;
  s.heroes['human-attack']!.roleId = 'mobility';
  assert(marchTime(s, C, m) < time);
  h.roleId = 'research';
  assert((cityStats(s, C, s.cities.home!).researchSpeed ?? 0) > speed);
  s.heroes.h1 = { ...h, id: 'h1', ownerId: 'rival', roleId: 'defense', cityId: 'far' };
  assert(powers(s, C, m)[1].defense > bare);
});

test('4번 저장의 영웅은 레벨과 경험치를 지키며 새 모양이 된다', () => {
  const s = newGame(C, 'first', 1, 'orc'), h = s.heroes['orc-attack']!;
  Object.assign(h, { level: 7, xp: 12 });
  const old: any = structuredClone(s);
  old.schemaVersion = 4;
  old.contentVersion = '4';
  for (const [id, x] of Object.entries<any>(old.heroes)) old.heroes[id] = { id, ownerId: x.ownerId, level: x.level, xp: x.xp, cityId: x.cityId };
  for (const c of Object.values<any>(old.cities)) delete c.tavern;
  const r = decode(JSON.stringify({ seq: 1, savedAt: 1, state: old }), C);
  assert(r.ok, JSON.stringify(r));
  assert.deepEqual(r.file.state, s);
});

test('잘못된 영웅과 선술집이 있는 저장을 거절한다', () => {
  for (const breakIt of [
    (s: any) => { s.cities.home.tavern = {}; }, (s: any) => { s.cities.home.tavern.offers[0].grade = 6; }, (s: any) => { s.cities.home.tavern.offers[0].id = 'human-attack'; }, (s: any) => { delete s.cities.home.tavern; },
    (s: any) => { s.cities.home.tavern.offers[1].id = s.cities.home.tavern.offers[0].id; }, (s: any) => { s.cities.home.tavern.offers[0].ownerId = 'missing'; },
    (s: any) => { s.heroes['human-attack'].classId = 'x'; }, (s: any) => { s.heroes['human-attack'].base.str = -1; }, (s: any) => { delete s.heroes['human-attack'].base.ene; }, (s: any) => { s.heroes['human-attack'].raceId = 'x'; }, (s: any) => { s.heroes['human-attack'].sex = 'x'; }, (s: any) => { s.heroes['human-attack'].name = ''; },
  ]) {
    const { s } = withTavern();
    assert(reload(s).ok);
    breakIt(s);
    assert(!reload(s).ok, breakIt.toString());
  }
});

test('검사기가 잘못된 직업, 등급, 유형을 잡는다', () => {
  for (const breakIt of [
    (c: Content) => { c.classes[0]!.stats.str++; }, (c: Content) => { c.classes[0]!.effects = [{ stat: 'luck', value: 1 }]; }, (c: Content) => { c.grades[2]!.points = 1; }, (c: Content) => { c.grades[0]!.cost = { gem: 1 }; },
    (c: Content) => { c.roles = c.roles.filter(r => r.id !== 'finance'); }, (c: Content) => { c.races[0]!.classes = ['cook']; }, (c: Content) => { c.races[0]!.names.f = []; }, (c: Content) => { c.rules.heroesPerCity = 0; },
  ]) {
    const c = structuredClone(C);
    breakIt(c);
    assert(checkContent(c).length, breakIt.toString());
  }
});

test('종족마다 시작 영웅의 그림과 직업이 있다', () => {
  for (const r of C.races) assert.deepEqual(startHeroes(C, r.id).map(h => [h.id, h.sex]), [[`${r.id}-attack`, 'm'], [`${r.id}-finance`, 'f']]);
});

test('무작위로 고용하고 내보내고 싸워도 저장이 늘 정상이다', () => {
  let seed = 11;
  const random = (n: number) => { const [v, next] = nextRandom(seed); seed = next; return Math.floor(v * n); };
  const pick = <T>(list: T[]) => list[random(list.length)]!;
  for (let game = 0; game < 15; game++) {
    let { s } = withTavern(pick(C.races).id, 1 + random(5));
    for (const x of Object.values(s.cities)) x.troops = { clubman: 1 + random(8) };
    s.cities.home!.troops = { clubman: 300, slinger: 200 };
    for (let i = 0; i < 150; i++) {
      const cities = Object.values(s.cities).filter(c => c.ownerId === 'player'), c = pick(cities), heroes = Object.values(s.heroes), was = structuredClone(s);
      for (const x of cities) if (!Object.values(x.buildings).some(b => b.defId === 'tavern')) put(C, x, { tavern: 1 });
      const before = structuredClone(s);
      const r = go(s, pick<Command>([
        { type: 'hire', cityId: c.id, heroId: c.tavern?.offers[0]?.id ?? 'x' }, { type: 'hire', cityId: c.id, heroId: c.tavern?.offers[0]?.id ?? 'x' }, { type: 'dismiss', cityId: c.id, heroId: pick(heroes).id },
        { type: 'march', fromCityId: c.id, toId: pick([...Object.keys(s.sites), ...Object.keys(s.cities)]), heroId: pick(heroes).id, troops: { clubman: random(20), slinger: random(10) } },
        { type: 'march', fromCityId: c.id, toId: pick(Object.keys(s.cities)), heroId: pick(heroes).id, troops: { clubman: 1 } },
      ]));
      if (!r.ok) assert.deepEqual(s, before);
      if (random(4)) for (let n = random(200); n > 0; n--) tick(s, C); else runClosed(s, C, random(20000));
      assert.deepEqual(checkState(s, C), [], JSON.stringify(was.armies));
      const d = reload(s);
      assert(d.ok);
      assert.deepEqual(d.file.state, s);
      s = d.file.state;
    }
  }
});

test('영웅의 이름과 얼굴은 따로 뽑는다. 같은 이름도 얼굴이 다르고, 함께 있는 영웅끼리는 되도록 겹치지 않는다', () => {
  let rng = 5;
  const mixes = new Set<string>(), list: Recruit[] = [];
  for (let i = 0; i < 3000; i++) { const [h, next] = recruit(C, 'elf', 0, `h${i + 1}`, [], rng, { sex: 'f' }); rng = next; mixes.add(`${h.name} ${h.face}`); }
  assert.equal(mixes.size, C.races.find(r => r.id === 'elf')!.names.f.length * C.rules.faces);
  for (let i = 0; i < 6; i++) { const [h, next] = recruit(C, 'elf', 0, `h${i + 1}`, list, rng, { sex: 'f' }); rng = next; list.push(h); }
  assert.deepEqual([new Set(list.map(h => h.name)).size, new Set(list.map(h => h.face)).size], [6, 6]);
});

test('영웅의 이름은 모든 종족을 통틀어 겹치지 않는다', () => {
  const names = C.races.flatMap(r => [...r.names.m, ...r.names.f]);
  assert.deepEqual(names.filter((n, i) => !n || names.indexOf(n) !== i), []);
});
