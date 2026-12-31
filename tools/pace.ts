/* 성장 속도 측정: node tools/pace.ts [종족 ID]
   첫 접속 15분, 그 뒤 하루 5번 10분씩 접속하는 플레이어를 흉내 낸다. 시대 발전이 되면 먼저 하고,
   지을 수 있는 것 중 가장 낮은 레벨부터(같으면 중앙성 먼저), 연구는 다음 시대를 여는 것부터 순서대로 한다.
   들판 채석장은 이길 만하면 바로 차지하고, 땅이 차면 넓혀서 민가와 농장을 세 채까지 짓는다 */
import { CONTENT } from '../src/content/index.ts';
import { checkContent } from '../src/core/content.ts';
import { advanceBlock, buildBlock, cityTasks, execute, fits, levelOf, newGame, nextAge, onSite, researchBlock, runClosed, tick, upgradeBlock, winChance, workers, type Command, type March } from '../src/core/sim.ts';

const problems = checkContent(CONTENT);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }

const s = newGame(CONTENT, CONTENT.scenarios[0]!.id, 1, process.argv[2]);
const city = Object.values(s.cities).find(c => c.ownerId === s.playerFactionId)!, me = s.factions[s.playerFactionId]!;
const time = (t: number) => t < 3600 ? `${(t / 60).toFixed(1)}분` : t < 86400 ? `${(t / 3600).toFixed(1)}시간` : `${(t / 86400).toFixed(1)}일`;
const seen = new Map<string, string[]>(), learned: string[] = [], aged: string[] = [], events: string[] = [];
let idle = 0, labIdle = 0, played = 0, wasAge = '';
const go = (cmd: Command) => execute(s, CONTENT, me.id, cmd).ok;

function act() {
  for (const kind of ['nation', 'age'] as const) if (!advanceBlock(s, CONTENT, city, kind)) go({ type: 'advance', cityId: city.id, kind });
  const quarry = s.sites['home-quarry']!, hero = Object.values(s.heroes).find(h => h.cityId === city.id);
  if (quarry.cityId !== city.id && hero && !Object.keys(s.armies).length) {
    const m: March = { type: 'march', fromCityId: city.id, toId: quarry.id, heroId: hero.id, troops: { ...city.troops } };
    if (winChance(s, CONTENT, m) >= 0.8 && go(m)) events.push(`채석장 출정 ${time(s.tick)}`);
  } else if (quarry.cityId === city.id) {
    // 주민의 1/4까지 인부로 보낸다. 인구 조건으로 막힌 중앙성을 올릴 때는 저절로 다시 찬다
    const want = Math.min(50, Math.floor((city.population + workers(s, city.id)) / 4));
    if (want > quarry.workers) go({ type: 'workers', cityId: city.id, siteId: quarry.id, count: want });
  }
  // 다음 시대의 조건(나라, 없으면 도시)을 모두 채웠으면 비용이 모일 때까지 쓰지 않는다
  const next = nextAge(CONTENT, me.ageId), saving = next && !cityTasks(s, city.id, 'nation').length && advanceBlock(s, CONTENT, city, 'nation')?.startsWith('자원') && me.ageId === city.ageId;
  if (saving) return;
  const spot = Array.from({ length: city.land ** 2 }, (_, i) => ({ x: i % city.land, y: Math.floor(i / city.land) })).find(p => fits(CONTENT, city, 1, p.x, p.y));
  if (!spot && city.resources.gold! > 2 * (CONTENT.rules.landPrices[city.land - CONTENT.rules.land]?.gold ?? Infinity) && go({ type: 'expand', cityId: city.id })) events.push(`영지 ${city.land}x${city.land} ${time(s.tick)}`);
  const open: { level: number; town: boolean; cmd: Command }[] = [
    ...[...Object.entries(city.buildings).map(([id, b]) => ({ id, level: b.level, defId: b.defId })), { id: 'home-forest', level: s.sites['home-forest']!.level, defId: 'lumber' }]
      .filter(b => !upgradeBlock(s, CONTENT, city, b.id)).map(b => ({ level: b.level * (CONTENT.buildings.find(d => d.id === b.defId)!.many ? 0.6 : 1), town: b.defId === 'town', cmd: { type: 'upgrade' as const, cityId: city.id, at: b.id } })),
    ...(spot ? CONTENT.buildings.filter(d => !onSite(CONTENT, d.id) && !buildBlock(s, CONTENT, city, d.id) && Object.values(city.buildings).filter(b => b.defId === d.id).length < 3)
      .map(d => ({ level: 0, town: false, cmd: { type: 'build' as const, cityId: city.id, buildingId: d.id, ...spot } })) : []),
  ];
  open.sort((a, b) => a.level - b.level || Number(b.town) - Number(a.town));
  if (open[0]) go(open[0].cmd);
  const gate = (id: string) => Number(CONTENT.ages.some(a => a.nation?.requires.some(r => r.type === 'tech' && r.id === id)));
  const tech = CONTENT.techs.filter(x => !researchBlock(s, CONTENT, city, x.id)).sort((a, b) => gate(b.id) - gate(a.id))[0];
  if (tech) go({ type: 'research', cityId: city.id, techId: tech.id });
}
function session(seconds: number) {
  for (let i = 0; i < seconds; i++) {
    if (i % 5 === 0) act();
    if (!cityTasks(s, city.id, 'build').length) idle++;
    if (levelOf(city, 'lab') && !cityTasks(s, city.id, 'research').length) labIdle++;
    played++;
    tick(s, CONTENT);
    note();
  }
}
function note() {
  for (const { id } of CONTENT.buildings) {
    const list = seen.get(id) ?? [], n = id === 'lumber' ? s.sites['home-forest']!.level : levelOf(city, id);
    seen.set(id, list);
    while (list.length < n) list.push(time(s.tick));
  }
  while (learned.length < me.techs.length) learned.push(`${CONTENT.techs.find(x => x.id === me.techs[learned.length])!.name}:${time(s.tick)}`);
  const age = `나라 ${me.ageId}, 도시 ${city.ageId}`;
  if (age !== wasAge) { wasAge = age; aged.push(`${age}:${time(s.tick)}`); }
}
session(15 * 60);
const firstIdle = idle;
for (let day = 0; day < 14; day++) for (const gap of [3, 3, 3, 4, 10.2]) { runClosed(s, CONTENT, gap * 3600); note(); session(600); }

for (const b of CONTENT.buildings) console.log(b.name.padEnd(6), (seen.get(b.id) ?? []).map((t, i) => `${i + 1}:${t}`).join('  '));
console.log(`연구   ${learned.join('  ')}`);
console.log(`시대   ${aged.join('  ')}`);
console.log(`땅     ${events.join('  ')}`);
console.log(`첫 접속 15분 중 건설이 비어 있던 시간 ${time(firstIdle)}, 전체 접속 ${time(played)} 중 건설 ${time(idle)}, 연구 ${time(labIdle)}`);
