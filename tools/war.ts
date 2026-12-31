/* 전투 균형 측정: node tools/war.ts. 다른 세력의 도시가 있던 작은 월드맵으로 잰다
   1) 승률 80%에 필요한 병력(구성마다)  2) 이길 만하면(승률 80%) 치고, 아니면 훈련하는 플레이어가 성을 모두 차지하기까지의 시간 */
import { CONTENT } from '../tests/help.ts';
import { cityStats, execute, headcount, marchTime, newGame, tick, trainBlock, troopCap, winChance, type GameState, type March } from '../src/core/sim.ts';

const units = CONTENT.units.map(u => u.id) as [string, string];
const mix = (total: number, front: number) => { const n = Math.round(total * front); return { [units[0]]: n, [units[1]]: total - n }; };
const start = newGame(CONTENT, CONTENT.scenarios[0]!.id, 1);
const targets = Object.values(start.cities).filter(c => c.ownerId !== 'player');

for (const t of targets) {
  console.log(`${t.name} (수비 ${headcount(t.troops)}명)  이기는 데 필요한 병력, 앞줄 비율:   0%  25%  50%  75% 100%`);
  for (const level of [1, 5, 10]) {
    const s = structuredClone(start), hero = Object.values(s.heroes)[0]!;
    hero.level = level;
    const cap = troopCap(s, CONTENT, hero);
    console.log(`  영웅 Lv.${level}, 한도 ${cap}명`.padEnd(24), [0, 0.25, 0.5, 0.75, 1].map(f =>
      String(Array.from({ length: 400 }, (_, i) => i + 1).find(n => winChance(s, CONTENT, { type: 'march', heroId: hero.id, fromCityId: 'home', toId: t.id, troops: mix(n, f) }) >= 0.8) ?? '-').padStart(5)).join(''));
  }
}

console.log('종족(공격형 영웅 Lv.5, 반반 구성)      건너편 성 공격에 필요한 병력 / 지키는 쪽일 때 상대에게 필요한 병력 / 이겼을 때 남는 병력(병력 80명) / 행군(초)');
for (const r of CONTENT.races) {
  const s = newGame(CONTENT, CONTENT.scenarios[0]!.id, 1, r.id), foe = newGame(CONTENT, CONTENT.scenarios[0]!.id, 1), id = `${r.id}-attack`;
  s.factions.rival!.raceId = 'human';
  foe.factions.rival!.raceId = r.id;
  s.heroes[id]!.level = foe.heroes['human-attack']!.level = 5;
  const march = (heroId: string, n: number): March => ({ type: 'march', heroId, fromCityId: 'home', toId: 'far', troops: mix(n, 0.5) });
  const least = (state: GameState, heroId: string) => Array.from({ length: 200 }, (_, i) => i + 1).find(n => winChance(state, CONTENT, march(heroId, n)) >= 0.8);
  s.cities.home!.troops = mix(80, 0.5);
  const time = marchTime(s, CONTENT, march(id, 80)), needed = [least(s, id), least(foe, 'human-attack')];
  execute(s, CONTENT, 'player', march(id, 80));
  for (let i = 0; i < time; i++) tick(s, CONTENT);
  console.log(`  ${r.name.padEnd(6)}`, [...needed, s.reports[0] ? headcount(s.reports[0].left) : '-', time].map(x => String(x).padStart(6)).join(''));
}

function play(seed: number): string {
  const s: GameState = newGame(CONTENT, CONTENT.scenarios[0]!.id, seed);
  const log: string[] = [];
  for (; s.tick < 86400; tick(s, CONTENT)) {
    if (s.tick % 5) continue;
    const goal = targets.map(t => s.cities[t.id]!).find(c => c.ownerId !== 'player');
    if (!goal) return `${log.join(', ')} → ${(s.tick / 60).toFixed(0)}분에 모두 차지`;
    for (const city of Object.values(s.cities).filter(c => c.ownerId === 'player'))
      for (const id of units) for (const n of [20, 5]) if (!trainBlock(s, CONTENT, city, id, n)) { execute(s, CONTENT, 'player', { type: 'train', cityId: city.id, unitId: id, count: n }); break; }
    const hero = Object.values(s.heroes)[0]!, city = hero.cityId ? s.cities[hero.cityId]! : null;
    if (!city) continue;
    const cap = troopCap(s, CONTENT, hero), front = Math.min(city.troops[units[0]] ?? 0, Math.round(cap * 0.5));
    const m: March = { type: 'march', heroId: hero.id, fromCityId: city.id, toId: goal.id, troops: { [units[0]]: front, [units[1]]: Math.min(city.troops[units[1]] ?? 0, cap - front) } };
    if (winChance(s, CONTENT, m) < 0.8 && !(headcount(m.troops) >= cap)) continue;
    if (execute(s, CONTENT, 'player', m).ok) log.push(`${(s.tick / 60).toFixed(0)}분 ${goal.name}(${headcount(m.troops)}명, 영웅 Lv.${hero.level}, 행군 ${marchTime(s, CONTENT, m)}초)`);
  }
  return `${log.join(', ')} → 하루 안에 차지하지 못함`;
}
for (const seed of [1, 2, 3]) console.log(`플레이 ${seed}: ${play(seed)}`);
console.log(`시작 도시 식량 생산 ${cityStats(start, CONTENT, start.cities.home!)['produce:food']}/시간`);
