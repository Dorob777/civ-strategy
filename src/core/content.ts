/* 정의 데이터의 형식과 검사기. 실제 자료는 src/content에 있다 */
export type Amounts = Record<string, number>; // 자원 ID → 수량. 없는 자원은 0

export type Requirement =
  | { type: 'building'; id: string; level: number }
  | { type: 'age'; id: string }
  | { type: 'population'; min: number };

/** stat: produce:<자원 ID>(시간당), store(자원마다 보관 한도), popCap(인구 한도), popGrow(시간당 인구), buildSpeed(건설 속도 +%) */
export interface Effect { stat: string; value: number }

export interface AgeDef { id: string; order: number; name: string }
/** ageId: 처음 나타나는 시대. start: 새 도시가 가진 양 */
export interface ResourceDef { id: string; name: string; icon: string; ageId: string; start: number }
/** levels[0]이 Lv.1이다. effects는 그 레벨에서의 전체 값이며 이전 레벨에 더하지 않는다. startLevel: 새 도시에서의 레벨(0은 아직 없음) */
export interface BuildingDef { id: string; name: string; icon: string; about: string; startLevel: number; levels: BuildingLevel[] }
/** time: 초 */
export interface BuildingLevel { cost: Amounts; time: number; requires: Requirement[]; effects: Effect[] }
export interface Rules {
  buildQueue: number; // 도시마다 진행 중인 것을 포함한 건설 대기열 길이
  refundStarted: number; // 시작한 작업을 취소할 때 돌려받는 비율
  closedSeconds: number; // 앱을 꺼 둔 동안 자원과 인구가 쌓이는 최대 시간
  startPopulation: number;
  trainQueue: number; // 도시마다 진행 중인 것을 포함한 훈련 대기열 길이
  cityDefense: number; // 성을 지키는 쪽의 방어 보너스(%)
  retreat: number; // 공격군이 처음의 이 비율 이하로 줄면 물러난다
  captureKeep: number; // 점령한 성의 자원과 취소된 작업의 비용 가운데 점령자가 갖는 비율
  heroXp: number; // Lv.n에서 다음 레벨까지 필요한 경험치는 이 값 x n
  heroMaxLevel: number;
}

/** row: 앞줄이 살아 있는 동안 뒷줄은 다치지 않는다. defense: 체력에 더하는 %. speed: 1분에 가는 지도 거리. cost, time, population: 1명 기준 */
export interface UnitDef {
  id: string; name: string; icon: string; ageId: string; row: 'front' | 'back';
  attack: number; defense: number; hp: number; speed: number; cost: Amounts; time: number; population: number;
}
export interface Growth { base: number; perLevel: number } // Lv.1의 값과 레벨마다 늘어나는 값
export interface RoleDef { id: string; name: string }
/** attack, defense(%): 이끄는 부대. produce(%): 머무는 도시의 모든 자원 생산 */
export type HeroStat = 'attack' | 'defense' | 'produce';
export interface HeroDef { id: string; name: string; icon: string; roleId: string; troopCap: Growth; effects: Partial<Record<HeroStat, Growth>> }

export interface FactionDef { id: string; name: string; ageId: string }
/** x, y: 지도 위치. troops: 처음의 주둔군 */
export interface CityDef { id: string; name: string; ownerId: string | null; ageId: string; x: number; y: number; troops: Amounts }
/** heroes: 처음부터 있는 영웅과 그가 머무는 도시 */
export interface ScenarioDef { id: string; name: string; playerFactionId: string; factions: FactionDef[]; cities: CityDef[]; heroes: { id: string; cityId: string }[] }
export interface Content {
  version: string;
  rules: Rules;
  ages: AgeDef[];
  resources: ResourceDef[];
  buildings: BuildingDef[];
  units: UnitDef[];
  roles: RoleDef[];
  heroes: HeroDef[];
  scenarios: ScenarioDef[];
}

/** 자료의 문제를 모두 찾아 돌려준다. 빈 배열이면 정상 */
export function checkContent(c: Content): string[] {
  const errors: string[] = [];
  const ids = (where: string, list: { id: string }[]) => {
    const seen = new Set<string>();
    for (const { id } of list) {
      if (typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)) errors.push(`${where}: 쓸 수 없는 ID "${id}"`);
      if (seen.has(id)) errors.push(`${where}: 겹치는 ID "${id}"`);
      seen.add(id);
    }
    return seen;
  };
  const ages = ids('시대', c.ages);
  if (new Set(c.ages.map(a => a.order)).size !== c.ages.length) errors.push('시대: 순서(order)가 겹친다');
  ids('시나리오', c.scenarios);
  for (const s of c.scenarios) {
    const factions = ids(`${s.id} 세력`, s.factions);
    ids(`${s.id} 도시`, s.cities);
    if (!factions.has(s.playerFactionId)) errors.push(`${s.id}: 없는 플레이어 세력 "${s.playerFactionId}"`);
    if (!s.cities.some(x => x.ownerId === s.playerFactionId)) errors.push(`${s.id}: 플레이어의 도시가 없다`);
    for (const x of [...s.factions, ...s.cities]) if (!ages.has(x.ageId)) errors.push(`${s.id} ${x.id}: 없는 시대 "${x.ageId}"`);
    for (const x of s.cities) if (x.ownerId !== null && !factions.has(x.ownerId)) errors.push(`${s.id} ${x.id}: 없는 세력 "${x.ownerId}"`);
  }
  const integer = (n: number, min: number) => Number.isInteger(n) && n >= min;
  const resources = ids('자원', c.resources);
  ids('건물', c.buildings);
  const buildings = new Map(c.buildings.map(b => [b.id, b]));
  const stats = new Set(['store', 'popCap', 'popGrow', 'buildSpeed']);
  for (const r of c.resources) {
    stats.add(`produce:${r.id}`);
    if (!ages.has(r.ageId)) errors.push(`${r.id}: 없는 시대 "${r.ageId}"`);
    if (!integer(r.start, 0)) errors.push(`${r.id}: 잘못된 시작 수량(start)`);
  }
  for (const b of c.buildings) {
    if (!b.levels.length) errors.push(`${b.id}: 레벨이 없다`);
    if (!integer(b.startLevel, 0) || b.startLevel > b.levels.length)
      errors.push(`${b.id}: 잘못된 시작 레벨(startLevel)`);
    for (const [i, level] of b.levels.entries()) {
      const where = `${b.id} Lv.${i + 1}`;
      for (const [id, amount] of Object.entries(level.cost)) {
        if (!resources.has(id)) errors.push(`${where}: 없는 자원 "${id}"`);
        if (!integer(amount, 1)) errors.push(`${where}: 잘못된 비용 "${id}"`);
      }
      if (!integer(level.time, 1)) errors.push(`${where}: 잘못된 건설 시간(time)`);
      for (const req of level.requires) {
        if (req.type === 'building') {
          const target = buildings.get(req.id);
          if (!target) errors.push(`${where}: 없는 건물 "${req.id}"`);
          else if (!integer(req.level, 1) || req.level > target.levels.length)
            errors.push(`${where}: 없는 레벨 "${req.id} Lv.${req.level}"`);
        } else if (req.type === 'age' && !ages.has(req.id)) {
          errors.push(`${where}: 없는 시대 "${req.id}"`);
        } else if (req.type === 'population' && !integer(req.min, 1)) {
          errors.push(`${where}: 잘못된 인구 조건`);
        }
      }
      for (const { stat, value } of level.effects) {
        if (!stats.has(stat)) errors.push(`${where}: 없는 효과 "${stat}"`);
        if (!integer(value, 1)) errors.push(`${where}: 잘못된 효과 값 "${stat}"`);
      }
    }
  }
  const rules = c.rules;
  for (const [key, min] of [['buildQueue', 1], ['closedSeconds', 0], ['startPopulation', 0], ['trainQueue', 1], ['cityDefense', 0], ['heroXp', 1], ['heroMaxLevel', 1]] as const)
    if (!integer(rules[key], min)) errors.push(`규칙: 잘못된 ${key}`);
  for (const key of ['refundStarted', 'retreat', 'captureKeep'] as const)
    if (!(rules[key] >= 0 && rules[key] <= 1)) errors.push(`규칙: 잘못된 ${key}`);

  const units = ids('병종', c.units);
  for (const u of c.units) {
    if (!ages.has(u.ageId)) errors.push(`${u.id}: 없는 시대 "${u.ageId}"`);
    for (const [key, min] of [['attack', 1], ['defense', 0], ['hp', 1], ['speed', 1], ['time', 1], ['population', 0]] as const)
      if (!integer(u[key], min)) errors.push(`${u.id}: 잘못된 ${key}`);
    for (const [id, amount] of Object.entries(u.cost)) {
      if (!resources.has(id)) errors.push(`${u.id}: 없는 자원 "${id}"`);
      if (!integer(amount, 1)) errors.push(`${u.id}: 잘못된 비용 "${id}"`);
    }
  }
  const roles = ids('영웅 유형', c.roles);
  const heroes = ids('영웅', c.heroes);
  for (const h of c.heroes) {
    if (!roles.has(h.roleId)) errors.push(`${h.id}: 없는 유형 "${h.roleId}"`);
    for (const [key, g] of [['troopCap', h.troopCap], ...Object.entries(h.effects)] as const)
      if (!integer(g.base, key === 'troopCap' ? 1 : 0) || !integer(g.perLevel, key === 'troopCap' ? 1 : 0)) errors.push(`${h.id}: 잘못된 ${key}`);
  }
  for (const s of c.scenarios) {
    for (const x of s.cities) {
      if (!integer(x.x, 0) || !integer(x.y, 0)) errors.push(`${s.id} ${x.id}: 잘못된 위치`);
      if (s.cities.some(y => y !== x && y.x === x.x && y.y === x.y)) errors.push(`${s.id} ${x.id}: 다른 도시와 위치가 겹친다`);
      for (const [id, n] of Object.entries(x.troops)) if (!units.has(id) || !integer(n, 1)) errors.push(`${s.id} ${x.id}: 잘못된 주둔군 "${id}"`);
    }
    ids(`${s.id} 영웅`, s.heroes);
    for (const h of s.heroes) {
      if (!heroes.has(h.id)) errors.push(`${s.id}: 없는 영웅 "${h.id}"`);
      if (!s.cities.some(x => x.id === h.cityId && x.ownerId !== null)) errors.push(`${s.id} ${h.id}: 머물 수 없는 도시 "${h.cityId}"`);
    }
  }
  return errors.length ? errors : unreachableLevels(c);
}

function unreachableLevels(c: Content): string[] {
  const starts = new Map(c.resources.map(r => [r.id, r.start]));
  const built = new Map(c.buildings.map(b => [b.id, b.startLevel]));
  while (true) {
    // 이전 레벨의 효과는 더하지 않는다.
    const totals = new Map<string, number>();
    for (const b of c.buildings) {
      const current = b.levels[built.get(b.id)! - 1];
      for (const { stat, value } of current?.effects ?? [])
        totals.set(stat, (totals.get(stat) ?? 0) + value);
    }
    const store = totals.get('store') ?? 0;
    const population = Math.max(c.rules.startPopulation, totals.get('popCap') ?? 0);
    const met = (req: Requirement) => {
      if (req.type === 'building') return built.get(req.id)! >= req.level;
      if (req.type === 'population') return population >= req.min;
      return true; // 모든 시대에 도달할 수 있다고 가정한다.
    };
    const upgrades = c.buildings.filter(b => {
      const next = b.levels[built.get(b.id)!];
      return next && next.requires.every(met) && Object.entries(next.cost).every(([id, cost]) =>
        cost <= starts.get(id)! || (cost <= store && totals.has(`produce:${id}`)));
    });
    if (!upgrades.length) break;
    for (const b of upgrades) built.set(b.id, built.get(b.id)! + 1);
  }
  const errors: string[] = [];
  for (const b of c.buildings) {
    for (let n = built.get(b.id)! + 1; n <= b.levels.length; n++)
      errors.push(`${b.id} Lv.${n}: 도달할 수 없다`);
  }
  return errors;
}
