/* 저장 내용의 변환과 검사. 어디에 저장하는지는 모른다(app/storage.ts) */
import type { Content } from './content.ts';
import { newGame, SCHEMA, type GameState } from './sim.ts';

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
    return { ...s, nextId: 1, tasks: {}, cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...start[id], ...c }])) };
  },
  // 3: 주둔군, 영웅, 부대, 전투 기록
  2: (s, content) => {
    const start = newGame(content, s.scenarioId, 0);
    return { ...s, heroes: start.heroes, armies: {}, reports: [], cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { troops: start.cities[id]?.troops, ...c }])) };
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
    // 업데이트로 늘어난 세력, 도시, 영웅을 진행 중인 세계에 더한다. 이미 있는 것은 그대로 둔다
    if (isObj(state.factions) && isObj(state.cities) && content.scenarios.some(x => x.id === state.scenarioId)) {
      const added = newGame(content, state.scenarioId, 0);
      state.factions = { ...added.factions, ...state.factions };
      state.cities = { ...added.cities, ...state.cities };
      // 처음 머물 도시를 그사이 잃었거나 빼앗았으면 그 도시의 주인을 따른다
      if (isObj(state.heroes)) for (const h of Object.values(added.heroes)) if (!Object.hasOwn(state.heroes, h.id)) state.heroes[h.id] = { ...h, ownerId: state.cities[h.cityId!].ownerId };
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
  const hasFaction = (id: unknown) => typeof id === 'string' && Object.hasOwn(factions, id);
  if (s.playerFactionId !== scenario.playerFactionId) errors.push('플레이어 세력이 맞지 않습니다');
  for (const def of scenario.factions) if (!hasFaction(def.id)) errors.push(`세력 "${def.id}"이 없습니다`);
  for (const def of scenario.cities) if (!Object.hasOwn(cities, def.id)) errors.push(`도시 "${def.id}"가 없습니다`);
  for (const id of Object.keys(cities)) if (!scenario.cities.some(d => d.id === id)) errors.push(`"${id}"는 이 시나리오에 없는 도시입니다`);
  for (const [id, f] of Object.entries(factions))
    if (!isObj(f) || f.id !== id || !hasAge(f.ageId)) errors.push(`세력 "${id}"의 내용이 잘못됐습니다`);
  for (const [id, c] of Object.entries(cities))
    if (!isObj(c) || c.id !== id || typeof c.name !== 'string' || !c.name || !hasAge(c.ageId) || !(c.ownerId === null || hasFaction(c.ownerId)))
      errors.push(`도시 "${id}"의 내용이 잘못됐습니다`);
  if (!errors.length && !Object.values<any>(cities).some(c => c.ownerId === s.playerFactionId)) errors.push('플레이어의 도시가 없습니다');
  if (errors.length) return errors;

  const amounts = (v: unknown, known: (id: string) => boolean) => isObj(v) && Object.entries(v).every(([id, n]) => known(id) && isInt(n));
  const isResource = (id: string) => content.resources.some(r => r.id === id);
  const isUnit = (id: string) => content.units.some(u => u.id === id);
  const maxLevel = (id: string) => content.buildings.find(b => b.id === id)?.levels.length ?? -1;
  for (const c of Object.values<any>(cities)) {
    if (!amounts(c.resources, isResource)) errors.push(`도시 "${c.id}"의 자원이 잘못됐습니다`);
    if (!amounts(c.accrued, id => id === 'population' || isResource(id))) errors.push(`도시 "${c.id}"의 생산량이 잘못됐습니다`);
    if (!isInt(c.population)) errors.push(`도시 "${c.id}"의 인구가 잘못됐습니다`);
    if (!amounts(c.troops, isUnit)) errors.push(`도시 "${c.id}"의 병력이 잘못됐습니다`);
    if (!isObj(c.buildings) || !Object.entries(c.buildings).every(([id, n]) => isInt(n) && n <= maxLevel(id))) errors.push(`도시 "${c.id}"의 건물이 잘못됐습니다`);
  }
  if (!isInt(s.nextId) || !isObj(s.tasks)) return [...errors, '작업 목록이 잘못됐습니다'];
  if (errors.length) return errors;
  const numbered = (letter: string, id: string) => new RegExp(`^${letter}\\d+$`).test(id) && Number(id.slice(1)) < s.nextId;
  const seen = new Set<string>(); // 도시마다 맨 앞 건설과 맨 앞 훈련만 진행 중이고, 같은 건물의 작업은 하나다
  for (const [id, t] of Object.entries<any>(s.tasks)) {
    const city: any = isObj(t) && typeof t.cityId === 'string' && Object.hasOwn(cities, t.cityId) ? cities[t.cityId] : null;
    const line = `${t?.cityId}:${t?.kind}`, active = !seen.has(line);
    const right = city && (t.kind === 'build'
      ? t.level <= maxLevel(t.buildingId) && t.level === (city.buildings[t.buildingId] ?? 0) + 1 && !seen.has(`${t.cityId}/${t.buildingId}`)
      : t.kind === 'train' && isUnit(t.unitId) && isInt(t.count) && t.count > 0 && isInt(t.population));
    if (!right || t.id !== id || !numbered('t', id) || !amounts(t.paid, isResource)
      || (active ? !isInt(t.startedAt) || !isInt(t.finishAt) || t.finishAt < t.startedAt : t.startedAt !== null || t.finishAt !== null)) {
      errors.push(`작업 "${id}"의 내용이 잘못됐습니다`);
      continue;
    }
    seen.add(line).add(`${t.cityId}/${t.buildingId}`);
  }

  // 영웅은 자기 세력의 도시에 있거나, 부대 하나를 이끈다
  if (!isObj(s.heroes) || !isObj(s.armies) || !Array.isArray(s.reports)) return [...errors, '영웅, 부대, 전투 기록이 없습니다'];
  const leading = Object.values<any>(s.armies).map(a => a?.heroId);
  for (const [id, h] of Object.entries<any>(s.heroes))
    if (!isObj(h) || h.id !== id || !content.heroes.some(d => d.id === id) || !hasFaction(h.ownerId) || !isInt(h.xp) || !isInt(h.level) || h.level < 1 || h.level > content.rules.heroMaxLevel
      || (h.cityId === null ? leading.filter(x => x === id).length !== 1 : typeof h.cityId !== 'string' || !Object.hasOwn(cities, h.cityId) || (cities[h.cityId] as any).ownerId !== h.ownerId))
      errors.push(`영웅 "${id}"의 내용이 잘못됐습니다`);
  for (const [id, a] of Object.entries<any>(s.armies)) {
    const hero: any = isObj(a) && typeof a.heroId === 'string' && Object.hasOwn(s.heroes, a.heroId) ? s.heroes[a.heroId] : null;
    if (!hero || a.id !== id || !numbered('a', id) || hero.ownerId !== a.ownerId || hero.cityId !== null || !amounts(a.troops, isUnit)
      || ![a.fromCityId, a.toCityId].every(c => typeof c === 'string' && Object.hasOwn(cities, c)) || a.fromCityId === a.toCityId
      || !isInt(a.departAt) || !isInt(a.arriveAt) || a.arriveAt < a.departAt) errors.push(`부대 "${id}"의 내용이 잘못됐습니다`);
  }
  for (const r of s.reports)
    if (!isObj(r) || typeof r.id !== 'string' || !isInt(r.tick) || !isInt(r.xp) || !isInt(r.levels) || typeof r.won !== 'boolean' || !content.heroes.some(h => h.id === r.heroId) || !Object.hasOwn(cities, String(r.cityId))
      || ![r.sent, r.left, r.enemy, r.enemyLeft].every(x => amounts(x, isUnit)) || !amounts(r.loot, isResource)
      || !Array.isArray(r.rounds) || !r.rounds.every(x => Array.isArray(x) && x.length === 2 && x.every(isInt))) errors.push('전투 기록이 잘못됐습니다');
  return errors;
}
