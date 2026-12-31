/* 시험에서 함께 쓰는 것 */
import { CONTENT as REAL } from '../src/content/index.ts';
import type { Amounts, Content } from '../src/core/content.ts';
import { buildingDef, execute, fits, levelOf, settle, type CityState, type GameState, type Result } from '../src/core/sim.ts';

/** 다른 세력의 도시가 있던 버전 5까지의 작은 월드맵. 도시끼리의 점령 규칙과 옛 저장의 변환을 본다. 지금의 넓은 세계는 world.test.ts에서 본다 */
export const CONTENT: Content = structuredClone(REAL);
{
  const s = CONTENT.scenarios[0]!, site = (id: string, more: object) => Object.assign(s.sites.find(x => x.id === id)!, more);
  delete s.world;
  CONTENT.rules.foeChance = CONTENT.rules.sunBonus = CONTENT.rules.realmWars = CONTENT.rules.realmPactChance = CONTENT.rules.pleaChance = CONTENT.rules.eventChance = CONTENT.rules.upkeepCity = CONTENT.rules.upkeepMax = 0; // 나와서 돌아다니는 부대는 world.test.ts에서 따로 본다
  Object.assign(CONTENT.rules, { wallHit: 1000, shieldSeconds: 0, captiveChance: 0 }); // 한 번 지면 함락된다. 내구도와 보호막과 포로는 siege.test.ts에서 따로 본다
  s.sites = s.sites.filter(x => !x.id.startsWith('l1-'));
  for (const x of [...s.cities, ...s.sites]) { x.x -= 400; x.y -= 300; }
  s.monsters = [];
  s.realms = [];
  s.factions.push({ id: 'rival', name: '경쟁 세력', raceId: 'orc', ageId: 'primitive' });
  s.cities.push(
    { id: 'middle', name: '가운데 성', ownerId: null, ageId: 'primitive', x: 44, y: 50, troops: { clubman: 18, slinger: 8 } },
    { id: 'far', name: '건너편 성', ownerId: 'rival', ageId: 'primitive', x: 78, y: 16, troops: { clubman: 42, slinger: 20 } });
  site('far-forest', { cityId: 'far', level: 3 });
  site('far-quarry', { cityId: 'far', workers: 40 });
}

export const levels = (city: CityState): Amounts => Object.fromEntries(Object.values(city.buildings).map(b => [b.defId, levelOf(city, b.defId)]));
/** 건물을 이 레벨로 놓는다. 종류마다 한 채씩 다시 늘어놓는다 */
export const put = (content: Content, city: CityState, more: Amounts) => { city.buildings = settle(content, { ...levels(city), ...more }); };
/** 있으면 올리고, 없으면 빈자리에 짓는다 */
export function raise(s: GameState, content: Content, cityId: string, buildingId: string, actor = 'player'): Result {
  const city = s.cities[cityId]!, at = Object.keys(city.buildings).find(id => city.buildings[id]!.defId === buildingId);
  if (at) return execute(s, content, actor, { type: 'upgrade', cityId, at });
  const size = buildingDef(content, buildingId)?.size ?? 1;
  const i = Array.from({ length: city.land ** 2 }, (_, i) => i).find(i => fits(content, city, size, i % city.land, Math.floor(i / city.land))) ?? 0;
  return execute(s, content, actor, { type: 'build', cityId, buildingId, x: i % city.land, y: Math.floor(i / city.land) });
}
/** 공개했던 개발 2.5단계(버전 3)의 저장 모양으로 되돌린다. 건물은 종류마다 레벨 하나였고 제재소가 도시 안에 있었다 */
export function toV3(state: GameState): any {
  const { sites, items, slain, realms, league, origin, foes, epoch, world, sieges, pleas, scouts, event, fallen, annals, ...s }: any = structuredClone(state);
  for (const f of Object.values<any>(s.factions)) { delete f.techs; delete f.raceId; }
  for (const c of Object.values<any>(s.cities)) { c.buildings = { ...levels(c), lumber: sites[`${c.id}-forest`]?.level ?? 1 };
    for (const b of ['house', 'farm']) c.buildings[b] = Math.floor(1 + (c.buildings[b] - 1) * 0.6); delete c.land; delete c.tavern; delete c.shop; delete c.slots; delete c.captives; delete c.wounded; }
  if (s.heroes) for (const [id, h] of Object.entries<any>(s.heroes)) s.heroes[id] = { id, ownerId: h.ownerId, level: h.level, xp: h.xp, cityId: h.cityId };
  for (const r of s.reports ?? []) { delete r.heroName; delete r.health; delete r.items; delete r.defend; delete r.title; delete r.heroes; delete r.rival; delete r.wall; delete r.wounded; }
  for (const t of Object.values<any>(s.tasks)) { delete t.at; if (t.kind === 'build') t.level = s.cities[t.cityId].buildings[t.buildingId] + 1; }
  for (const a of Object.values<any>(s.armies)) { a.fromCityId = a.homeId; a.toCityId = a.toId; for (const k of ['rallyId', 'homeId', 'from', 'toId', 'camped', 'fightAt', 'loot']) delete a[k]; }
  return { ...s, schemaVersion: 3, contentVersion: '3' };
}
