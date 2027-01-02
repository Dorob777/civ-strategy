/* 시험에서 함께 쓰는 것 */
import { CONTENT as REAL } from '../src/content/index.ts';
import type { Amounts, Content } from '../src/core/content.ts';
import { startHeroes } from '../src/core/hero.ts';
import { newGame as create, execute, levelOf, openPlots, settle, siteKind, siteSeconds, type CityState, type GameState, type Result } from '../src/core/sim.ts';

/** 다른 세력의 도시가 있던 버전 5까지의 작은 월드맵. 도시끼리의 점령 규칙과 옛 저장의 변환을 본다. 지금의 넓은 세계는 world.test.ts에서 본다 */
export const CONTENT: Content = structuredClone(REAL);
{
  const s = CONTENT.scenarios[0]!;
  delete s.world;
  CONTENT.rules.weatherSeconds = CONTENT.rules.bandChance = CONTENT.rules.foeChance = CONTENT.rules.hunterSend = CONTENT.rules.sunBonus = CONTENT.rules.realmWars = CONTENT.rules.realmPactChance = CONTENT.rules.pleaChance = CONTENT.rules.eventChance = CONTENT.rules.upkeepCity = CONTENT.rules.upkeepMax = 0; // 나와서 돌아다니는 부대는 world.test.ts에서 따로 본다
  Object.assign(CONTENT.rules, { wallHit: 1000, shieldSeconds: 0, captiveChance: 0 }); // 한 번 지면 함락된다. 내구도와 보호막과 포로는 siege.test.ts에서 따로 본다
  s.sites = s.sites.filter(x => !x.id.startsWith('l1-'));
  for (const x of [...s.cities, ...s.sites]) { x.x -= 400; x.y -= 300; }
  // 숲과 광산을 지킬 몬스터만 남긴다. 다른 시험에 끼어들지 않게 멀리 둔다
  s.monsters = s.monsters.filter(m => m.id.startsWith('start-m')).map((m, i) => ({ ...m, x: 5 + i * 3, y: 96 }));
  CONTENT.buildings.find(b => b.id === 'barracks')!.startLevel = 1; // 처음부터 훈련할 수 있던 때의 시험이 많다
  CONTENT.buildings.find(b => b.id === 'tavern')!.startLevel = 0; // 선술집을 보는 시험에서만 짓는다
  s.realms = [];
  s.factions.push({ id: 'rival', name: '경쟁 세력', raceId: 'orc', ageId: 'primitive' });
  s.cities.push(
    { id: 'middle', name: '가운데 성', ownerId: null, ageId: 'primitive', x: 44, y: 50, troops: { clubman: 18, slinger: 8 } },
    { id: 'far', name: '건너편 성', ownerId: 'rival', ageId: 'primitive', x: 78, y: 16, troops: { clubman: 42, slinger: 20 } });
}

/** 시작 영웅 둘이 이미 있는 새 게임. 싸움을 보는 시험은 늘 같은 영웅으로 한다. 빈손으로 시작하는 실제 게임은 tavern.test.ts에서 본다 */
export function newGame(content: Content, scenarioId: string, seed: number, raceId?: string): GameState {
  const s = create(content, scenarioId, seed, raceId), cityId = Object.values(s.cities).find(c => c.ownerId === s.playerFactionId)!.id;
  for (const h of startHeroes(content, s.factions[s.playerFactionId]!.raceId)) s.heroes[h.id] = { ...h, ownerId: s.playerFactionId, cityId };
  s.freeHire = false;
  return s;
}

export const levels = (city: CityState): Amounts => Object.fromEntries(Object.values(city.buildings).map(b => [b.defId, levelOf(city, b.defId)]));
/** 건물을 이 레벨로 놓는다. 종류마다 한 채씩 다시 늘어놓는다 */
export const put = (content: Content, city: CityState, more: Amounts) => { city.buildings = settle(content, { ...levels(city), ...more }); };
/** 있으면 올리고, 없으면 빈자리에 짓는다 */
export function raise(s: GameState, content: Content, cityId: string, buildingId: string, actor = 'player'): Result {
  const city = s.cities[cityId]!, at = Object.keys(city.buildings).find(id => city.buildings[id]!.defId === buildingId);
  if (at) return execute(s, content, actor, { type: 'upgrade', cityId, at });
  return execute(s, content, actor, { type: 'build', cityId, buildingId, plot: openPlots(content, city, buildingId)[0] ?? 0 });
}
/** 옛 저장에서 옮겨 온 모습: 주인 있는 도시마다 제재소와 그때의 숲이 있고, 주인 없는 도시에는 제재소가 없다 */
export function moved(s: GameState): GameState {
  for (const c of Object.values(s.cities)) {
    const x = s.sites[`${c.id}-forest`];
    if (c.ownerId === null) delete c.buildings.lumber;
    else if (x) Object.assign(x, { cityId: c.id, until: s.tick + siteSeconds(siteKind(s, CONTENT, x.id), x.level) });
  }
  return s;
}
/** 공개했던 개발 2.5단계(버전 3)의 저장 모양으로 되돌린다. 건물은 종류마다 레벨 하나였고 제재소가 도시 안에 있었다 */
export function toV3(state: GameState): any {
  const { sites, items, slain, realms, league, origin, foes, epoch, world, sieges, pleas, scouts, event, fallen, annals, freeHire, freeRerolls, ...s }: any = structuredClone(state);
  for (const f of Object.values<any>(s.factions)) { delete f.techs; delete f.raceId; }
  for (const c of Object.values<any>(s.cities)) { c.buildings = { ...levels(c) };
    for (const b of ['house', 'farm']) c.buildings[b] = Math.floor(1 + (c.buildings[b] - 1) * 0.6); delete c.tavern; delete c.shop; delete c.slots; delete c.captives; delete c.wounded; }
  if (s.heroes) for (const [id, h] of Object.entries<any>(s.heroes)) s.heroes[id] = { id, ownerId: h.ownerId, level: h.level, xp: h.xp, cityId: h.cityId };
  for (const r of s.reports ?? []) { delete r.heroName; delete r.health; delete r.items; delete r.defend; delete r.title; delete r.heroes; delete r.rival; delete r.wall; delete r.wounded; }
  for (const t of Object.values<any>(s.tasks)) { delete t.at; if (t.kind === 'build') t.level = s.cities[t.cityId].buildings[t.buildingId] + 1; }
  for (const a of Object.values<any>(s.armies)) { a.fromCityId = a.homeId; a.toCityId = a.toId; for (const k of ['rallyId', 'homeId', 'from', 'toId', 'camped', 'fightAt', 'loot']) delete a[k]; }
  return { ...s, schemaVersion: 3, contentVersion: '3' };
}
