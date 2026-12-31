/* 게임 상태와 규칙. 화면, 실제 시계, Math.random을 쓰지 않는다. 상태는 execute, tick, runClosed로만 바뀐다 */
import { armyPower, resolveBattle, type Power, type Side } from './battle.ts';
import type { AgeDef, Amounts, Content, Effect, Requirement, Step } from './content.ts';
import { baseCap, classOf, gradeOf, heroPower, recruit, roleStat, startHeroes, type HeroState, type Recruit } from './hero.ts';

export const SCHEMA = 5;

/** techs: 배운 연구의 ID */
export interface FactionState { id: string; raceId: string; ageId: string; techs: string[] }
/** 영지 위의 건물 한 채. 레벨 0은 처음 짓는 중이다. x, y: 왼쪽 위 타일 */
export interface Placed { defId: string; level: number; x: number; y: number }
/** 월드맵의 자원지. cityId: 자원을 받는 도시. 주인은 그 도시의 주인이다 */
export interface SiteState { id: string; cityId: string | null; level: number; workers: number; troops: Amounts }
export interface CityState {
  id: string;
  name: string;
  ownerId: string | null;
  ageId: string; // 이 도시의 시대. 실제로 쓸 수 있는 시대는 cityAge가 정한다
  land: number; // 영지 한 변의 타일 수
  buildings: Record<string, Placed>; // 처음부터 있던 건물의 이름은 건물 ID, 새로 지은 것은 b1, b2…
  resources: Amounts;
  accrued: Amounts; // 1이 안 되는 생산량(1/3600 단위). 인구는 'population'
  population: number;
  troops: Amounts; // 주둔군. 병종 ID → 수
  tavern: { offers: Recruit[]; until: number } | null; // 선술집에 와 있는 영웅과 떠나는 시각
}
/** finishAt이 null이면 순서를 기다리는 중이다 */
interface TaskBase { id: string; cityId: string; startedAt: number | null; finishAt: number | null; paid: Amounts }
/** at: 도시 안의 건물 이름이나 자원지 ID */
export interface BuildTask extends TaskBase { kind: 'build'; buildingId: string; at: string; level: number }
/** population: 훈련하려고 뺀 인구 */
export interface TrainTask extends TaskBase { kind: 'train'; unitId: string; count: number; population: number }
export interface ResearchTask extends TaskBase { kind: 'research'; techId: string }
/** 나라가 새 시대를 여는 일. 나라마다 하나 */
export interface NationTask extends TaskBase { kind: 'nation'; ageId: string }
/** 도시 하나가 나라의 시대를 따라가는 일. 도시마다 하나 */
export interface AgeTask extends TaskBase { kind: 'age'; ageId: string }
export type Task = BuildTask | TrainTask | ResearchTask | NationTask | AgeTask;
/** 행군 중인 부대. fromId, toId는 도시나 자원지. 도착한 곳이 내 도시면 주둔하고, 남의 곳이면 공격한다 */
export interface ArmyState { id: string; ownerId: string; heroId: string; fromId: string; toId: string; troops: Amounts; departAt: number; arriveAt: number }
/** 공격자가 본 전투 기록. rounds: 라운드마다 남은 [공격군, 수비군] */
export interface Report {
  id: string; tick: number; ownerId: string; heroId: string; heroName: string; placeId: string; won: boolean;
  sent: Amounts; left: Amounts; enemy: Amounts; enemyLeft: Amounts; rounds: [number, number][]; xp: number; levels: number; loot: Amounts;
}
export interface GameState {
  schemaVersion: number;
  contentVersion: string;
  tick: number; // 게임 시간(초)
  rng: number; // 난수 상태
  nextId: number;
  scenarioId: string;
  playerFactionId: string;
  factions: Record<string, FactionState>;
  cities: Record<string, CityState>;
  sites: Record<string, SiteState>;
  tasks: Record<string, Task>; // 넣은 순서대로 진행한다
  heroes: Record<string, HeroState>;
  armies: Record<string, ArmyState>;
  reports: Report[]; // 최근 것이 앞. REPORTS_MAX개까지
}

export type Command =
  | { type: 'renameCity'; cityId: string; name: string }
  | { type: 'build'; cityId: string; buildingId: string; x: number; y: number } // 빈 타일에 새로 짓는다
  | { type: 'upgrade'; cityId: string; at: string } // 있는 건물을 올린다. 숲에서는 제재소를 처음 짓는 것도 이것이다
  | { type: 'moveBuilding'; cityId: string; at: string; x: number; y: number }
  | { type: 'expand'; cityId: string }
  | { type: 'workers'; cityId: string; siteId: string; count: number } // 인부를 이 수로 맞춘다
  | { type: 'train'; cityId: string; unitId: string; count: number }
  | { type: 'research'; cityId: string; techId: string }
  | { type: 'advance'; cityId: string; kind: 'nation' | 'age' }
  | { type: 'hire'; cityId: string; heroId: string }
  | { type: 'dismiss'; cityId: string; heroId: string }
  | { type: 'cancelTask'; taskId: string }
  | March;
export interface March { type: 'march'; fromCityId: string; toId: string; heroId: string; troops: Amounts }
export type Result = { ok: true } | { ok: false; reason: string };
const fail = (reason: string): Result => ({ ok: false, reason });
const own = <T>(map: Record<string, T>, id: string): T | undefined => Object.hasOwn(map, id) ? map[id] : undefined;

export const NAME_MAX = 12;
const REPORTS_MAX = 20;
const HOUR = 3600;

/** raceId: 플레이어가 고른 종족. 같은 종족이던 상대는 플레이어의 원래 종족을 대신 맡는다 */
export function newGame(content: Content, scenarioId: string, seed: number, raceId?: string): GameState {
  const s = content.scenarios.find(x => x.id === scenarioId);
  if (!s) throw new Error(`없는 시나리오: ${scenarioId}`);
  const usual = s.factions.find(f => f.id === s.playerFactionId)!.raceId, race = raceId ?? usual;
  return {
    schemaVersion: SCHEMA,
    contentVersion: content.version,
    tick: 0,
    rng: seed >>> 0,
    nextId: 1,
    scenarioId,
    playerFactionId: s.playerFactionId,
    factions: Object.fromEntries(s.factions.map(f => [f.id, { id: f.id, raceId: f.id === s.playerFactionId ? race : f.raceId === race ? usual : f.raceId, ageId: f.ageId, techs: [] }])),
    cities: Object.fromEntries(s.cities.map(c => [c.id, {
      id: c.id, name: c.name, ownerId: c.ownerId, ageId: c.ageId,
      land: content.rules.land,
      buildings: settle(content, Object.fromEntries(content.buildings.map(b => [b.id, b.startLevel]))),
      resources: Object.fromEntries(content.resources.map(r => [r.id, r.start])),
      accrued: {},
      population: content.rules.startPopulation,
      troops: { ...c.troops },
      tavern: null,
    }])),
    sites: Object.fromEntries(s.sites.map(x => [x.id, { id: x.id, cityId: x.cityId, level: x.level, workers: x.workers, troops: { ...x.troops } }])),
    tasks: {},
    heroes: Object.fromEntries(startHeroes(content, race).map(h => [h.id, { ...h, ownerId: s.playerFactionId, cityId: s.cities.find(c => c.ownerId === s.playerFactionId)!.id }])),
    armies: {},
    reports: [],
  };
}

// ---- 영지 ----

export const buildingDef = (content: Content, id: string) => content.buildings.find(b => b.id === id)!;
/** 이 건물을 여기에 놓을 수 있는지. except: 옮기는 중인 자기 자신 */
export function fits(content: Content, city: Pick<CityState, 'land' | 'buildings'>, size: number, x: number, y: number, except?: string): boolean {
  if (![x, y].every(n => Number.isSafeInteger(n) && n >= 0 && n + size <= city.land)) return false;
  return Object.entries(city.buildings).every(([id, b]) => {
    const s = buildingDef(content, b.defId).size;
    return id === except || x + size <= b.x || b.x + s <= x || y + size <= b.y || b.y + s <= y;
  });
}
/** 건물을 종류마다 한 채씩 알맞게 늘어놓는다. 큰 건물부터 뒤쪽에 놓아야 화면에서 다른 건물을 가리지 않는다 */
export function settle(content: Content, levels: Amounts): Record<string, Placed> {
  const city = { land: content.rules.land, buildings: {} as Record<string, Placed> };
  for (const b of content.buildings.filter(b => levels[b.id]).sort((a, b) => b.size - a.size)) {
    const { x, y } = Array.from({ length: city.land ** 2 }, (_, i) => ({ x: i % city.land, y: Math.floor(i / city.land) })).find(p => fits(content, city, b.size, p.x, p.y))!;
    city.buildings[b.id] = { defId: b.id, level: levels[b.id]!, x, y };
  }
  return city.buildings;
}

// ---- 읽기 ----

export const scenario = (state: GameState, content: Content) => content.scenarios.find(s => s.id === state.scenarioId)!;
export const siteDef = (state: GameState, content: Content, id: string) => scenario(state, content).sites.find(x => x.id === id)!;
export const siteKind = (state: GameState, content: Content, id: string) => { const { kindId } = siteDef(state, content, id); return content.siteKinds.find(k => k.id === kindId)!; };
/** 월드맵에만 짓는 건물인지 */
export const onSite = (content: Content, buildingId: string) => content.siteKinds.some(k => k.buildingId === buildingId);
export const citySites = (state: GameState, cityId: string) => Object.values(state.sites).filter(x => x.cityId === cityId);
export const placeName = (state: GameState, content: Content, id: string): string => own(state.cities, id)?.name ?? siteDef(state, content, id).name;
/** 도시나 자원지의 주인 */
export function ownerOf(state: GameState, id: string): string | null {
  const cityId = own(state.sites, id)?.cityId;
  return cityId === undefined ? state.cities[id]!.ownerId : cityId === null ? null : state.cities[cityId]!.ownerId;
}
/** 도시에 있는 이 종류의 건물 가운데 가장 높은 레벨 */
export const levelOf = (city: CityState, buildingId: string): number => Math.max(0, ...Object.values(city.buildings).filter(b => b.defId === buildingId).map(b => b.level));

/** 나라의 종족 특색과 배운 연구의 효과를 더한 값 */
export function nationStats(state: GameState, content: Content, factionId: string | null): Amounts {
  const sum: Amounts = {};
  if (factionId === null) return sum;
  const { raceId, techs } = state.factions[factionId]!;
  const include = (d: { effects: Effect[] }) => { for (const e of d.effects) sum[e.stat] = (sum[e.stat] ?? 0) + e.value; };
  include(content.races.find(r => r.id === raceId)!);
  if (techs.length) for (const x of content.techs) if (techs.includes(x.id)) include(x);
  return sum;
}

/** 도시의 건물과 자원지, 나라의 연구 효과를 모두 더하고, 생산에는 연구와 머무는 영웅의 %를 곱한 값 */
export function cityStats(state: GameState, content: Content, city: CityState): Amounts {
  const sum = nationStats(state, content, city.ownerId);
  const include = (buildingId: string, level: number) => { if (level) for (const e of buildingDef(content, buildingId).levels[level - 1]!.effects) sum[e.stat] = (sum[e.stat] ?? 0) + e.value; };
  for (const b of Object.values(city.buildings)) include(b.defId, b.level);
  for (const x of citySites(state, city.id)) {
    const kind = siteKind(state, content, x.id), stat = `produce:${kind.resourceId}`;
    if (kind.buildingId) include(kind.buildingId, x.level);
    else if (x.workers) sum[stat] = (sum[stat] ?? 0) + x.workers * kind.perWorker!;
  }
  let percent = 100;
  for (const h of cityHeroes(state, city.id)) {
    percent += roleStat(content, h, 'produce');
    sum.researchSpeed = (sum.researchSpeed ?? 0) + roleStat(content, h, 'research');
  }
  for (const r of content.resources) if (sum[`produce:${r.id}`]) sum[`produce:${r.id}`] = Math.floor(sum[`produce:${r.id}`]! * (percent + (sum[`boost:${r.id}`] ?? 0)) / 100);
  return sum;
}

export const cityHeroes = (state: GameState, cityId: string) => Object.values(state.heroes).filter(h => h.cityId === cityId);
/** 이 성의 자리를 차지하는 영웅의 수. 나가 있는 영웅은 돌아올 자리를, 오고 있는 영웅은 머물 자리를 맡아 둔다 */
export const housed = (state: GameState, cityId: string): number =>
  cityHeroes(state, cityId).length + Object.values(state.armies).filter(a => a.fromId === cityId || a.toId === cityId).length;
export const troopCap = (state: GameState, content: Content, hero: HeroState): number =>
  Math.floor(baseCap(content, hero) * (100 + (nationStats(state, content, hero.ownerId).troopCap ?? 0)) / 100);
export const xpNeeded = (content: Content, level: number): number => content.rules.heroXp * level;
export const headcount = (troops: Amounts): number => Object.values(troops).reduce((a, b) => a + b, 0);

export const cityTasks = <K extends Task['kind']>(state: GameState, cityId: string, kind: K) =>
  Object.values(state.tasks).filter((t): t is Extract<Task, { kind: K }> => t.cityId === cityId && t.kind === kind);

/** 화면과 알림에 쓰는 작업 이름 */
export function taskName(content: Content, t: Task): string {
  const age = (id: string) => `${content.ages.find(a => a.id === id)!.name} 시대`;
  switch (t.kind) {
    case 'build': return `${content.buildings.find(b => b.id === t.buildingId)!.name} Lv.${t.level}`;
    case 'train': return `${content.units.find(u => u.id === t.unitId)!.name} ${t.count}명`;
    case 'research': return `${content.techs.find(x => x.id === t.techId)!.name} 연구`;
    case 'nation': return `나라의 ${age(t.ageId)}`;
    case 'age': return `도시의 ${age(t.ageId)}`;
  }
}

const ageOf = (content: Content, id: string): AgeDef => content.ages.find(a => a.id === id)!;
/** 도시가 실제로 쓸 수 있는 시대. 나라보다 앞선 도시를 점령해도 나라가 따라잡을 때까지는 나라의 시대를 쓴다 */
export function cityAge(state: GameState, content: Content, city: CityState): AgeDef {
  const own = ageOf(content, city.ageId), nation = city.ownerId === null ? own : ageOf(content, state.factions[city.ownerId]!.ageId);
  return nation.order < own.order ? nation : own;
}
/** 바로 다음 시대. 마지막이면 undefined */
export const nextAge = (content: Content, id: string): AgeDef | undefined =>
  content.ages.filter(a => a.order > ageOf(content, id).order).sort((a, b) => a.order - b.order)[0];

export function meets(state: GameState, content: Content, city: CityState, r: Requirement): boolean {
  switch (r.type) {
    case 'building': return levelOf(city, r.id) >= r.level;
    case 'population': return city.population >= r.min;
    case 'age': return cityAge(state, content, city).order >= ageOf(content, r.id).order;
    case 'tech': return city.ownerId !== null && state.factions[city.ownerId]!.techs.includes(r.id);
  }
}

/** 도시의 속도 효과를 반영한 시간(초). seconds: 자료에 적힌 시간 */
export function taskTime(state: GameState, content: Content, city: CityState, kind: Task['kind'], seconds: number): number {
  const stat = { build: 'buildSpeed', train: 'trainSpeed', research: 'researchSpeed', nation: '', age: '' }[kind];
  return Math.ceil(seconds * 100 / (100 + (cityStats(state, content, city)[stat] ?? 0)));
}

/** 빈 타일에 이 건물을 새로 지을 수 없는 이유(자리는 따로 본다). 지을 수 있으면 null */
export function buildBlock(state: GameState, content: Content, city: CityState, buildingId: string): string | null {
  const def = buildingDef(content, buildingId);
  if (!def) return '없는 건물입니다';
  if (onSite(content, buildingId)) return '월드맵의 알맞은 곳에만 지을 수 있습니다';
  if (!def.many && Object.values(city.buildings).some(b => b.defId === buildingId)) return '한 도시에 하나만 지을 수 있습니다';
  return levelBlock(state, content, city, buildingId, 0);
}
/** 도시 안의 건물이나 이 도시의 자원지에 있는 것. 올릴 수 없는 곳이면 undefined */
export function standing(state: GameState, content: Content, city: CityState, at: string): { defId: string; level: number } | undefined {
  const site = own(state.sites, at), defId = site?.cityId === city.id ? siteKind(state, content, at).buildingId : undefined;
  return defId ? { defId, level: site!.level } : own(city.buildings, at);
}
/** 있는 건물을 한 레벨 올릴 수 없는 이유. 올릴 수 있으면 null */
export function upgradeBlock(state: GameState, content: Content, city: CityState, at: string): string | null {
  const b = standing(state, content, city, at);
  if (!b) return '없는 건물입니다';
  if (cityTasks(state, city.id, 'build').some(t => t.at === at)) return '이미 건설 중이거나 순서를 기다리고 있습니다';
  return levelBlock(state, content, city, b.defId, b.level);
}
function levelBlock(state: GameState, content: Content, city: CityState, buildingId: string, level: number): string | null {
  const next = buildingDef(content, buildingId).levels[level];
  if (!next) return '최고 레벨입니다';
  if (cityTasks(state, city.id, 'build').length >= content.rules.buildQueue) return '건설 대기열이 가득 찼습니다';
  return stepBlock(state, content, city, next);
}
/** 영지를 한 번 넓히는 값. 다 넓혔으면 undefined */
export const landPrice = (content: Content, city: CityState): Amounts | undefined => content.rules.landPrices[city.land - content.rules.land];
const stepBlock = (state: GameState, content: Content, city: CityState, step: Step): string | null =>
  step.requires.every(r => meets(state, content, city, r)) ? shortage(content, city, step.cost) : '필요한 조건을 채우지 못했습니다';
function shortage(content: Content, city: CityState, cost: Amounts): string | null {
  const short = content.resources.filter(r => (city.resources[r.id] ?? 0) < (cost[r.id] ?? 0));
  return short.length ? `자원이 부족합니다: ${short.map(r => r.name).join(', ')}` : null;
}

/** 이 나라의 모든 도시에서 하고 있는 작업 */
export const nationTasks = <K extends Task['kind']>(state: GameState, factionId: string | null, kind: K) =>
  Object.values(state.tasks).filter((t): t is Extract<Task, { kind: K }> => t.kind === kind && state.cities[t.cityId]!.ownerId === factionId);

/** 지금 연구할 수 없는 이유. 할 수 있으면 null */
export function researchBlock(state: GameState, content: Content, city: CityState, techId: string): string | null {
  const def = content.techs.find(x => x.id === techId);
  if (!def) return '없는 연구입니다';
  if (meets(state, content, city, { type: 'tech', id: techId })) return '이미 배운 연구입니다';
  if (nationTasks(state, city.ownerId, 'research').some(t => t.techId === techId)) return '이미 연구 중이거나 순서를 기다리고 있습니다';
  if (!meets(state, content, city, { type: 'age', id: def.ageId })) return `${ageOf(content, def.ageId).name} 시대의 도시에서 배울 수 있습니다`;
  if (cityTasks(state, city.id, 'research').length >= content.rules.researchQueue) return '연구 대기열이 가득 찼습니다';
  return stepBlock(state, content, city, def);
}

/** 나라('nation')나 도시('age')가 지금 다음 시대로 갈 수 없는 이유. 갈 수 있으면 null */
export function advanceBlock(state: GameState, content: Content, city: CityState, kind: 'nation' | 'age'): string | null {
  if (city.ownerId === null) return '주인이 없는 도시입니다';
  const nation = state.factions[city.ownerId]!.ageId;
  const next = nextAge(content, kind === 'nation' ? nation : city.ageId);
  if (!next) return '지금 만들어진 마지막 시대입니다';
  if (kind === 'nation' ? nationTasks(state, city.ownerId, 'nation').length : cityTasks(state, city.id, 'age').length) return '이미 발전하고 있습니다';
  if (kind === 'age' && next.order > ageOf(content, nation).order) return `나라가 먼저 ${next.name} 시대를 열어야 합니다`;
  return stepBlock(state, content, city, kind === 'nation' ? next.nation! : next.city!);
}

const times = (cost: Amounts, n: number): Amounts => Object.fromEntries(Object.entries(cost).map(([id, v]) => [id, v * n]));

/** 지금 훈련할 수 없는 이유. 할 수 있으면 null */
export function trainBlock(state: GameState, content: Content, city: CityState, unitId: string, count: number): string | null {
  const def = content.units.find(u => u.id === unitId);
  if (!def) return '없는 병종입니다';
  if (!Number.isSafeInteger(count) || count < 1) return '훈련할 수를 정해 주세요';
  if (!meets(state, content, city, { type: 'age', id: def.ageId })) return '아직 훈련할 수 없는 시대입니다';
  if (cityTasks(state, city.id, 'train').length >= content.rules.trainQueue) return '훈련 대기열이 가득 찼습니다';
  if (city.population < def.population * count) return '인구가 부족합니다';
  return shortage(content, city, times(def.cost, count));
}

/** 도시에서 다른 곳까지 가는 시간(초). 가장 느린 병종에 맞추고 종족과 영웅의 행군 속도를 더한다 */
export function marchTime(state: GameState, content: Content, m: Pick<March, 'fromCityId' | 'toId' | 'troops'> & { heroId?: string }): number {
  const hero = m.heroId === undefined ? undefined : own(state.heroes, m.heroId);
  const { cities, sites } = scenario(state, content), spot = (id: string): { x: number; y: number } => [...cities, ...sites].find(c => c.id === id)!;
  const a = spot(m.fromCityId), b = spot(m.toId);
  const speed = Math.min(...content.units.filter(u => m.troops[u.id]).map(u => u.speed)) * (100 + (nationStats(state, content, ownerOf(state, m.fromCityId)).marchSpeed ?? 0) + (hero ? roleStat(content, hero, 'march') : 0)) / 100;
  return Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * 60 / speed));
}

/** 지금 출정할 수 없는 이유. 할 수 있으면 null */
export function marchBlock(state: GameState, content: Content, actorId: string, m: March): string | null {
  const from = own(state.cities, m.fromCityId), hero = own(state.heroes, m.heroId);
  if (!from || !(own(state.cities, m.toId) || own(state.sites, m.toId)) || m.fromCityId === m.toId) return '갈 수 없는 곳입니다';
  if (from.ownerId !== actorId) return '내 도시가 아닙니다';
  if (own(state.sites, m.toId) && ownerOf(state, m.toId) === actorId) return '이미 차지한 곳입니다';
  if (!hero || hero.ownerId !== actorId || hero.cityId !== from.id) return '이 도시에 있는 영웅을 골라 주세요';
  for (const [id, n] of Object.entries(m.troops))
    if (!content.units.some(u => u.id === id) || !Number.isSafeInteger(n) || n < 0 || n > (from.troops[id] ?? 0)) return '병력이 부족합니다';
  if (own(state.cities, m.toId)?.ownerId === actorId && housed(state, m.toId) >= content.rules.heroesPerCity) return `그 성에는 영웅의 자리가 없습니다(${content.rules.heroesPerCity}명)`;
  const total = headcount(m.troops);
  if (!total) return '데려갈 병력을 정해 주세요';
  if (total > troopCap(state, content, hero)) return `이 영웅은 ${troopCap(state, content, hero)}명까지 이끌 수 있습니다`;
  return null;
}

/** 이 부대가 이곳을 칠 때의 양쪽 전력. 성벽의 도움은 성에만 있고, 성은 방어가 가장 강한 영웅이 지킨다 */
function sides(state: GameState, content: Content, hero: HeroState, troops: Amounts, placeId: string): [Side, Side] {
  const city = own(state.cities, placeId);
  const side = (troops: Amounts, factionId: string | null, h: HeroState | undefined, wall: boolean): Side => {
    const x = nationStats(state, content, factionId);
    if (h) for (const e of classOf(content, h).effects) x[e.stat] = (x[e.stat] ?? 0) + e.value;
    const n = (stat: string) => x[stat] ?? 0;
    return {
      troops, attack: n('attack'), defense: n('defense') + (wall ? content.rules.cityDefense + n('cityDefense') : 0),
      rows: { front: { attack: n('front:attack'), defense: n('front:defense') }, back: { attack: n('back:attack'), defense: n('back:defense') } },
      ...(h && { hero: { ...heroPower(content, h), ratio: content.rules.heroRatio } }),
    };
  };
  const guard = city && cityHeroes(state, city.id).sort((a, b) => heroPower(content, b).defense - heroPower(content, a).defense)[0];
  return [side(troops, hero.ownerId, hero, false), side((city ?? state.sites[placeId]!).troops, ownerOf(state, placeId), guard, !!city)];
}
/** 화면에 보여 줄 양쪽의 전투력 */
export const powers = (state: GameState, content: Content, m: March) => sides(state, content, state.heroes[m.heroId]!, m.troops, m.toId).map(s => armyPower(content.units, s)) as [Power, Power];
/** 난수를 바꿔 가며 미리 싸워 본 승률(0~1). 게임의 난수는 쓰지 않는다 */
export function winChance(state: GameState, content: Content, m: March): number {
  const [a, d] = sides(state, content, state.heroes[m.heroId]!, m.troops, m.toId);
  let won = 0;
  for (let i = 1; i <= 20; i++) if (resolveBattle(content.units, a, d, content.rules.retreat, i * 7919).won) won++;
  return won / 20;
}

// ---- 시간 ----

/** 이 도시에서 보낸 인부. 인구 한도에 함께 센다 */
export const workers = (state: GameState, cityId: string): number => citySites(state, cityId).reduce((n, x) => n + x.workers, 0);

function produce(state: GameState, content: Content, city: CityState) {
  const stats = cityStats(state, content, city);
  // 한도를 넘게 가진 것은 줄이지 않고 더 쌓이지만 않게 한다
  const grow = (key: string, have: number, rate: number, cap: number): number => {
    if (have >= cap) { delete city.accrued[key]; return have; }
    const total = (city.accrued[key] ?? 0) + rate;
    city.accrued[key] = total % HOUR;
    return Math.min(cap, have + Math.floor(total / HOUR));
  };
  for (const r of content.resources) {
    const rate = stats[`produce:${r.id}`];
    if (rate) city.resources[r.id] = grow(r.id, city.resources[r.id] ?? 0, rate, stats.store ?? 0);
  }
  if (stats.popGrow) city.population = grow('population', city.population, stats.popGrow, Math.max(0, (stats.popCap ?? 0) - workers(state, city.id)));
}

/** 도시에 같은 종류로 진행 중인 작업이 없으면 다음 것을 시작한다. 종류가 다르면 함께 진행한다 */
function startNext(state: GameState, content: Content, cityId: string, kind: Task['kind']) {
  const first: Task | undefined = cityTasks(state, cityId, kind)[0];
  if (!first || first.finishAt !== null) return;
  first.startedAt = state.tick;
  first.finishAt = state.tick + taskTime(state, content, state.cities[cityId]!, kind, baseTime(content, first));
}
function baseTime(content: Content, t: Task): number {
  switch (t.kind) {
    case 'build': return content.buildings.find(b => b.id === t.buildingId)!.levels[t.level - 1]!.time;
    case 'train': return content.units.find(u => u.id === t.unitId)!.time * t.count;
    case 'research': return content.techs.find(x => x.id === t.techId)!.time;
    case 'nation': return ageOf(content, t.ageId).nation!.time;
    case 'age': return ageOf(content, t.ageId).city!.time;
  }
}

function add(to: Amounts, more: Amounts) { for (const [id, n] of Object.entries(more)) if (n) to[id] = (to[id] ?? 0) + n; }

function finishTasks(state: GameState, content: Content) {
  for (const t of Object.values(state.tasks)) {
    if (t.finishAt === null || t.finishAt > state.tick) continue;
    delete state.tasks[t.id];
    const city = state.cities[t.cityId]!;
    switch (t.kind) {
      case 'build': (own(state.sites, t.at) ?? city.buildings[t.at]!).level = t.level; break;
      case 'train': add(city.troops, { [t.unitId]: t.count }); break;
      case 'research': state.factions[city.ownerId!]!.techs.push(t.techId); break;
      case 'nation': state.factions[city.ownerId!]!.ageId = t.ageId; break;
      case 'age': city.ageId = t.ageId; break;
    }
    startNext(state, content, t.cityId, t.kind);
  }
}

function arrive(state: GameState, content: Content, army: ArmyState) {
  const city = own(state.cities, army.toId), place = city ?? state.sites[army.toId]!, hero = state.heroes[army.heroId]!;
  delete state.armies[army.id];
  const goBack = (troops: Amounts) => { state.armies[army.id] = { ...army, fromId: army.toId, toId: army.fromId, troops, departAt: state.tick, arriveAt: state.tick * 2 - army.departAt }; };
  if (ownerOf(state, army.toId) === army.ownerId) {
    // 가는 동안 성을 차지해 자리가 다 찼으면 떠난 곳으로 돌아간다
    if (!city || housed(state, city.id) >= content.rules.heroesPerCity) return goBack(army.troops);
    add(city.troops, army.troops);
    hero.cityId = city.id;
    return;
  }
  const enemy = { ...place.troops };
  const b = resolveBattle(content.units, ...sides(state, content, hero, army.troops, army.toId), content.rules.retreat, state.rng);
  state.rng = b.rng;
  const xp = headcount(enemy) - headcount(b.defender); // 쓰러뜨린 적 1명에 1
  const levels = gainXp(content, hero, xp);
  revive(state, content, army.ownerId, army.troops, b.attacker, hero);
  if (!b.won) revive(state, content, ownerOf(state, army.toId), enemy, b.defender);
  place.troops = { ...b.defender };
  if (b.won && city) capture(state, content, army, b.attacker);
  else {
    if (b.won) seize(state, content, army);
    goBack(b.attacker);
  }
  state.reports.unshift({
    id: `r${state.nextId++}`, tick: state.tick, ownerId: army.ownerId, heroId: hero.id, heroName: hero.name, placeId: army.toId, won: b.won,
    sent: army.troops, left: { ...b.attacker }, enemy, enemyLeft: { ...b.defender }, rounds: b.rounds, xp, levels, loot: b.won && city ? { ...city.resources } : {},
  });
  state.reports.splice(REPORTS_MAX);
}

/** 자원지에서 주인이 손을 뗀다. 건물은 무너지고 짓던 것은 사라지며 인부는 도시로 돌아간다 */
function release(state: GameState, site: SiteState) {
  if (site.cityId !== null) state.cities[site.cityId]!.population += site.workers;
  for (const t of Object.values(state.tasks)) if (t.kind === 'build' && t.at === site.id) delete state.tasks[t.id];
  Object.assign(site, { cityId: null, level: 0, workers: 0 });
}
/** 자원지를 빼앗는다. 출발한 도시가 자원을 받고, 제재소는 다시 지어야 한다. 부대는 돌아간다.
    shortcut: 자원지에 수비군을 남길 수 없다. AI가 빼앗으러 오는 5단계 전에 더한다 */
function seize(state: GameState, content: Content, army: ArmyState) {
  const site = state.sites[army.toId]!, before = site.cityId;
  release(state, site);
  site.cityId = state.cities[army.fromId]!.ownerId === army.ownerId ? army.fromId : Object.values(state.cities).find(c => c.ownerId === army.ownerId)?.id ?? null;
  if (before !== null) startNext(state, content, before, 'build');
}

/** 종족과 영웅의 힘으로 전사자 일부가 돌아온다. 싸움에서 이기고 지는 것은 바뀌지 않는다 */
function revive(state: GameState, content: Content, factionId: string | null, before: Amounts, after: Amounts, hero?: HeroState) {
  const percent = (nationStats(state, content, factionId).revive ?? 0) + (hero ? classOf(content, hero).effects.find(e => e.stat === 'revive')?.value ?? 0 : 0);
  if (percent) for (const [id, n] of Object.entries(before)) add(after, { [id]: Math.floor((n - (after[id] ?? 0)) * percent / 100) });
}

/** 오른 레벨 수를 돌려준다 */
function gainXp(content: Content, hero: HeroState, xp: number): number {
  const before = hero.level;
  hero.xp += xp;
  while (hero.level < content.rules.heroMaxLevel && hero.xp >= xpNeeded(content, hero.level)) hero.xp -= xpNeeded(content, hero.level++);
  if (hero.level >= content.rules.heroMaxLevel) hero.xp = 0;
  return hero.level - before;
}

/** 건물과 도시의 시대는 그대로, 작업은 취소, 자원은 일부만 넘겨받는다. 딸린 자원지는 주인 없는 땅이 되고 수비군은 흩어진다. 배운 연구는 이전 나라에 남는다.
    shortcut: 뺏긴 쪽의 영웅과 행군 중인 부대는 처리하지 않는다. 플레이어의 성이 공격받는 5단계 전에 더한다 */
function capture(state: GameState, content: Content, army: ArmyState, troops: Amounts) {
  const city = state.cities[army.toId]!;
  for (const t of Object.values(state.tasks)) if (t.cityId === city.id) {
    delete state.tasks[t.id];
    add(city.resources, t.paid);
    if (t.kind === 'train') city.population += t.population;
    else if (t.kind === 'build') clear(city, t);
  }
  for (const site of citySites(state, city.id)) { release(state, site); site.troops = {}; }
  for (const [id, n] of Object.entries(city.resources)) city.resources[id] = Math.floor(n * content.rules.captureKeep);
  city.ownerId = army.ownerId;
  city.tavern = null; // 새 주인의 종족에 맞는 영웅이 온다
  city.troops = { ...troops };
  state.heroes[army.heroId]!.cityId = city.id;
}

/** 처음 짓다가 그만둔 건물의 자리를 비운다 */
function clear(city: CityState, t: BuildTask) { if (own(city.buildings, t.at)?.level === 0) delete city.buildings[t.at]; }

/** 선술집에 새 영웅들을 들인다. 때가 되지 않았으면 그대로다 */
function visit(state: GameState, content: Content) {
  for (const city of Object.values(state.cities)) {
    if (city.ownerId === null || (city.tavern && city.tavern.until > state.tick) || !levelOf(city, 'tavern')) continue;
    const luck = cityStats(state, content, city).heroLuck ?? 0, offers: Recruit[] = [];
    while (offers.length < content.rules.tavernOffers) {
      const taken = [...offers, ...Object.values(state.heroes)].map(h => h.name);
      const [hero, rng] = recruit(content, state.factions[city.ownerId]!.raceId, luck, `h${state.nextId++}`, taken, state.rng);
      state.rng = rng;
      offers.push(hero);
    }
    // 오래 꺼 두었어도 처음 정한 간격을 지킨다
    const { tavernSeconds } = content.rules, due = city.tavern?.until ?? state.tick;
    city.tavern = { offers, until: due + (Math.floor((state.tick - due) / tavernSeconds) + 1) * tavernSeconds };
  }
}

/** 전쟁을 뺀 1초. 앱을 꺼 둔 동안에는 이것만 돌린다 */
function peace(state: GameState, content: Content) {
  state.tick++;
  for (const city of Object.values(state.cities)) produce(state, content, city);
  finishTasks(state, content);
  visit(state, content);
}

/** 게임 시간을 1초 보낸다 */
export function tick(state: GameState, content: Content): void {
  peace(state, content);
  // 먼저 도착한 부대의 전투와 점령을 끝까지 마친 뒤 다음 부대로 간다
  for (const a of Object.values(state.armies)) if (a.arriveAt <= state.tick) arrive(state, content, a);
  // 다음 단계에서 이 뒤에 더한다: AI → 목표 달성 확인
}

/** 앱을 꺼 둔 시간을 한꺼번에 보낸다. 자원과 인구는 정해진 시간까지만 쌓이고, 작업은 끝까지 진행하고, 행군은 멈춘다 */
export function runClosed(state: GameState, content: Content, seconds: number): void {
  const end = state.tick + seconds;
  for (let i = Math.min(seconds, content.rules.closedSeconds); i > 0; i--) peace(state, content);
  for (;;) {
    const next = Math.min(...Object.values(state.tasks).map(t => t.finishAt ?? Infinity));
    if (next > end) break;
    state.tick = next;
    finishTasks(state, content);
  }
  state.tick = end;
  visit(state, content);
  for (const a of Object.values(state.armies)) { a.departAt += seconds; a.arriveAt += seconds; }
}

// ---- 명령 ----

/** 명령 하나를 실행한다. 실패하면 상태를 전혀 바꾸지 않고 이유를 돌려준다. 플레이어와 AI가 함께 쓴다 */
export function execute(state: GameState, content: Content, actorId: string, cmd: Command): Result {
  const task = cmd.type === 'cancelTask' ? own(state.tasks, cmd.taskId) : undefined;
  if (cmd.type === 'cancelTask' && !task) return fail('이미 끝났거나 없는 작업입니다');
  const city = own(state.cities, cmd.type === 'cancelTask' ? task!.cityId : cmd.type === 'march' ? cmd.fromCityId : cmd.cityId);
  if (!city) return fail('없는 도시입니다');
  if (city.ownerId !== actorId) return fail('내 도시가 아닙니다');

  /** 비용을 내고 대기열에 넣는다 */
  const order = (task: { kind: 'build'; buildingId: string; at: string; level: number } | { kind: 'train'; unitId: string; count: number; population: number }
    | { kind: 'research'; techId: string } | { kind: 'nation' | 'age'; ageId: string }, cost: Amounts): Result => {
    add(city.resources, times(cost, -1));
    const id = `t${state.nextId++}`;
    state.tasks[id] = { id, cityId: city.id, startedAt: null, finishAt: null, paid: { ...cost }, ...task } as Task;
    startNext(state, content, city.id, task.kind);
    return { ok: true };
  };

  switch (cmd.type) {
    case 'renameCity': {
      const name = cmd.name.trim();
      if (!name) return fail('이름을 입력해 주세요');
      if ([...name].length > NAME_MAX) return fail(`이름은 ${NAME_MAX}자까지 쓸 수 있습니다`);
      city.name = name;
      return { ok: true };
    }
    case 'build': {
      const block = buildBlock(state, content, city, cmd.buildingId);
      if (block) return fail(block);
      const def = buildingDef(content, cmd.buildingId);
      if (!fits(content, city, def.size, cmd.x, cmd.y)) return fail('여기에는 지을 수 없습니다');
      const at = `b${state.nextId++}`;
      city.buildings[at] = { defId: def.id, level: 0, x: cmd.x, y: cmd.y };
      return order({ kind: 'build', buildingId: def.id, at, level: 1 }, def.levels[0]!.cost);
    }
    case 'upgrade': {
      const block = upgradeBlock(state, content, city, cmd.at);
      if (block) return fail(block);
      const { defId, level } = standing(state, content, city, cmd.at)!;
      return order({ kind: 'build', buildingId: defId, at: cmd.at, level: level + 1 }, buildingDef(content, defId).levels[level]!.cost);
    }
    case 'moveBuilding': {
      const b = own(city.buildings, cmd.at);
      if (!b) return fail('없는 건물입니다');
      if (!fits(content, city, buildingDef(content, b.defId).size, cmd.x, cmd.y, cmd.at)) return fail('여기로는 옮길 수 없습니다');
      Object.assign(b, { x: cmd.x, y: cmd.y });
      return { ok: true };
    }
    case 'expand': {
      const price = landPrice(content, city);
      if (!price) return fail('영지를 끝까지 넓혔습니다');
      const block = shortage(content, city, price);
      if (block) return fail(block);
      add(city.resources, times(price, -1));
      city.land++;
      return { ok: true };
    }
    case 'workers': {
      const site = own(state.sites, cmd.siteId);
      if (!site || site.cityId !== city.id) return fail('이 도시의 자원지가 아닙니다');
      if (siteKind(state, content, site.id).buildingId) return fail('인부를 넣는 곳이 아닙니다');
      if (!Number.isSafeInteger(cmd.count) || cmd.count < 0 || cmd.count > siteDef(state, content, site.id).maxWorkers) return fail('넣을 수 있는 인부의 수를 넘었습니다');
      if (cmd.count - site.workers > city.population) return fail('인구가 부족합니다');
      city.population -= cmd.count - site.workers;
      site.workers = cmd.count;
      return { ok: true };
    }
    case 'research': {
      const block = researchBlock(state, content, city, cmd.techId);
      return block ? fail(block) : order({ kind: 'research', techId: cmd.techId }, content.techs.find(x => x.id === cmd.techId)!.cost);
    }
    case 'advance': {
      const block = advanceBlock(state, content, city, cmd.kind);
      if (block) return fail(block);
      const next = nextAge(content, cmd.kind === 'nation' ? state.factions[actorId]!.ageId : city.ageId)!;
      return order({ kind: cmd.kind, ageId: next.id }, (cmd.kind === 'nation' ? next.nation! : next.city!).cost);
    }
    case 'train': {
      const block = trainBlock(state, content, city, cmd.unitId, cmd.count);
      if (block) return fail(block);
      const def = content.units.find(u => u.id === cmd.unitId)!;
      const population = def.population * cmd.count;
      city.population -= population;
      return order({ kind: 'train', unitId: def.id, count: cmd.count, population }, times(def.cost, cmd.count));
    }
    case 'march': {
      const block = marchBlock(state, content, actorId, cmd);
      if (block) return fail(block);
      const troops = Object.fromEntries(Object.entries(cmd.troops).filter(([, n]) => n));
      add(city.troops, times(troops, -1));
      for (const [id, n] of Object.entries(city.troops)) if (!n) delete city.troops[id];
      const id = `a${state.nextId++}`;
      state.armies[id] = { id, ownerId: actorId, heroId: cmd.heroId, fromId: city.id, toId: cmd.toId, troops, departAt: state.tick, arriveAt: state.tick + marchTime(state, content, cmd) };
      state.heroes[cmd.heroId]!.cityId = null;
      return { ok: true };
    }
    case 'hire': {
      const hero = city.tavern?.offers.find(h => h.id === cmd.heroId);
      if (!hero) return fail('이미 떠난 영웅입니다');
      const { cost } = gradeOf(content, hero), block = housed(state, city.id) >= content.rules.heroesPerCity ? `한 성에는 영웅을 ${content.rules.heroesPerCity}명까지 둘 수 있습니다` : shortage(content, city, cost);
      if (block) return fail(block);
      add(city.resources, times(cost, -1));
      city.tavern!.offers = city.tavern!.offers.filter(h => h !== hero);
      state.heroes[hero.id] = { ...hero, ownerId: actorId, cityId: city.id };
      return { ok: true };
    }
    case 'dismiss': {
      const hero = own(state.heroes, cmd.heroId);
      if (!hero || hero.cityId !== city.id) return fail('이 성에 있는 영웅이 아닙니다');
      if (Object.values(state.heroes).filter(h => h.ownerId === actorId).length < 2) return fail('마지막 영웅은 내보낼 수 없습니다');
      delete state.heroes[hero.id];
      return { ok: true };
    }
    case 'cancelTask': {
      const t = task!;
      const ratio = t.finishAt === null ? 1 : content.rules.refundStarted;
      for (const [id, n] of Object.entries(t.paid)) city.resources[id] = (city.resources[id] ?? 0) + Math.floor(n * ratio);
      if (t.kind === 'train') city.population += t.population;
      else if (t.kind === 'build') clear(city, t);
      delete state.tasks[t.id];
      startNext(state, content, city.id, t.kind);
      return { ok: true };
    }
  }
}
