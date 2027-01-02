/* 성장 속도 측정: node tools/pace.ts [종족 ID] [noforest: 월드맵의 숲을 차지하지 않는다] [nomarket: 시장을 쓰지 않는다]
   하루 5번 한 시간씩, 모두 5시간 하는 플레이어를 흉내 낸다. 하는 동안에는 1분마다(첫 15분은 5초마다) 할 일을 찾는다. 시대 발전이 되면 먼저 하고,
   지을 수 있는 것 중 가장 낮은 레벨부터(같으면 중앙성 먼저), 연구는 다음 시대를 여는 것부터 순서대로 한다.
   한 도시에 머물며, 병력을 영웅의 한도까지 채우고 가까운 광산 둘과 숲 셋, 그다음 금속 광산 둘까지 이길 만하면 차지한다. 여러 채 짓는 건물은 다섯 채까지 짓는다 */
import { CONTENT } from '../src/content/index.ts';
import { checkContent } from '../src/core/content.ts';
import { realmAge, realmLevel } from '../src/core/realm.ts';
import { advanceBlock, buildBlock, cityStats, cityTasks, execute, levelOf, lossRate, marketRate, newGame, nextAge, openPlots, position, researchBlock, runClosed, siteGone, siteKind, trainBlock, troopCap, upgradeBlock, winChance, type Command, type March } from '../src/core/sim.ts';

const problems = checkContent(CONTENT);
if (problems.length) { console.log(problems.join('\n')); process.exit(1); }

const s = newGame(CONTENT, CONTENT.scenarios[0]!.id, 1, process.argv[2]);
const city = Object.values(s.cities).find(c => c.ownerId === s.playerFactionId)!, me = s.factions[s.playerFactionId]!;
const time = (t: number) => t < 3600 ? `${(t / 60).toFixed(1)}분` : t < 86400 ? `${(t / 3600).toFixed(1)}시간` : `${(t / 86400).toFixed(1)}일`;
const seen = new Map<string, string[]>(), learned: string[] = [], aged: string[] = [], events: string[] = [], foes: string[] = [];
let idle = 0, labIdle = 0, played = 0, wasAge = '';
const go = (cmd: Command) => execute(s, CONTENT, me.id, cmd).ok;

function act() {
  for (const kind of ['nation', 'age'] as const) if (!advanceBlock(s, CONTENT, city, kind)) go({ type: 'advance', cityId: city.id, kind });
  if (s.freeHire) { const offers = city.tavern?.offers ?? [], best = offers.toSorted((a, b) => Number(b.roleId === 'attack') - Number(a.roleId === 'attack') || b.grade - a.grade)[0]; if (!best || !go({ type: 'hire', cityId: city.id, heroId: best.id })) return; }
  const hero = Object.values(s.heroes).filter(h => h.ownerId === me.id).sort((a, b) => troopCap(s, CONTENT, b) - troopCap(s, CONTENT, a))[0]!, cap = troopCap(s, CONTENT, hero);
  if (hero.cityId === city.id) {
    const mine = Object.values(s.sites).filter(x => x.cityId === city.id), have = (kind: string) => mine.filter(x => siteKind(s, CONTENT, x.id).id === kind).length;
    const far = (id: string) => { const a = position(s, CONTENT, id), b = position(s, CONTENT, city.id); return Math.hypot(a.x - b.x, a.y - b.y); };
    const want = Object.values(s.sites).filter(x => x.cityId === null && !siteGone(x) && far(x.id) < 220 && (siteKind(s, CONTENT, x.id).id === 'vein' ? have('vein') < 2 && have('forest') > 2 : siteKind(s, CONTENT, x.id).id === 'quarry' ? have('quarry') < 2 : process.argv[3] !== 'noforest' && have('forest') < 3 && have('quarry') > 0)).sort((a, b) => b.level - a.level || far(a.id) - far(b.id));
    const front = CONTENT.units.filter(u => u.row === 'front'), troops: Record<string, number> = {};
    let room = cap;
    for (const u of CONTENT.units.toSorted((a, b) => b.attack * b.hp - a.attack * a.hp)) { const n = Math.min(city.troops[u.id] ?? 0, front.includes(u) ? Math.ceil(cap / 2) : room, room); if (n) troops[u.id] = n; room -= n; }
    for (const x of want) {
      const m: March = { type: 'march', fromCityId: city.id, toId: x.id, heroId: hero.id, troops };
      if (winChance(s, CONTENT, m) >= 0.9 && lossRate(s, CONTENT, m) < 0.35 && go(m)) { events.push(`${siteKind(s, CONTENT, x.id).name} Lv.${x.level} ${time(s.tick)}`); break; }
    }
  } else for (const a of Object.values(s.armies)) if (a.camped) go({ type: 'recall', heroId: a.heroId });
  const best = (row: string) => CONTENT.units.filter(u => u.row === row && u.speed >= 30 && !trainBlock(s, CONTENT, city, u.id, 10)).sort((a, b) => b.attack * b.hp - a.attack * a.hp)[0];
  // 중앙성 2레벨의 인구 조건을 채우기 전에는 훈련하지 않는다
  for (const u of [best('front'), best('back')]) if (u && levelOf(city, 'town') > 1 && (city.troops[u.id] ?? 0) < cap / 2 && !cityTasks(s, city.id, 'train').length) go({ type: 'train', cityId: city.id, unitId: u.id, count: 10 });
  // 다음 시대의 조건(나라, 없으면 도시)을 모두 채웠으면 비용이 모일 때까지 쓰지 않는다
  const next = nextAge(CONTENT, me.ageId), saving = next && !cityTasks(s, city.id, 'nation').length && advanceBlock(s, CONTENT, city, 'nation')?.startsWith('자원') && me.ageId === city.ageId;
  if (saving) return;
  // 시장: 창고의 반도 안 찬 자원은 가장 넉넉한 것을 바꿔 채운다. 금화는 창고 한도만큼은 남긴다
  const store = cityStats(s, CONTENT, city).store ?? 0, have = (r: string) => city.resources[r] ?? 0;
  if (process.argv[4] !== 'nomarket' && levelOf(city, 'market')) for (const take of ['wood', 'stone', 'metal', 'food']) {
    const give = ['gold', 'food', 'stone', 'metal'].filter(r => r !== take).sort((a, b) => have(b) - have(a))[0]!, spare = Math.floor(give === 'gold' ? have(give) - store : have(give) - store * 0.8);
    const need = Math.floor((store * 0.5 - have(take)) * 100 / marketRate(s, CONTENT, give, take));
    if (need > 0 && spare > 0) go({ type: 'exchange', cityId: city.id, give, take, amount: Math.min(need, spare) });
  }
  const open: { level: number; town: boolean; cmd: Command }[] = [
    ...Object.entries(city.buildings).map(([id, b]) => ({ id, level: b.level, defId: b.defId }))
      .filter(b => !upgradeBlock(s, CONTENT, city, b.id)).map(b => ({ level: b.level * (CONTENT.buildings.find(d => d.id === b.defId)!.plots.length > 1 ? 0.6 : 1), town: b.defId === 'town', cmd: { type: 'upgrade' as const, cityId: city.id, at: b.id } })),
    ...CONTENT.buildings.filter(d => !buildBlock(s, CONTENT, city, d.id) && Object.values(city.buildings).filter(b => b.defId === d.id).length < 5)
      .map(d => ({ level: 0, town: false, cmd: { type: 'build' as const, cityId: city.id, buildingId: d.id, plot: openPlots(CONTENT, city, d.id)[0]! } })),
  ];
  open.sort((a, b) => a.level - b.level || Number(b.town) - Number(a.town));
  if (open[0]) go(open[0].cmd);
  const gate = (id: string) => Number(CONTENT.ages.some(a => a.nation?.requires.some(r => r.type === 'tech' && r.id === id)));
  const tech = CONTENT.techs.filter(x => !researchBlock(s, CONTENT, city, x.id)).sort((a, b) => gate(b.id) - gate(a.id))[0];
  if (tech) go({ type: 'research', cityId: city.id, techId: tech.id });
}
function session(seconds: number, every: number) {
  for (let i = 0; i < seconds; i += every) {
    act();
    if (!cityTasks(s, city.id, 'build').length) idle += every;
    if (levelOf(city, 'lab') && !cityTasks(s, city.id, 'research').length) labIdle += every;
    played += every;
    runClosed(s, CONTENT, every);
    note();
  }
}
function note() {
  for (const { id } of CONTENT.buildings) {
    const list = seen.get(id) ?? [], n = levelOf(city, id);
    seen.set(id, list);
    while (list.length < n) list.push(time(s.tick));
  }
  while (learned.length < me.techs.length) learned.push(`${CONTENT.techs.find(x => x.id === me.techs[learned.length])!.name}:${time(s.tick)}`);
  const age = `나라 ${me.ageId}, 도시 ${city.ageId}`;
  if (age !== wasAge) { wasAge = age; aged.push(`${age}:${time(s.tick)}`); }
}
/** 가까운 성 여덟 곳의 레벨과, 그 부대가 쳐들어올 때의 승산, 우리가 병력 한도까지 이끌고 칠 때의 승산 */
function rivals(day: number) {
  const a = position(s, CONTENT, city.id), near = CONTENT.scenarios[0]!.realms.filter(r => !s.cities[r.id]).map(r => ({ r, d: Math.hypot(position(s, CONTENT, r.id).x - a.x, position(s, CONTENT, r.id).y - a.y) })).sort((x, y) => x.d - y.d).slice(0, 8).map(x => x.r);
  const hero = Object.values(s.heroes).sort((x, y) => troopCap(s, CONTENT, y) - troopCap(s, CONTENT, x))[0]!, cap = troopCap(s, CONTENT, hero), now = structuredClone(s);
  const army = Object.values(now.armies).find(x => x.heroId === hero.id), units = CONTENT.units.filter(u => u.ageId === city.ageId);
  if (army) { delete now.armies[army.id]; now.heroes[hero.id]!.cityId = city.id; }
  const troops = { [units.find(u => u.row === 'front')!.id]: Math.floor(cap / 2), [units.find(u => u.row === 'back')!.id]: Math.floor(cap / 2) };
  now.cities[city.id]!.troops = troops;
  const ages = CONTENT.scenarios[0]!.realms.map(r => realmAge(CONTENT, realmLevel(s, r)));
  foes.push(`${day}일: 중앙성 ${levelOf(city, 'town')}, 영웅 Lv.${hero.level} 병력 ${cap} | ${near.map(r => `Lv.${realmLevel(s, r)} ${Math.round(winChance(now, CONTENT, { type: 'march', fromCityId: city.id, toId: r.id, heroId: hero.id, troops }) * 100)}%`).join('  ')} | 세계의 시대 ${CONTENT.ages.map(x => `${x.name} ${ages.filter(id => id === x.id).length}`).join(' ')}`);
}
session(15 * 60, 5);
const firstIdle = idle;
session(45 * 60, 60);
for (let day = 0; day < 140; day++) for (const gap of [2.5, 2.5, 2.5, 2.5, 9]) { runClosed(s, CONTENT, gap * 3600); note(); session(3600, 60); if (gap === 9 && [1, 2, 3, 5, 7, 10, 14, 18, 22, 30, 38, 52, 60, 68, 45, 90, 115, 138].includes(day + 1)) rivals(day + 1); }

for (const b of CONTENT.buildings) console.log(b.name.padEnd(6), (seen.get(b.id) ?? []).map((t, i) => `${i + 1}:${t}`).join('  '));
console.log(`연구   ${learned.join('  ')}`);
console.log(`시대   ${aged.join('  ')}`);
console.log(`땅     ${events.join('  ')}`);
console.log(`적      영웅 한 명이 그 시대의 병력을 한도까지 이끌고 가까운 성을 칠 때의 승산\n${foes.join('\n')}`);
console.log(`첫 접속 15분 중 건설이 비어 있던 시간 ${time(firstIdle)}, 전체 접속 ${time(played)} 중 건설 ${time(idle)}, 연구 ${time(labIdle)}`);
