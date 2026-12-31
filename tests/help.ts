/* 시험에서 함께 쓰는 것 */
import type { Amounts, Content } from '../src/core/content.ts';
import { buildingDef, execute, fits, levelOf, settle, type CityState, type GameState, type Result } from '../src/core/sim.ts';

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
  const { sites, ...s }: any = structuredClone(state);
  for (const f of Object.values<any>(s.factions)) { delete f.techs; delete f.raceId; }
  for (const c of Object.values<any>(s.cities)) { c.buildings = { ...levels(c), lumber: sites[`${c.id}-forest`]?.level ?? 1 };
    for (const b of ['house', 'farm']) c.buildings[b] = Math.floor(1 + (c.buildings[b] - 1) * 0.6); delete c.land; delete c.tavern; }
  if (s.heroes) for (const [id, h] of Object.entries<any>(s.heroes)) s.heroes[id] = { id, ownerId: h.ownerId, level: h.level, xp: h.xp, cityId: h.cityId };
  for (const r of s.reports ?? []) delete r.heroName;
  for (const t of Object.values<any>(s.tasks)) { delete t.at; if (t.kind === 'build') t.level = s.cities[t.cityId].buildings[t.buildingId] + 1; }
  for (const a of Object.values<any>(s.armies)) { a.fromCityId = a.fromId; a.toCityId = a.toId; delete a.fromId; delete a.toId; }
  return { ...s, schemaVersion: 3, contentVersion: '3' };
}
