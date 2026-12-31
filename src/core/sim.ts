/* 게임 상태와 규칙. 화면, 실제 시계, Math.random을 쓰지 않는다. 상태는 execute, tick, runClosed로만 바뀐다 */
import { resolveBattle, type Side } from './battle.ts';
import type { Amounts, BuildingLevel, Content, Growth, HeroStat, Requirement } from './content.ts';

export const SCHEMA = 3;

export interface FactionState { id: string; ageId: string }
export interface CityState {
  id: string;
  name: string;
  ownerId: string | null;
  ageId: string;
  buildings: Record<string, number>; // 건물 ID → 레벨. 없으면 0
  resources: Amounts;
  accrued: Amounts; // 1이 안 되는 생산량(1/3600 단위). 인구는 'population'
  population: number;
  troops: Amounts; // 주둔군. 병종 ID → 수
}
/** finishAt이 null이면 순서를 기다리는 중이다 */
interface TaskBase { id: string; cityId: string; startedAt: number | null; finishAt: number | null; paid: Amounts }
export interface BuildTask extends TaskBase { kind: 'build'; buildingId: string; level: number }
/** population: 훈련하려고 뺀 인구 */
export interface TrainTask extends TaskBase { kind: 'train'; unitId: string; count: number; population: number }
export type Task = BuildTask | TrainTask;
/** 영웅은 세상에 한 명씩이라 ID가 자료의 ID와 같다. cityId가 null이면 부대를 이끌고 있다 */
export interface HeroState { id: string; ownerId: string; level: number; xp: number; cityId: string | null }
/** 행군 중인 부대. 도착한 곳이 내 도시면 주둔하고, 아니면 공격한다 */
export interface ArmyState { id: string; ownerId: string; heroId: string; fromCityId: string; toCityId: string; troops: Amounts; departAt: number; arriveAt: number }
/** 공격자가 본 전투 기록. rounds: 라운드마다 남은 [공격군, 수비군] */
export interface Report {
  id: string; tick: number; ownerId: string; heroId: string; cityId: string; won: boolean;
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
  tasks: Record<string, Task>; // 넣은 순서대로 진행한다
  heroes: Record<string, HeroState>;
  armies: Record<string, ArmyState>;
  reports: Report[]; // 최근 것이 앞. REPORTS_MAX개까지
}

export type Command =
  | { type: 'renameCity'; cityId: string; name: string }
  | { type: 'build'; cityId: string; buildingId: string }
  | { type: 'train'; cityId: string; unitId: string; count: number }
  | { type: 'cancelTask'; taskId: string }
  | March;
export interface March { type: 'march'; fromCityId: string; toCityId: string; heroId: string; troops: Amounts }
export type Result = { ok: true } | { ok: false; reason: string };
const fail = (reason: string): Result => ({ ok: false, reason });
const own = <T>(map: Record<string, T>, id: string): T | undefined => Object.hasOwn(map, id) ? map[id] : undefined;

export const NAME_MAX = 12;
const REPORTS_MAX = 20;
const HOUR = 3600;

export function newGame(content: Content, scenarioId: string, seed: number): GameState {
  const s = content.scenarios.find(x => x.id === scenarioId);
  if (!s) throw new Error(`없는 시나리오: ${scenarioId}`);
  return {
    schemaVersion: SCHEMA,
    contentVersion: content.version,
    tick: 0,
    rng: seed >>> 0,
    nextId: 1,
    scenarioId,
    playerFactionId: s.playerFactionId,
    factions: Object.fromEntries(s.factions.map(f => [f.id, { id: f.id, ageId: f.ageId }])),
    cities: Object.fromEntries(s.cities.map(c => [c.id, {
      id: c.id, name: c.name, ownerId: c.ownerId, ageId: c.ageId,
      buildings: Object.fromEntries(content.buildings.filter(b => b.startLevel).map(b => [b.id, b.startLevel])),
      resources: Object.fromEntries(content.resources.map(r => [r.id, r.start])),
      accrued: {},
      population: content.rules.startPopulation,
      troops: { ...c.troops },
    }])),
    tasks: {},
    heroes: Object.fromEntries(s.heroes.map(h => [h.id, { id: h.id, ownerId: s.cities.find(c => c.id === h.cityId)!.ownerId!, level: 1, xp: 0, cityId: h.cityId }])),
    armies: {},
    reports: [],
  };
}

// ---- 읽기 ----

/** 도시의 건물 효과를 모두 더하고, 머무는 영웅의 생산 효과를 곱한 값 */
export function cityStats(state: GameState, content: Content, city: CityState): Amounts {
  const sum: Amounts = {};
  for (const b of content.buildings) {
    const level = city.buildings[b.id] ?? 0;
    if (level) for (const e of b.levels[level - 1]!.effects) sum[e.stat] = (sum[e.stat] ?? 0) + e.value;
  }
  let percent = 100;
  for (const h of Object.values(state.heroes)) if (h.cityId === city.id) percent += heroStat(content, h, 'produce');
  for (const r of content.resources) if (sum[`produce:${r.id}`]) sum[`produce:${r.id}`] = Math.floor(sum[`produce:${r.id}`]! * percent / 100);
  return sum;
}

const heroDef = (content: Content, hero: HeroState) => content.heroes.find(h => h.id === hero.id)!;
const grown = (g: Growth | undefined, level: number) => g ? g.base + g.perLevel * (level - 1) : 0;
export const heroStat = (content: Content, hero: HeroState, stat: HeroStat): number => grown(heroDef(content, hero).effects[stat], hero.level);
export const troopCap = (content: Content, hero: HeroState): number => grown(heroDef(content, hero).troopCap, hero.level);
export const xpNeeded = (content: Content, level: number): number => content.rules.heroXp * level;
export const headcount = (troops: Amounts): number => Object.values(troops).reduce((a, b) => a + b, 0);

export const cityTasks = <K extends Task['kind']>(state: GameState, cityId: string, kind: K) =>
  Object.values(state.tasks).filter((t): t is Extract<Task, { kind: K }> => t.cityId === cityId && t.kind === kind);

export function meets(content: Content, city: CityState, r: Requirement): boolean {
  switch (r.type) {
    case 'building': return (city.buildings[r.id] ?? 0) >= r.level;
    case 'population': return city.population >= r.min;
    case 'age': {
      const order = (id: string) => content.ages.find(a => a.id === id)!.order;
      return order(city.ageId) >= order(r.id);
    }
  }
}

export const buildTime = (state: GameState, content: Content, city: CityState, level: BuildingLevel): number =>
  Math.ceil(level.time * 100 / (100 + (cityStats(state, content, city).buildSpeed ?? 0)));

/** 지금 이 건물을 올릴 수 없는 이유. 올릴 수 있으면 null */
export function buildBlock(state: GameState, content: Content, city: CityState, buildingId: string): string | null {
  const def = content.buildings.find(b => b.id === buildingId);
  if (!def) return '없는 건물입니다';
  const next = def.levels[city.buildings[buildingId] ?? 0];
  if (!next) return '최고 레벨입니다';
  const queue = cityTasks(state, city.id, 'build');
  if (queue.some(t => t.buildingId === buildingId)) return '이미 건설 중이거나 순서를 기다리고 있습니다';
  if (queue.length >= content.rules.buildQueue) return '건설 대기열이 가득 찼습니다';
  if (!next.requires.every(r => meets(content, city, r))) return '필요한 조건을 채우지 못했습니다';
  return shortage(content, city, next.cost);
}
function shortage(content: Content, city: CityState, cost: Amounts): string | null {
  const short = content.resources.filter(r => (city.resources[r.id] ?? 0) < (cost[r.id] ?? 0));
  return short.length ? `자원이 부족합니다: ${short.map(r => r.name).join(', ')}` : null;
}

const times = (cost: Amounts, n: number): Amounts => Object.fromEntries(Object.entries(cost).map(([id, v]) => [id, v * n]));

/** 지금 훈련할 수 없는 이유. 할 수 있으면 null */
export function trainBlock(state: GameState, content: Content, city: CityState, unitId: string, count: number): string | null {
  const def = content.units.find(u => u.id === unitId);
  if (!def) return '없는 병종입니다';
  if (!Number.isSafeInteger(count) || count < 1) return '훈련할 수를 정해 주세요';
  if (!meets(content, city, { type: 'age', id: def.ageId })) return '아직 훈련할 수 없는 시대입니다';
  if (cityTasks(state, city.id, 'train').length >= content.rules.trainQueue) return '훈련 대기열이 가득 찼습니다';
  if (city.population < def.population * count) return '인구가 부족합니다';
  return shortage(content, city, times(def.cost, count));
}

/** 두 도시 사이를 가는 시간(초). 가장 느린 병종에 맞춘다 */
export function marchTime(state: GameState, content: Content, m: Pick<March, 'fromCityId' | 'toCityId' | 'troops'>): number {
  const { cities } = content.scenarios.find(s => s.id === state.scenarioId)!;
  const [a, b] = [m.fromCityId, m.toCityId].map(id => cities.find(c => c.id === id)!) as [typeof cities[0], typeof cities[0]];
  const speed = Math.min(...content.units.filter(u => m.troops[u.id]).map(u => u.speed));
  return Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * 60 / speed));
}

/** 지금 출정할 수 없는 이유. 할 수 있으면 null */
export function marchBlock(state: GameState, content: Content, actorId: string, m: March): string | null {
  const from = own(state.cities, m.fromCityId), hero = own(state.heroes, m.heroId);
  if (!from || !own(state.cities, m.toCityId) || m.fromCityId === m.toCityId) return '갈 수 없는 곳입니다';
  if (from.ownerId !== actorId) return '내 도시가 아닙니다';
  if (!hero || hero.ownerId !== actorId || hero.cityId !== from.id) return '이 도시에 있는 영웅을 골라 주세요';
  for (const [id, n] of Object.entries(m.troops))
    if (!content.units.some(u => u.id === id) || !Number.isSafeInteger(n) || n < 0 || n > (from.troops[id] ?? 0)) return '병력이 부족합니다';
  const total = headcount(m.troops);
  if (!total) return '데려갈 병력을 정해 주세요';
  if (total > troopCap(content, hero)) return `이 영웅은 ${troopCap(content, hero)}명까지 이끌 수 있습니다`;
  return null;
}

/** 이 부대가 이 도시를 칠 때의 양쪽 전력 */
const sides = (content: Content, hero: HeroState, troops: Amounts, city: CityState): [Side, Side] => [
  { troops, attack: heroStat(content, hero, 'attack'), defense: heroStat(content, hero, 'defense') },
  { troops: city.troops, attack: 0, defense: content.rules.cityDefense },
];
/** 난수를 바꿔 가며 미리 싸워 본 승률(0~1). 게임의 난수는 쓰지 않는다 */
export function winChance(state: GameState, content: Content, m: March): number {
  const [a, d] = sides(content, state.heroes[m.heroId]!, m.troops, state.cities[m.toCityId]!);
  let won = 0;
  for (let i = 1; i <= 20; i++) if (resolveBattle(content.units, a, d, content.rules.retreat, i * 7919).won) won++;
  return won / 20;
}

// ---- 시간 ----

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
  if (stats.popGrow) city.population = grow('population', city.population, stats.popGrow, stats.popCap ?? 0);
}

/** 도시에 진행 중인 작업이 없으면 다음 것을 시작한다. 건설과 훈련은 따로 진행한다 */
function startNext(state: GameState, content: Content, cityId: string, kind: Task['kind']) {
  const first: Task | undefined = cityTasks(state, cityId, kind)[0];
  if (!first || first.finishAt !== null) return;
  const time = first.kind === 'build'
    ? buildTime(state, content, state.cities[cityId]!, content.buildings.find(b => b.id === first.buildingId)!.levels[first.level - 1]!)
    : content.units.find(u => u.id === first.unitId)!.time * first.count;
  first.startedAt = state.tick;
  first.finishAt = state.tick + time;
}

function add(to: Amounts, more: Amounts) { for (const [id, n] of Object.entries(more)) if (n) to[id] = (to[id] ?? 0) + n; }

function finishTasks(state: GameState, content: Content) {
  for (const t of Object.values(state.tasks)) {
    if (t.finishAt === null || t.finishAt > state.tick) continue;
    delete state.tasks[t.id];
    const city = state.cities[t.cityId]!;
    if (t.kind === 'build') city.buildings[t.buildingId] = t.level;
    else add(city.troops, { [t.unitId]: t.count });
    startNext(state, content, t.cityId, t.kind);
  }
}

function arrive(state: GameState, content: Content, army: ArmyState) {
  const city = state.cities[army.toCityId]!, hero = state.heroes[army.heroId]!;
  delete state.armies[army.id];
  if (city.ownerId === army.ownerId) {
    add(city.troops, army.troops);
    hero.cityId = city.id;
    return;
  }
  const enemy = { ...city.troops };
  const b = resolveBattle(content.units, ...sides(content, hero, army.troops, city), content.rules.retreat, state.rng);
  state.rng = b.rng;
  city.troops = b.defender;
  const xp = headcount(enemy) - headcount(b.defender); // 쓰러뜨린 적 1명에 1
  const levels = gainXp(content, hero, xp);
  if (b.won) capture(state, content, army, b.attacker);
  else state.armies[army.id] = { ...army, fromCityId: army.toCityId, toCityId: army.fromCityId, troops: b.attacker, departAt: state.tick, arriveAt: state.tick * 2 - army.departAt };
  state.reports.unshift({
    id: `r${state.nextId++}`, tick: state.tick, ownerId: army.ownerId, heroId: hero.id, cityId: city.id, won: b.won,
    sent: army.troops, left: { ...b.attacker }, enemy, enemyLeft: { ...b.defender }, rounds: b.rounds, xp, levels, loot: b.won ? { ...city.resources } : {},
  });
  state.reports.splice(REPORTS_MAX);
}

/** 오른 레벨 수를 돌려준다 */
function gainXp(content: Content, hero: HeroState, xp: number): number {
  const before = hero.level;
  hero.xp += xp;
  while (hero.level < content.rules.heroMaxLevel && hero.xp >= xpNeeded(content, hero.level)) hero.xp -= xpNeeded(content, hero.level++);
  if (hero.level >= content.rules.heroMaxLevel) hero.xp = 0;
  return hero.level - before;
}

/** 건물과 시대는 그대로, 작업은 취소, 자원은 일부만 넘겨받는다.
    shortcut: 뺏긴 쪽의 영웅과 행군 중인 부대는 처리하지 않는다. 플레이어의 성이 공격받는 5단계 전에 더한다 */
function capture(state: GameState, content: Content, army: ArmyState, troops: Amounts) {
  const city = state.cities[army.toCityId]!;
  for (const t of Object.values(state.tasks)) if (t.cityId === city.id) {
    delete state.tasks[t.id];
    add(city.resources, t.paid);
    if (t.kind === 'train') city.population += t.population;
  }
  for (const [id, n] of Object.entries(city.resources)) city.resources[id] = Math.floor(n * content.rules.captureKeep);
  city.ownerId = army.ownerId;
  city.troops = { ...troops };
  state.heroes[army.heroId]!.cityId = city.id;
}

/** 전쟁을 뺀 1초. 앱을 꺼 둔 동안에는 이것만 돌린다 */
function peace(state: GameState, content: Content) {
  state.tick++;
  for (const city of Object.values(state.cities)) produce(state, content, city);
  finishTasks(state, content);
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
      const level = (city.buildings[cmd.buildingId] ?? 0) + 1;
      const { cost } = content.buildings.find(b => b.id === cmd.buildingId)!.levels[level - 1]!;
      add(city.resources, times(cost, -1));
      const id = `t${state.nextId++}`;
      state.tasks[id] = { id, kind: 'build', cityId: city.id, buildingId: cmd.buildingId, level, startedAt: null, finishAt: null, paid: { ...cost } };
      startNext(state, content, city.id, 'build');
      return { ok: true };
    }
    case 'train': {
      const block = trainBlock(state, content, city, cmd.unitId, cmd.count);
      if (block) return fail(block);
      const def = content.units.find(u => u.id === cmd.unitId)!;
      const paid = times(def.cost, cmd.count), population = def.population * cmd.count;
      add(city.resources, times(paid, -1));
      city.population -= population;
      const id = `t${state.nextId++}`;
      state.tasks[id] = { id, kind: 'train', cityId: city.id, unitId: def.id, count: cmd.count, population, startedAt: null, finishAt: null, paid };
      startNext(state, content, city.id, 'train');
      return { ok: true };
    }
    case 'march': {
      const block = marchBlock(state, content, actorId, cmd);
      if (block) return fail(block);
      const troops = Object.fromEntries(Object.entries(cmd.troops).filter(([, n]) => n));
      add(city.troops, times(troops, -1));
      for (const [id, n] of Object.entries(city.troops)) if (!n) delete city.troops[id];
      const id = `a${state.nextId++}`;
      state.armies[id] = { id, ownerId: actorId, heroId: cmd.heroId, fromCityId: city.id, toCityId: cmd.toCityId, troops, departAt: state.tick, arriveAt: state.tick + marchTime(state, content, cmd) };
      state.heroes[cmd.heroId]!.cityId = null;
      return { ok: true };
    }
    case 'cancelTask': {
      const t = task!;
      const ratio = t.finishAt === null ? 1 : content.rules.refundStarted;
      for (const [id, n] of Object.entries(t.paid)) city.resources[id] = (city.resources[id] ?? 0) + Math.floor(n * ratio);
      if (t.kind === 'train') city.population += t.population;
      delete state.tasks[t.id];
      startNext(state, content, city.id, t.kind);
      return { ok: true };
    }
  }
}
