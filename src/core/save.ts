/* 저장 내용의 변환과 검사. 어디에 저장하는지는 모른다(app/storage.ts) */
import { STATS, type Content } from './content.ts';
import { startHeroes } from './hero.ts';
import { fits, newGame, onSite, SCHEMA, settle, type GameState } from './sim.ts';

export interface SaveFile { seq: number; savedAt: number; state: GameState }
export type Decoded =
  | { ok: true; file: SaveFile; migratedFrom: number | null }
  | { ok: false; error: string; newer?: boolean };

/** 버전 n의 상태를 n+1로 바꾸는 함수들. 저장 형식을 바꿀 때마다 하나씩 더한다 */
export type Migrations = Record<number, (state: any, content: Content) => any>;
export const MIGRATIONS: Migrations = {
  // 2: 건물, 자원, 인구, 작업
  1: (s, content) => {
    const start = newGame(content, s.scenarioId, 0).cities;
    const buildings = { ...Object.fromEntries(content.buildings.filter(b => b.startLevel).map(b => [b.id, b.startLevel])), lumber: 1 }; // 그때의 건물은 종류마다 레벨 하나였다
    return { ...s, nextId: 1, tasks: {}, cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => { const { land, troops, ...rest } = start[id]!; return [id, { ...rest, buildings, ...c }]; })) };
  },
  // 3: 주둔군, 영웅, 부대, 전투 기록
  2: (s, content) => {
    const start = newGame(content, s.scenarioId, 0);
    return { ...s, heroes: start.heroes, armies: {}, reports: [], cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { troops: start.cities[id]?.troops, ...c }])) };
  },
  // 4: 나라가 배운 연구, 영지의 타일에 놓인 건물, 월드맵의 자원지
  3: (s, content) => {
    const { sites, factions } = newGame(content, s.scenarioId, 0), tasks = { ...s.tasks }, cities: any = {};
    for (const x of Object.values(sites)) if (x.cityId !== null && s.cities[x.cityId].ownerId === null) Object.assign(x, { cityId: null, level: 0, workers: 0 });
    for (const [id, c] of Object.entries<any>(s.cities)) {
      const { lumber = 0, quarry = 0, ...levels } = c.buildings;
      // 민가와 농장은 레벨이 12에서 20까지로 잘게 나뉘었다. 효과가 줄지 않게 올려서 맞춘다
      const finer = (b: string, level: number) => level && content.buildings.find(d => d.id === b)!.many ? Math.min(20, Math.ceil(1 + (level - 1) / 0.6)) : level;
      for (const b of Object.keys(levels)) levels[b] = finer(b, levels[b]);
      // 처음 짓던 건물의 자리도 함께 잡는다
      const fresh: string[] = Object.values<any>(s.tasks).filter(t => t.cityId === id && t.kind === 'build' && !['lumber', 'quarry'].includes(t.buildingId) && !levels[t.buildingId]).map(t => t.buildingId);
      const city = cities[id] = { ...c, resources: { ...c.resources }, land: content.rules.land, buildings: settle(content, { ...levels, ...Object.fromEntries(fresh.map(b => [b, 1])) }) };
      for (const b of fresh) city.buildings[b].level = 0;
      // 도시 안에 있던 제재소는 가까운 숲으로, 채석장은 가까운 채석장으로 옮긴다. 높이 올린 채석장의 값은 석재로 돌려준다
      const near = (kindId: string) => { const def = content.scenarios.find(x => x.id === s.scenarioId)!.sites.find(x => x.id === `${id}-${kindId}`); return def && c.ownerId !== null ? sites[def.id] : undefined; };
      const forest = near('forest'), pit = near('quarry'), mine = c.ownerId === s.playerFactionId ? { troops: {} } : {};
      if (forest) Object.assign(forest, { cityId: id, level: lumber, ...mine });
      if (pit && !quarry && pit.cityId !== null) Object.assign(pit, { workers: 0, ...mine });
      if (pit && quarry) {
        const crew = Math.min(40, Math.floor(c.population / 2));
        Object.assign(pit, { cityId: id, workers: crew, ...mine });
        city.population -= crew;
        city.resources.stone = (city.resources.stone ?? 0) + 400 * quarry;
      }
      let first = true; // 맨 앞의 건설이 없어지면 다음 것이 이어받는다
      for (const t of Object.values<any>(s.tasks)) if (t.cityId === id && t.kind === 'build') {
        if (t.buildingId === 'quarry' || (t.buildingId === 'lumber' && !forest)) {
          for (const [r, n] of Object.entries<number>(t.paid)) city.resources[r] = (city.resources[r] ?? 0) + n;
          delete tasks[t.id];
          continue;
        }
        tasks[t.id] = { ...t, at: t.buildingId === 'lumber' ? forest!.id : t.buildingId, level: finer(t.buildingId, t.level - 1) + 1 };
        if (first && t.finishAt === null) Object.assign(tasks[t.id], { startedAt: s.tick, finishAt: s.tick + content.buildings.find(b => b.id === t.buildingId)!.levels[tasks[t.id].level - 1]!.time });
        first = false;
      }
    }
    return {
      ...s, tasks, cities, sites,
      factions: Object.fromEntries(Object.entries<any>(s.factions).map(([id, f]) => [id, { raceId: factions[id]!.raceId, techs: [], ...f }])),
      armies: Object.fromEntries(Object.entries<any>(s.armies).map(([id, { fromCityId, toCityId, ...a }]) => [id, { ...a, fromId: fromCityId, toId: toCityId }])),
      reports: s.reports.map(({ cityId, ...r }: any) => ({ ...r, placeId: cityId })),
    };
  },
  // 5: 영웅의 능력치와 직업과 등급, 선술집. 그때의 영웅은 종족마다 정해진 시작 영웅뿐이었다. 레벨과 경험치는 그대로 잇는다
  4: (s, content) => {
    const born = (id: string) => startHeroes(content, id.slice(0, id.lastIndexOf('-'))).find(h => h.id === id)!;
    return {
      ...s,
      heroes: Object.fromEntries(Object.entries<any>(s.heroes).map(([id, h]) => [id, { ...born(id), level: h.level, xp: h.xp, ownerId: h.ownerId, cityId: h.cityId }])),
      cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...c, tavern: null }])),
      reports: s.reports.map((r: any) => ({ ...r, heroName: born(r.heroId).name })),
    };
  },
};

export const encode = (file: SaveFile): string => JSON.stringify(file);

export function decode(raw: string, content: Content, migrations = MIGRATIONS, target = SCHEMA): Decoded {
  let file: any;
  try { file = JSON.parse(raw); } catch { return { ok: false, error: '저장 내용이 깨져 읽을 수 없습니다' }; }
  if (!isObj(file) || !isInt(file.seq) || !isInt(file.savedAt) || !isObj(file.state) || !isInt(file.state.schemaVersion))
    return { ok: false, error: '저장 형식이 맞지 않습니다' };
  const from: number = file.state.schemaVersion;
  if (from > target) return { ok: false, newer: true, error: '더 새로운 버전의 게임에서 저장한 파일입니다' };
  let state: any = file.state;
  try {
    for (let v = from; v < target; v++) {
      const step = migrations[v];
      if (!step) return { ok: false, error: `버전 ${v} 저장을 바꿀 방법이 없습니다` };
      state = { ...step(state, content), schemaVersion: v + 1 };
    }
    // 업데이트로 늘어난 세력, 도시, 자원지를 진행 중인 세계에 더한다. 이미 있는 것은 그대로 둔다
    if (isObj(state.factions) && isObj(state.cities) && content.scenarios.some(x => x.id === state.scenarioId)) {
      const added = newGame(content, state.scenarioId, 0, (state.factions as any)[state.playerFactionId]?.raceId);
      state.factions = { ...added.factions, ...state.factions };
      state.cities = { ...added.cities, ...state.cities };
      if (isObj(state.sites)) state.sites = { ...added.sites, ...state.sites };
    }
    const problems = checkState(state, content);
    if (problems.length) return { ok: false, error: problems.join(', ') };
  } catch { return { ok: false, error: '저장 내용을 새 버전으로 바꾸지 못했습니다' }; }
  state.contentVersion = content.version;
  return { ok: true, file: { seq: file.seq, savedAt: file.savedAt, state }, migratedFrom: from < target ? from : null };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;

/** 불러온 상태가 규칙에 맞는지 본다. 조용히 고치지 않고 문제를 모두 돌려준다 */
export function checkState(s: any, content: Content): string[] {
  const errors: string[] = [];
  const scenario = content.scenarios.find(x => x.id === s.scenarioId);
  if (!scenario) return [`없는 시나리오 "${s.scenarioId}"`];
  if (!isInt(s.tick)) errors.push('게임 시간이 잘못됐습니다');
  if (!isInt(s.rng)) errors.push('난수 상태가 잘못됐습니다');
  if (!isObj(s.factions) || !isObj(s.cities)) return [...errors, '세력이나 도시 목록이 없습니다'];
  const { factions, cities } = s;
  const hasAge = (id: unknown) => content.ages.some(a => a.id === id);
  const isTech = (id: unknown) => content.techs.some(x => x.id === id);
  const hasFaction = (id: unknown) => typeof id === 'string' && Object.hasOwn(factions, id);
  if (s.playerFactionId !== scenario.playerFactionId) errors.push('플레이어 세력이 맞지 않습니다');
  for (const def of scenario.factions) if (!hasFaction(def.id)) errors.push(`세력 "${def.id}"이 없습니다`);
  for (const def of scenario.cities) if (!Object.hasOwn(cities, def.id)) errors.push(`도시 "${def.id}"가 없습니다`);
  for (const id of Object.keys(cities)) if (!scenario.cities.some(d => d.id === id)) errors.push(`"${id}"는 이 시나리오에 없는 도시입니다`);
  for (const [id, f] of Object.entries(factions))
    if (!isObj(f) || f.id !== id || !hasAge(f.ageId) || !content.races.some(r => r.id === f.raceId) || !Array.isArray(f.techs) || new Set(f.techs).size !== f.techs.length || !f.techs.every(isTech)) errors.push(`세력 "${id}"의 내용이 잘못됐습니다`);
  for (const [id, c] of Object.entries(cities))
    if (!isObj(c) || c.id !== id || typeof c.name !== 'string' || !c.name || !hasAge(c.ageId) || !(c.ownerId === null || hasFaction(c.ownerId)))
      errors.push(`도시 "${id}"의 내용이 잘못됐습니다`);
  if (!errors.length && !Object.values<any>(cities).some(c => c.ownerId === s.playerFactionId)) errors.push('플레이어의 도시가 없습니다');
  if (errors.length) return errors;

  const amounts = (v: unknown, known: (id: string) => boolean) => isObj(v) && Object.entries(v).every(([id, n]) => known(id) && isInt(n));
  const isResource = (id: string) => content.resources.some(r => r.id === id);
  const isUnit = (id: string) => content.units.some(u => u.id === id);
  const maxLevel = (id: string) => content.buildings.find(b => b.id === id)?.levels.length ?? -1;
  /** 자리가 겹치거나 영지를 벗어나지 않고, 하나만 있어야 하는 건물은 하나다. 레벨 0은 처음 짓는 중일 때만 있다 */
  const isPlaced = (c: any, id: string, b: any) => {
    const def = isObj(b) && content.buildings.find(d => d.id === b.defId);
    if (!def || !isInt(b.level) || (b.level as number) > def.levels.length || onSite(content, def.id) || !/^[a-z][a-z0-9-]*$/.test(id)) return false;
    if (/^b\d+$/.test(id) && Number(id.slice(1)) >= s.nextId) return false;
    if (!def.many && Object.values<any>(c.buildings).filter(x => x?.defId === def.id).length > 1) return false;
    if (b.level === 0 && !(isObj(s.tasks) && Object.values<any>(s.tasks).some(t => t?.kind === 'build' && t.cityId === c.id && t.at === id))) return false;
    return Object.values<any>(c.buildings).every(x => content.buildings.some(d => d.id === x?.defId)) && fits(content, c, def.size, b.x as number, b.y as number, id);
  };
  for (const c of Object.values<any>(cities)) {
    if (!amounts(c.resources, isResource)) errors.push(`도시 "${c.id}"의 자원이 잘못됐습니다`);
    if (!amounts(c.accrued, id => id === 'population' || isResource(id))) errors.push(`도시 "${c.id}"의 생산량이 잘못됐습니다`);
    if (!isInt(c.population)) errors.push(`도시 "${c.id}"의 인구가 잘못됐습니다`);
    if (!amounts(c.troops, isUnit)) errors.push(`도시 "${c.id}"의 병력이 잘못됐습니다`);
    if (!isObj(c.buildings) || !isInt(c.land) || c.land < content.rules.land || c.land > content.rules.land + content.rules.landPrices.length || !Object.entries<any>(c.buildings).every(([id, b]) => isPlaced(c, id, b))) errors.push(`도시 "${c.id}"의 건물이 잘못됐습니다`);
  }
  if (!isObj(s.sites)) return [...errors, '자원지가 없습니다'];
  const { sites } = s;
  for (const def of scenario.sites) if (!Object.hasOwn(sites, def.id)) errors.push(`자원지 "${def.id}"가 없습니다`);
  for (const [id, x] of Object.entries<any>(sites)) {
    const def = scenario.sites.find(d => d.id === id), kind = content.siteKinds.find(k => k.id === def?.kindId);
    const free = isObj(x) && x.cityId === null;
    if (!def || !kind || !isObj(x) || x.id !== id || !isInt(x.level) || !isInt(x.workers) || !amounts(x.troops, isUnit)
      || !(free || (typeof x.cityId === 'string' && Object.hasOwn(cities, x.cityId) && (cities[x.cityId] as any).ownerId !== null))
      || x.level > (kind.buildingId && !free ? maxLevel(kind.buildingId) : 0) || x.workers > (kind.buildingId || free ? 0 : def.maxWorkers)) errors.push(`자원지 "${id}"의 내용이 잘못됐습니다`);
  }
  if (!isInt(s.nextId) || !isObj(s.tasks)) return [...errors, '작업 목록이 잘못됐습니다'];
  if (errors.length) return errors;
  const numbered = (letter: string, id: string) => new RegExp(`^${letter}\\d+$`).test(id) && Number(id.slice(1)) < s.nextId;
  const order = (id: unknown) => content.ages.find(a => a.id === id)?.order ?? -1;
  const seen = new Set<string>(); // 도시마다 종류별로 맨 앞의 작업만 진행 중이다. 같은 건물, 같은 연구, 같은 대상의 시대 발전은 하나만 있다
  /** 작업이 가리키는 건물의 지금 레벨. 없는 건물이면 undefined */
  const levelAt = (t: any): number | undefined => {
    if (typeof t.at !== 'string') return undefined;
    const site: any = Object.hasOwn(sites, t.at) ? sites[t.at] : null;
    if (site) return site.cityId === t.cityId && content.siteKinds.find(k => k.id === scenario.sites.find(d => d.id === t.at)!.kindId)!.buildingId === t.buildingId ? site.level : undefined;
    const b = Object.hasOwn((cities[t.cityId] as any).buildings, t.at) ? (cities[t.cityId] as any).buildings[t.at] : null;
    return b?.defId === t.buildingId ? b.level : undefined;
  };
  for (const [id, t] of Object.entries<any>(s.tasks)) {
    const city: any = isObj(t) && typeof t.cityId === 'string' && Object.hasOwn(cities, t.cityId) ? cities[t.cityId] : null;
    const line = `${t?.cityId}:${t?.kind}`, active = !seen.has(line);
    const faction: any = city?.ownerId ? factions[city.ownerId] : null;
    // 겹치면 안 되는 것의 이름
    const only = t?.kind === 'build' ? `${t.cityId}/${t.at}` : t?.kind === 'research' ? `${faction?.id}/${t.techId}` : t?.kind === 'nation' ? `${faction?.id}/나라` : t?.kind === 'age' ? `${t.cityId}/시대` : id;
    const right = faction && !seen.has(only) && (
      t.kind === 'build' ? t.level <= maxLevel(t.buildingId) && t.level === (levelAt(t) ?? NaN) + 1
      : t.kind === 'train' ? isUnit(t.unitId) && isInt(t.count) && t.count > 0 && isInt(t.population)
      : t.kind === 'research' ? isTech(t.techId) && !faction.techs.includes(t.techId)
      : t.kind === 'nation' ? order(t.ageId) > order(faction.ageId)
      : t.kind === 'age' && order(t.ageId) > order(city.ageId) && order(t.ageId) <= order(faction.ageId));
    if (!right || t.id !== id || !numbered('t', id) || !amounts(t.paid, isResource)
      || (active ? !isInt(t.startedAt) || !isInt(t.finishAt) || t.finishAt < t.startedAt : t.startedAt !== null || t.finishAt !== null)) {
      errors.push(`작업 "${id}"의 내용이 잘못됐습니다`);
      continue;
    }
    seen.add(line).add(only);
  }

  // 영웅은 자기 세력의 도시에 있거나, 부대 하나를 이끈다
  if (!isObj(s.heroes) || !isObj(s.armies) || !Array.isArray(s.reports)) return [...errors, '영웅, 부대, 전투 기록이 없습니다'];
  const isPlace = (id: unknown) => typeof id === 'string' && (Object.hasOwn(cities, id) || Object.hasOwn(sites, id));
  const leading = Object.values<any>(s.armies).map(a => a?.heroId);
  const isHero = (h: any, id: unknown) => {
    const race = isObj(h) && content.races.find(r => r.id === h.raceId), base = isObj(h) ? h.base : null;
    return !!race && h.id === id && typeof id === 'string' && (numbered('h', id) || startHeroes(content, race.id).some(x => x.id === id)) && (h.sex === 'm' || h.sex === 'f') && typeof h.name === 'string' && !!h.name
      && content.roles.some(r => r.id === h.roleId) && content.classes.some(c => c.id === h.classId) && isInt(h.grade) && !!content.grades[h.grade - 1] && isObj(base) && STATS.every(k => isInt(base[k]))
      && isInt(h.xp) && isInt(h.level) && h.level >= 1 && h.level <= content.rules.heroMaxLevel;
  };
  const offered = new Set<string>();
  /** 고용하면 영웅의 ID가 되므로 어디에도 겹치면 안 된다 */
  const isOffer = (h: any) => isHero(h, h?.id) && !('ownerId' in h) && !('cityId' in h) && !Object.hasOwn(s.heroes, h.id) && !offered.has(h.id) && !!offered.add(h.id);
  for (const c of Object.values<any>(cities)) {
    if (c.tavern !== null && !(isObj(c.tavern) && isInt(c.tavern.until) && Array.isArray(c.tavern.offers) && c.tavern.offers.every(isOffer))) errors.push(`도시 "${c.id}"의 선술집이 잘못됐습니다`);
    if (Object.values<any>(s.heroes).filter(h => h?.cityId === c.id).length > content.rules.heroesPerCity) errors.push(`도시 "${c.id}"의 영웅이 너무 많습니다`);
  }
  for (const [id, h] of Object.entries<any>(s.heroes))
    if (!isHero(h, id) || !hasFaction(h.ownerId)
      || (h.cityId === null ? leading.filter(x => x === id).length !== 1 : typeof h.cityId !== 'string' || !Object.hasOwn(cities, h.cityId) || (cities[h.cityId] as any).ownerId !== h.ownerId))
      errors.push(`영웅 "${id}"의 내용이 잘못됐습니다`);
  for (const [id, a] of Object.entries<any>(s.armies)) {
    const hero: any = isObj(a) && typeof a.heroId === 'string' && Object.hasOwn(s.heroes, a.heroId) ? s.heroes[a.heroId] : null;
    if (!hero || a.id !== id || !numbered('a', id) || hero.ownerId !== a.ownerId || hero.cityId !== null || !amounts(a.troops, isUnit)
      || ![a.fromId, a.toId].every(isPlace) || a.fromId === a.toId || ![a.fromId, a.toId].some(c => Object.hasOwn(cities, c))
      || !isInt(a.departAt) || !isInt(a.arriveAt) || a.arriveAt < a.departAt) errors.push(`부대 "${id}"의 내용이 잘못됐습니다`);
  }
  for (const r of s.reports)
    if (!isObj(r) || typeof r.id !== 'string' || !isInt(r.tick) || !isInt(r.xp) || !isInt(r.levels) || typeof r.won !== 'boolean' || typeof r.heroId !== 'string' || typeof r.heroName !== 'string' || !isPlace(r.placeId)
      || ![r.sent, r.left, r.enemy, r.enemyLeft].every(x => amounts(x, isUnit)) || !amounts(r.loot, isResource)
      || !Array.isArray(r.rounds) || !r.rounds.every(x => Array.isArray(x) && x.length === 2 && x.every(isInt))) errors.push('전투 기록이 잘못됐습니다');
  return errors;
}
