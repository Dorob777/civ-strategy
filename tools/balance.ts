/* 종족 균형 측정: node tools/balance.ts. 같은 등급과 레벨의 영웅이 자기 종족의 병력을 한도까지 이끌 때의 전투력을 열 종족의 평균(100)에 견준다.
   전투력은 (공격 x 방어)의 제곱근이다. 시대, 영웅의 레벨, 그 종족이 쓰는 직업마다 재어 평균한다. 낮밤의 힘은 똑같이 돌아오므로 뺀다 */
import { CONTENT } from '../tests/help.ts';
import type { Amounts, Content } from '../src/core/content.ts';
import { defence, newGame, powers, troopCap, winChance, type GameState } from '../src/core/sim.ts';

export interface Force { race: string; classId: string; age: string; level: number; attack: number; castle: number }
const LEVELS = [5, 15, 25], GRADE = 3;
const flat = (c: Content): Content => ({ ...c, rules: { ...c.rules, sunBonus: 0 } });

/** 앞줄과 뒷줄이 반반이고, 줄마다 그 시대의 병종이 고르게 있는 부대 */
export function army(c: Content, age: string, count: number): Amounts {
  const troops: Amounts = {};
  for (const row of ['front', 'back']) { const list = c.units.filter(u => u.ageId === age && u.row === row); for (const u of list) troops[u.id] = Math.floor(count / 2 / list.length); }
  return troops;
}
/** 이 종족의 공격형 영웅이 부대를 이끌고 성에 있는 상태 */
export function field(c: Content, race: string, classId: string, age: string, level: number): { s: GameState; heroId: string; troops: Amounts } {
  const s = newGame(c, c.scenarios[0]!.id, 1, race), hero = s.heroes[`${race}-attack`]!, { stats } = c.classes.find(x => x.id === classId)!;
  for (const id of Object.keys(s.heroes)) if (id !== hero.id) delete s.heroes[id];
  Object.assign(hero, { classId, grade: GRADE, level, base: Object.fromEntries(Object.entries(stats).map(([k, n]) => [k, Math.round(c.grades[GRADE - 1]!.points * n / 100)])) });
  const troops = army(c, age, troopCap(s, c, hero));
  s.cities.home!.troops = { ...troops };
  return { s, heroId: hero.id, troops };
}
export function measure(content: Content): Force[] {
  const c = flat(content), size = (p: { attack: number; defense: number }) => Math.sqrt(p.attack * p.defense);
  return c.races.flatMap(r => r.classes.flatMap(classId => c.ages.flatMap(a => LEVELS.map(level => {
    const { s, heroId, troops } = field(c, r.id, classId, a.id, level);
    return { race: r.id, classId, age: a.id, level, attack: size(powers(s, c, { type: 'march', heroId, fromCityId: 'home', toId: 'far', troops })[0]), castle: size(defence(s, c, 'home')) };
  }))));
}
/** 시대와 레벨이 같은 것끼리 열 종족의 평균을 100으로 놓은 값 */
export function relative(list: Force[]): Force[] {
  return list.map(f => { const same = list.filter(x => x.age === f.age && x.level === f.level), mean = (k: 'attack' | 'castle') => same.reduce((n, x) => n + x[k], 0) / same.length; return { ...f, attack: f.attack / mean('attack') * 100, castle: f.castle / mean('castle') * 100 }; });
}
export const average = (list: Force[], k: 'attack' | 'castle') => list.reduce((n, x) => n + x[k], 0) / list.length;

if (process.argv[1]?.endsWith('balance.ts')) {
  const all = relative(measure(CONTENT)), show = (n: number) => n.toFixed(1).padStart(7);
  console.log('종족        공격   수성 | 공격: 원시 청동기 철기 | 공격: 직업마다');
  for (const r of CONTENT.races) {
    const mine = all.filter(f => f.race === r.id);
    console.log(r.id.padEnd(9), show(average(mine, 'attack')), show(average(mine, 'castle')), '|', CONTENT.ages.map(a => show(average(mine.filter(f => f.age === a.id), 'attack'))).join(''), '|', r.classes.map(id => `${id}${show(average(mine.filter(f => f.classId === id), 'attack'))}`).join('  '));
  }
  // 실제로 붙여 본 승률. 성의 이점을 없애고 두 종족이 번갈아 공격한다. 직업은 서로 다른 것끼리도 붙인다
  const c = flat(CONTENT); Object.assign(c.rules, { castleLevel: 0, castleAge: 0 });
  c.races = c.races.map(r => ({ ...r, effects: r.effects.filter(e => e.stat !== 'cityDefense') }));
  const won: Record<string, number> = {}, played: Record<string, number> = {}, worst: Record<string, number> = {};
  for (const a of c.races) for (const b of c.races) if (a !== b) {
    let sum = 0, n = 0;
    for (const age of c.ages) for (const [i, x] of a.classes.entries()) for (const [j, y] of b.classes.entries()) {
      if ((i + j) % 2) continue;
      const { s, heroId, troops } = field(c, a.id, x, age.id, 15), other = field(c, b.id, y, age.id, 15), foe = other.s.heroes[other.heroId]!;
      s.factions.rival!.raceId = b.id;
      s.heroes.foe = { ...foe, id: 'foe', ownerId: 'rival', cityId: 'far' };
      s.cities.far!.troops = other.troops;
      const p = winChance(s, c, { type: 'march', heroId, fromCityId: 'home', toId: 'far', troops });
      sum += p; n++;
    }
    for (const [id, p] of [[a.id, sum], [b.id, n - sum]] as const) { won[id] = (won[id] ?? 0) + p; played[id] = (played[id] ?? 0) + n; }
    worst[a.id] = Math.min(worst[a.id] ?? 1, sum / n);
  }
  console.log('같은 등급과 레벨로 다른 아홉 종족과 붙인 승률(%)');
  for (const r of c.races) console.log(r.id.padEnd(9), (won[r.id]! / played[r.id]! * 100).toFixed(1).padStart(6), ' 공격할 때 가장 어려운 상대에게', (worst[r.id]! * 100).toFixed(0));
}
