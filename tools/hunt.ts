/* 사냥 균형 측정: node tools/hunt.ts
   1) 레벨이 같은 영웅이 한도까지 이끌고 일반 몬스터를 칠 때의 승률과 손실  2) 보스마다 이기는 데 필요한 영웅의 수  3) 최종 보스의 조건 */
import { CONTENT } from '../src/content/index.ts';
import { headcount, newGame, powers, tick, troopCap, winChance, type GameState, type March } from '../src/core/sim.ts';
import type { HeroState } from '../src/core/hero.ts';
import { STATS } from '../src/core/content.ts';

const scenario = CONTENT.scenarios[0]!, classes = CONTENT.classes;
/** 영웅 n명이 저마다 한도까지 병력을 채운 상태. studied: 병종 연구를 모두 배웠는지. gear: [장비 등급, 강화]. mix: 앞줄과 뒷줄의 병종. 없으면 그 시대의 보병과 궁병. 옵션은 없는 것으로 본다 */
export function party(n: number, level: number, grade: number, toId: string, { studied = false, gear, share = 1, mix }: { studied?: boolean; gear?: [number, number]; share?: number; mix?: [string, string] } = {}): [GameState, March[]] {
  const s = newGame(CONTENT, scenario.id, 1), home = s.cities.home!, units = CONTENT.units.filter(u => u.ageId === CONTENT.ages[Math.min(2, Math.floor((level - 1) / 10))]!.id);
  const [front, back] = mix ?? [units[0]!.id, units[1]!.id];
  s.heroes = {};
  home.troops = Object.fromEntries(units.map(u => [u.id, 1e6]));
  if (studied) s.factions.player!.techs = CONTENT.techs.filter(x => x.series).map(x => x.id);
  return [s, Array.from({ length: n }, (_, i): March => {
    const c = classes[i % classes.length]!, id = `h${i + 1}`;
    s.heroes[id] = { id, raceId: 'human', sex: 'm', name: id, face: 0, roleId: 'attack', classId: c.id, grade, level, xp: 0, ownerId: 'player', cityId: 'home', base: Object.fromEntries(STATS.map(k => [k, Math.round(CONTENT.grades[grade - 1]!.points * c.stats[k] / 100)])) as HeroState['base'] };
    if (gear) for (const kindId of [c.id, 'helm', 'armor', 'boots', 'ring', 'amulet']) { const x = `i${s.nextId++}`; s.items[x] = { id: x, kindId, grade: gear[0], plus: gear[1], options: {}, heroId: id }; }
    const cap = Math.floor(troopCap(s, CONTENT, s.heroes[id]!) * share);
    return { type: 'march', heroId: id, fromCityId: 'home', toId, troops: { [front]: Math.round(cap / 2), [back]: cap - Math.round(cap / 2) } };
  })];
}
/** 한 번 싸운 뒤 남은 병력의 비율 */
function left(s: GameState, m: March): number {
  s.armies = { a1: { id: 'a1', ownerId: 'player', heroId: m.heroId, homeId: 'home', from: { x: 0, y: 0 }, camped: false, toId: m.toId, troops: m.troops, departAt: 0, arriveAt: 1, fightAt: 1, loot: {}, rallyId: null } };
  tick(s, CONTENT);
  return headcount(s.reports[0]!.left) / headcount(m.troops);
}

if (process.argv[2] === 'fit') {
  // 보스의 세기를 정할 때 쓴다: 목표로 하는 연합이 아슬아슬하게 이기는 [공격, 체력]
  const goals = [[1, 8, 2], [2, 10, 3], [3, 12, 3], [4, 15, 3], [5, 18, 3], [6, 20, 4], [7, 23, 4], [8, 26, 4], [9, 29, 4], [10, 30, 5]] as const;
  for (const [i, [n, level, grade]] of goals.entries()) {
    const m = scenario.monsters.find(m => m.boss === i + 1)!, [s, ms] = party(n, level, grade, m.id, { studied: i > 7, mix: i > 7 ? ['light-cavalry', 'catapult'] : undefined }), [a] = powers(s, CONTENT, ms);
    m.attack = Number((a.defense * 0.7 / 12).toPrecision(2));
    let low = 1, high = a.attack * 40;
    while (high - low > low * 0.01) { m.hp = Math.round((low + high) / 2); if (winChance(s, CONTENT, ms) >= 0.8) low = m.hp; else high = m.hp; }
    console.log(`[${m.attack}, ${Number(low.toPrecision(2))}],`);
  }
  process.exit();
}
console.log('일반 몬스터: 레벨이 같은 고급 영웅 혼자. 우리 공격/방어, 몬스터 공격/체력, 승률, 남는 병력');
for (const level of [1, 3, 5, 8, 10, 11, 15, 20, 21, 25, 30]) {
  const m = scenario.monsters.find(m => !m.boss && m.level === level)!, [s, [march]] = party(1, level, 2, m.id), [a, d] = powers(s, CONTENT, march!);
  console.log(`  Lv.${String(level).padEnd(3)} ${a.attack}/${a.defense}  ${d.attack}/${d.defense}  ${winChance(s, CONTENT, march!)}  ${(left(s, march!) * 100).toFixed(0)}%`);
}
console.log('보스: 이기는 데(80%) 필요한 영웅의 수. 희귀 Lv.10 / 희귀 Lv.20 / 영웅 Lv.25 / 전설 Lv.30(연구 완료)');
for (let tier = 1; tier <= 10; tier++) {
  const m = scenario.monsters.find(m => m.boss === tier)!;
  const need = ([[10, 3, false], [20, 3, false], [25, 4, false], [30, 5, true]] as const).map(([level, grade, studied]) => Array.from({ length: 10 }, (_, i) => i + 1).find(n => winChance(...((p) => [p[0], CONTENT, p[1]] as const)(party(n, level, grade, m.id, { studied }))) >= 0.8) ?? '-');
  console.log(`  ${tier} ${CONTENT.bossTitles[tier - 1]} ${m.name}: ${need.join(' / ')}`);
}
const last = scenario.monsters.find(m => m.boss === 10)!.id, chance = (...p: Parameters<typeof party>) => { const [s, m] = party(...p); return winChance(s, CONTENT, m); };
console.log('최종 보스, 영웅 10명의 승률');
for (const [name, level, grade, more] of [['전설 Lv.30, 연구 완료, 장비 없음', 30, 5, { studied: true }], ['  병력 80%', 30, 5, { studied: true, share: 0.8 }], ['  전설 Lv.25', 25, 5, { studied: true }], ['  영웅 등급 Lv.30', 30, 4, { studied: true }], ['전설 Lv.30, 연구 없음', 30, 5, {}],
  ['전설 Lv.30, 연구 완료, 전설 장비 +10', 30, 5, { studied: true, gear: [5, 10] }], ['  영웅 등급 Lv.30, 유물 장비 +20', 30, 4, { studied: true, gear: [6, 20] }], ['  전설 Lv.25, 유물 장비 +20', 25, 5, { studied: true, gear: [6, 20] }]] as const) console.log(`  ${name}: ${chance(10, level, grade, last, more as {})}`);
console.log('병종 조합마다: 전설 Lv.30 10명 풀 병력 / 병력 80% / 전설 Lv.25 / 영웅 등급');
for (const front of ['iron-swordsman', 'light-cavalry']) for (const back of ['longbowman', 'catapult']) { const mix: [string, string] = [front, back]; console.log(`  ${front} + ${back}:`, chance(10, 30, 5, last, { studied: true, mix }), chance(10, 30, 5, last, { studied: true, share: 0.8, mix }), chance(10, 25, 5, last, { studied: true, mix }), chance(10, 30, 4, last, { studied: true, mix })); }
const [s, m] = party(10, 30, 5, last, { studied: true });
console.log('  전투력(우리, 보스)', JSON.stringify(powers(s, CONTENT, m)));
