/* 저장 내용의 변환과 검사. 어디에 저장하는지는 모른다(app/storage.ts) */
import { STATS, type Content } from './content.ts';
import { startHeroes } from './hero.ts';
import { fits, kindOf, optionMax } from './item.ts';
import { ANNALS, validJobs, validWork, levelOf, meets, baseTime, laneOf, luckAt, newGame, olderUnits, ownerOf, position, realm, SCHEMA, scoutStep, settle, siteSeconds, startSlots, type GameState, type Annal } from './sim.ts';
import { freshWorld, WHYS, type Why } from './realm.ts';

export interface SaveFile { seq: number; savedAt: number; state: GameState }
export type Decoded =
  | { ok: true; file: SaveFile; migratedFrom: number | null }
  | { ok: false; error: string; newer?: boolean };

/** 버전 n의 상태를 n+1로 바꾸는 함수들. 저장 형식을 바꿀 때마다 하나씩 더한다 */
export type Migrations = Record<number, (state: any, content: Content) => any>;
export const MIGRATIONS: Migrations = {
  // 2: 건물, 자원, 인구, 작업
  1: (s, content) => {
    const { cities: start } = newGame(content, s.scenarioId, 0), first = Object.values(start)[0]!;
    const buildings = { ...Object.fromEntries(content.buildings.filter(b => b.startLevel).map(b => [b.id, b.startLevel])), lumber: 1 }; // 그때의 건물은 종류마다 레벨 하나였다
    return { ...s, nextId: 1, tasks: {}, cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => { const { troops, ...rest } = start[id] ?? first; return [id, { ...rest, buildings, ...c }]; })) };
  },
  // 3: 주둔군, 영웅, 부대, 전투 기록
  2: (s, content) => {
    const start = newGame(content, s.scenarioId, 0), { cities, playerFactionId: ownerId } = content.scenarios.find(x => x.id === s.scenarioId)!, cityId = cities.find(c => c.ownerId === ownerId)!.id;
    return { ...s, heroes: Object.fromEntries(startHeroes(content, start.factions[ownerId]!.raceId).map(h => [h.id, { ...h, ownerId, cityId }])), armies: {}, reports: [], cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { troops: start.cities[id]?.troops, ...c }])) };
  },
  // 4: 나라가 배운 연구, 영지의 타일에 놓인 건물, 월드맵의 자원지
  3: (s, content) => {
    const { sites: known, factions } = newGame(content, s.scenarioId, 0), tasks = { ...s.tasks }, cities: any = {};
    const sites: any = Object.fromEntries(Object.keys(known).map(id => [id, { id, cityId: null, level: 0, workers: 0, troops: {} }]));
    for (const [id, c] of Object.entries<any>(s.cities)) {
      const { lumber = 0, quarry = 0, ...levels } = c.buildings;
      // 민가와 농장은 레벨이 12에서 20까지로 잘게 나뉘었다. 효과가 줄지 않게 올려서 맞춘다
      const finer = (b: string, level: number) => level && content.buildings.find(d => d.id === b)!.plots.length > 1 ? Math.min(20, Math.ceil(1 + (level - 1) / 0.6)) : level;
      for (const b of Object.keys(levels)) levels[b] = finer(b, levels[b]);
      // 처음 짓던 건물의 자리도 함께 잡는다
      const fresh: string[] = Object.values<any>(s.tasks).filter(t => t.cityId === id && t.kind === 'build' && !['lumber', 'quarry'].includes(t.buildingId) && !levels[t.buildingId]).map(t => t.buildingId);
      const city = cities[id] = { ...c, resources: { ...c.resources }, buildings: settle(content, { ...levels, ...Object.fromEntries(fresh.map(b => [b, 1])) }) };
      for (const b of fresh) city.buildings[b].level = 0;
      // 도시 안에 있던 제재소는 가까운 숲으로, 채석장은 가까운 채석장으로 옮긴다. 높이 올린 채석장의 값은 석재로 돌려준다
      const near = (kindId: string) => { const def = content.scenarios.find(x => x.id === s.scenarioId)!.sites.find(x => x.id === `${id}-${kindId}`); return def && c.ownerId !== null ? sites[def.id] : undefined; };
      const forest = near('forest'), pit = near('quarry');
      if (forest) Object.assign(forest, { cityId: id, level: lumber });
      if (pit && quarry) {
        const crew = Math.min(40, Math.floor(c.population / 2));
        Object.assign(pit, { cityId: id, workers: crew });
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
  // 6: 몬스터, 외교, 장비, 상점, 훈련소
  5: (s, content) => ({
    ...s, items: {}, slain: {}, realms: {}, league: null, origin: (w => w ? { x: w.x, y: w.y } : { x: 0, y: 0 })(content.scenarios.find(x => x.id === s.scenarioId)?.world),
    cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...c, shop: [], slots: startSlots(content), ...barracks(c, content) }])),
    tasks: lanes(s, content),
    armies: Object.fromEntries(Object.entries<any>(s.armies).map(([id, a]) => [id, { ...a, rallyId: null }])),
    reports: s.reports.map((r: any) => ({ ...r, health: r.won ? 0 : 100, items: [] })),
  }),
  // 7: 들판에 나온 다른 성의 부대, 전투 장면에 쓸 모습
  6: (s, content) => {
    const { cities, sites, realms, monsters } = content.scenarios.find(x => x.id === s.scenarioId)!;
    return {
      ...s, foes: {}, epoch: 0, world: freshWorld(),
      reports: s.reports.map((r: any) => {
        const h = s.heroes[r.heroId];
        return { ...r, defend: false, title: s.cities[r.placeId]?.name ?? [...cities, ...sites, ...realms, ...monsters].find(p => p.id === r.placeId)?.name ?? '', heroes: h ? [{ name: h.name, raceId: h.raceId, sex: h.sex, classId: h.classId, level: h.level }] : [], rival: null };
      }),
    };
  },
  // 8: 성의 내구도와 보호막, 들판에 머무는 부대, 사로잡은 영웅
  7: (s, content) => ({
    ...s, sieges: {},
    cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...c, captives: [] }])),
    armies: Object.fromEntries(Object.entries<any>(s.armies).map(([id, { fromId, ...a }]) => {
      const mine = (x: string) => Object.hasOwn(s.cities, x) && ownerOf(s, x) === a.ownerId;
      return [id, { ...a, homeId: mine(fromId) ? fromId : mine(a.toId) ? a.toId : Object.keys(s.cities).find(mine), from: { ...position(s, content, fromId) }, fightAt: a.arriveAt, camped: false, loot: {} }];
    })),
    reports: s.reports.map((r: any) => ({ ...r, wall: null })),
  }),
  // 9: 다른 성이 먼저 보내는 요청
  8: s => ({ ...s, pleas: {} }),
  // 10: 부상병과 병원, 정찰
  9: s => ({
    ...s, scouts: {},
    cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...c, wounded: {} }])),
    reports: s.reports.map((r: any) => ({ ...r, wounded: 0 })),
  }),
  // 11: 속국, 친밀도가 바뀐 까닭, 돌발 사건, 연대기
  10: s => ({ ...s, event: null, fallen: [], annals: [], realms: Object.fromEntries(Object.entries<any>(s.realms).map(([id, r]) => [id, { ...r, vassal: false, why: [] }])) }),
  // 12: 타일로 된 영지가 없어지고 건물마다 정해진 자리에 선다. 영지를 넓히는 데 쓴 금화와, 자리가 모자라 없어지는 건물의 값을 돌려준다
  11: (s, content) => ({
    ...s, cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, { land = 4, ...c }]) => {
      const resources = { ...c.resources }, buildings: any = {}, used: Record<string, number> = {};
      const busy = (at: string) => Object.values<any>(s.tasks).some(t => t.kind === 'build' && t.cityId === id && t.at === at) ? 1 : 0;
      for (const gold of [500, 1500, 5000, 15000, 45000, 130000].slice(0, land - 4)) resources.gold = (resources.gold ?? 0) + gold;
      for (const [at, b] of Object.entries<any>(c.buildings).sort(([p, a], [q, b]) => busy(q) - busy(p) || b.level - a.level)) {
        const def = content.buildings.find(d => d.id === b.defId)!, plot = used[b.defId] ?? 0;
        used[b.defId] = plot + 1;
        if (plot < def.plots.length) buildings[at] = { defId: b.defId, level: b.level, plot };
        else for (const step of def.levels.slice(0, b.level)) for (const [r, n] of Object.entries(step.cost)) resources[r] = (resources[r] ?? 0) + n;
      }
      return [id, { ...c, resources, buildings }];
    })),
  }),
  // 13: 제재소가 다시 도시 안에 서고, 숲과 광산에 레벨과 매장량이 생긴다. 숲에 지은 제재소는 높은 것부터 그 도시로 옮기고, 자리가 모자라면 값을 돌려준다. 차지한 곳은 그대로 내 것이고 인부는 돌아온다
  12: (s, content) => {
    const { sites } = newGame(content, s.scenarioId, 0), tasks = { ...s.tasks }, { plots } = content.buildings.find(b => b.id === 'lumber')!, { sites: defs } = content.scenarios.find(x => x.id === s.scenarioId)!;
    const cities: any = Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...c, resources: { ...c.resources }, buildings: { ...c.buildings } }]));
    const mills: Record<string, number> = {};
    const mill = (id: string, level: number) => {
      const plot = mills[id] ?? 0, at = plot ? `lumber-${plot + 1}` : 'lumber';
      mills[id] = plot + 1;
      cities[id].buildings[at] = { defId: 'lumber', level, plot };
      return at;
    };
    for (const x of Object.values<any>(s.sites).sort((a, b) => b.level - a.level)) {
      const site = sites[x.id], city = x.cityId === null ? undefined : cities[x.cityId], t: any = Object.values<any>(tasks).find(t => t.kind === 'build' && t.at === x.id);
      if (!site || !city) continue;
      Object.assign(site, { cityId: x.cityId, until: s.tick + siteSeconds(content.siteKinds.find(k => k.id === defs.find(d => d.id === x.id)!.kindId)!, site.level) });
      city.population += x.workers;
      if (!x.level && !t) continue;
      if ((mills[x.cityId] ?? 0) < plots.length) {
        const finer = (n: number) => Math.ceil(1 + (n - 1) / 0.6), level = t ? finer(x.level + 1) - 1 : finer(x.level), at = mill(x.cityId, level); // 12까지이던 레벨이 20까지로 잘게 나뉘었다. 올리던 것은 다 지었을 때와 같은 레벨이 되게 한다
        if (t) tasks[t.id] = { ...t, at, level: level + 1 };
        continue;
      }
      for (let i = 0; i < x.level; i++) city.resources.food = (city.resources.food ?? 0) + Number((80 * 1.8 ** i).toPrecision(2));
      if (t) { for (const [r, n] of Object.entries<number>(t.paid)) city.resources[r] = (city.resources[r] ?? 0) + n; delete tasks[t.id]; }
    }
    for (const c of Object.values<any>(cities)) if (c.ownerId !== null && !mills[c.id]) mill(c.id, 1);
    return { ...s, sites, tasks, cities };
  },
  // 14: 첫 영웅을 무료로 고르고, 선술집의 영웅을 다시 뽑는다. 하던 게임에는 이미 영웅이 있으므로 다시 뽑기만 무료로 준다
  13: (s, content) => ({
    ...s, freeHire: false, freeRerolls: content.rules.rerollFree,
    cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...c, tavern: c.tavern && { ...c.tavern, paid: 0 } }])),
  }),
  // 15: 정찰병이 확인한 뒤 떠난 성으로 돌아온다. 이미 있는 영웅에게도 얼굴을 하나씩 정해 준다
  14: (s, content) => ({ ...s, heroes: Object.fromEntries(Object.entries<any>(s.heroes).map(([id, h]) => [id, faced(content, h)])),
    cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...c, captives: c.captives.map((h: any) => faced(content, h)), tavern: c.tavern && { ...c.tavern, offers: c.tavern.offers.map((h: any) => faced(content, h)) } }])),
    scouts: Object.fromEntries(Object.entries<any>(s.scouts).map(([id, x]) => { const { from, time } = scoutStep(s, content, realm(s, content, id)!); return [id, { ...x, from, back: x.at + time }]; })) }),
  // 16: 성마다 종족이 있다. 이미 차지한 성도 원래의 종족으로 돌아간다
  15: (s, content) => { const { realms, cities } = content.scenarios.find(x => x.id === s.scenarioId)!; return { ...s, cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { raceId: realms.find(r => r.id === id)?.raceId ?? s.factions[cities.find(x => x.id === id)?.ownerId ?? '']?.raceId ?? 'human', ...c }])) }; },
  // 17: 쓰러진 몬스터는 다른 곳에 다른 레벨로 나타난다. 이미 다시 나타난 것은 그대로 둔다. 몬스터를 더한 자리에 옮겨 온 숲이나 광산이 있으면 그 몬스터는 곧 다른 곳에 나타난다
  16: (s, content) => {
    const next = { ...s, wilds: {} }, taken = new Set(Object.values<any>(s.sites).filter(x => x.at).map(x => `${x.at.x},${x.at.y}`));
    const pushed = content.scenarios.find(x => x.id === s.scenarioId)!.monsters.filter(m => { const p = position(next, content, m.id); return taken.has(`${p.x},${p.y}`); });
    return { ...next, slain: { ...Object.fromEntries(Object.entries<any>(s.slain).filter(([, at]) => at > s.tick)), ...Object.fromEntries(pushed.map(m => [m.id, s.tick])) } };
  },
  17: s => ({
    ...s,
    cities: Object.fromEntries(Object.entries<any>(s.cities).map(([id, c]) => [id, { ...c, jobs: {}, feastUntil: 0, governor: null, resources: { bread: 0, plank: 0, brick: 0, steel: 0, ...c.resources } }])),
    foes: Object.fromEntries(Object.entries<any>(s.foes).map(([id, f]) => [id, { ...f, bandId: null }])),
  }),
};

const faced = (content: Content, h: any): any => ({ face: Math.floor(luckAt(h.id + h.name, 5) * content.rules.faces), ...h });
/** 그때는 훈련소 없이도 훈련했다. 한 채를 세워 준다 */
const barracks = (c: any, content: Content): any =>
  Object.values<any>(c.buildings).some(b => b.defId === 'barracks') || !content.buildings.some(b => b.id === 'barracks') ? {} : { buildings: { ...c.buildings, barracks: { defId: 'barracks', level: 1 } } };
/** 이제 건설과 연구는 칸마다, 훈련은 훈련소마다 함께 진행한다. 기다리던 것 가운데 새 줄의 맨 앞이 된 것을 시작한다 */
function lanes(s: any, content: Content): any {
  const seen = new Set<string>();
  return Object.fromEntries(Object.entries<any>(s.tasks).map(([id, t]) => {
    const line = `${t.cityId}:${laneOf(content, t)}`, first = !seen.has(line);
    seen.add(line);
    return [id, first && t.finishAt === null ? { ...t, startedAt: s.tick, finishAt: s.tick + baseTime(content, t) } : t];
  }));
}

/** 버전 5까지 있던 다른 세력의 도시는 스스로 발전하는 성(realms)으로 바뀌었다. 플레이어가 차지하지 않은 것은 도시 목록에서 뺀다 */
function lonely(s: any, content: Content): any {
  const def = content.scenarios.find(x => x.id === s?.scenarioId);
  if (!def || !isObj(s.cities) || !isObj(s.factions)) return s;
  const gone = (id: string) => def.realms.some(r => r.id === id) && (s.cities[id] as any)?.ownerId !== s.playerFactionId;
  const without = (map: any, drop: (x: any, id: string) => boolean) => isObj(map) ? Object.fromEntries(Object.entries(map).filter(([id, x]) => !drop(x, id))) : map;
  const cities = without(s.cities, (_, id) => gone(id));
  return {
    ...s, cities, tasks: without(s.tasks, t => gone(t?.cityId)), factions: without(s.factions, (_, id) => id !== s.playerFactionId && !def.factions.some(f => f.id === id)),
    ...(isObj(s.sites) && { sites: Object.fromEntries(Object.entries<any>(s.sites).map(([id, x]) => [id, typeof x?.cityId === 'string' && gone(x.cityId) ? { ...x, cityId: null, level: 0, workers: 0 } : x])) }),
  };
}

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
    if (from < 6) state = lonely(state, content);
    if (from < 17) state = { ...state, wilds: {} }; // 오래된 변환들도 position을 쓰는데, position은 옮겨 간 몬스터의 자리를 읽는다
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
      if (isObj(state.sites)) {
        const moved = [...Object.values<any>(state.sites).flatMap(x => x?.at ?? []), ...Object.values<any>(state.wilds ?? {})], fresh = Object.keys(added.sites).filter(id => !Object.hasOwn(state.sites as object, id));
        state.sites = { ...added.sites, ...state.sites };
        // 새로 생긴 자리에 몬스터나 숲이 이미 옮겨 와 있으면 다 캔 것처럼 두어 곧 다른 빈자리에 생기게 한다
        for (const id of fresh) { const p = position(state as any, content, id); if (moved.some(m => Math.hypot(m.x - p.x, m.y - p.y) < 12)) Object.assign((state.sites as any)[id], { left: 0, until: state.tick }); }
      }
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
  const w = scenario.world, o = s.origin;
  if (!isObj(o) || !isInt(o.x) || !isInt(o.y) || (w && (o.x + w.size > w.width || o.y + w.size > w.height))) errors.push('시작한 자리가 잘못됐습니다');
  const { factions, cities } = s;
  const hasAge = (id: unknown) => content.ages.some(a => a.id === id);
  const isTech = (id: unknown) => content.techs.some(x => x.id === id);
  const hasFaction = (id: unknown) => typeof id === 'string' && Object.hasOwn(factions, id);
  if (s.playerFactionId !== scenario.playerFactionId) errors.push('플레이어 세력이 맞지 않습니다');
  for (const def of scenario.factions) if (!hasFaction(def.id)) errors.push(`세력 "${def.id}"이 없습니다`);
  for (const def of scenario.cities) if (!Object.hasOwn(cities, def.id)) errors.push(`도시 "${def.id}"가 없습니다`);
  for (const id of Object.keys(cities)) if (![...scenario.cities, ...scenario.realms].some(d => d.id === id)) errors.push(`"${id}"는 이 시나리오에 없는 도시입니다`);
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
  /** 저마다 정해진 자리에 하나씩만 선다. 레벨 0은 처음 짓는 중일 때만 있다 */
  const isPlaced = (c: any, id: string, b: any) => {
    const def = isObj(b) && content.buildings.find(d => d.id === b.defId);
    if (!def || !isInt(b.level) || (b.level as number) > def.levels.length || !/^[a-z][a-z0-9-]*$/.test(id)) return false;
    if (/^b\d+$/.test(id) && Number(id.slice(1)) >= s.nextId) return false;
    if (!isInt(b.plot) || (b.plot as number) >= def.plots.length || Object.values<any>(c.buildings).filter(x => x?.defId === def.id && x.plot === b.plot).length > 1) return false;
    return b.level !== 0 || (isObj(s.tasks) && Object.values<any>(s.tasks).some(t => t?.kind === 'build' && t.cityId === c.id && t.at === id));
  };
  for (const c of Object.values<any>(cities)) {
    if (!validJobs(content, c.jobs) || !isInt(c.feastUntil)) errors.push('주민 배치나 잔치 시각이 잘못됐습니다');
    const g = c.governor, h = g && s.heroes?.[g.heroId];
    if (g !== null && (!isObj(g) || Object.keys(g).length !== 2 || typeof g.heroId !== 'string' || !validWork(g.work)
      || !h || h.ownerId !== c.ownerId || !(h.cityId === c.id || h.cityId === null && Object.values<any>(s.armies ?? {}).some(a => a?.heroId === g.heroId && a.homeId === c.id)))) errors.push('태수가 잘못됐습니다');
    if (!amounts(c.resources, isResource)) errors.push(`도시 "${c.id}"의 자원이 잘못됐습니다`);
    if (!amounts(c.accrued, id => id === 'population' || isResource(id))) errors.push(`도시 "${c.id}"의 생산량이 잘못됐습니다`);
    if (!content.races.some(r => r.id === c.raceId)) errors.push(`도시 "${c.id}"의 종족이 잘못됐습니다`);
    if (!isInt(c.population)) errors.push(`도시 "${c.id}"의 인구가 잘못됐습니다`);
    if (!amounts(c.troops, isUnit) || !amounts(c.wounded, isUnit)) errors.push(`도시 "${c.id}"의 병력이 잘못됐습니다`);
    const most = (k: 'build' | 'research') => startSlots(content)[k] + content.rules.slotPrices[k].length;
    if (!isObj(c.slots) || !(['build', 'research'] as const).every(k => isInt(c.slots[k]) && c.slots[k] >= startSlots(content)[k] && c.slots[k] <= most(k))) errors.push(`도시 "${c.id}"의 건설 칸이나 연구 칸이 잘못됐습니다`);
    if (!isObj(c.buildings) || !Object.entries<any>(c.buildings).every(([id, b]) => isPlaced(c, id, b))) errors.push(`도시 "${c.id}"의 건물이 잘못됐습니다`);
  }
  if (!isObj(s.sites)) return [...errors, '자원지가 없습니다'];
  const { sites } = s;
  // shortcut: 매장량(reserve)을 줄이면 지금 저장이 거절된다. 줄이는 업데이트에는 left를 맞추는 옮기기를 함께 넣는다
  for (const def of scenario.sites) if (!Object.hasOwn(sites, def.id)) errors.push(`자원지 "${def.id}"가 없습니다`);
  for (const [id, x] of Object.entries<any>(sites)) {
    const def = scenario.sites.find(d => d.id === id), here = isObj(x) && isInt(x.level) ? content.siteKinds.find(k => k.id === def?.kindId)?.levels[(x.level as number) - 1] : undefined;
    if (!def || !here || x.id !== id || !isInt(x.left) || x.left > here.reserve || !(x.until === null || isInt(x.until)) || !(x.at === null || (isObj(x.at) && isInt(x.at.x) && isInt(x.at.y)))
      || !(x.cityId === null || (x.until !== null && typeof x.cityId === 'string' && Object.hasOwn(cities, x.cityId) && (cities[x.cityId] as any).ownerId !== null))) errors.push(`자원지 "${id}"의 내용이 잘못됐습니다`);
  }
  if (!isInt(s.nextId) || !isObj(s.tasks)) return [...errors, '작업 목록이 잘못됐습니다'];
  if (errors.length) return errors;
  const numbered = (letter: string, id: string) => new RegExp(`^${letter}\\d+$`).test(id) && Number(id.slice(1)) < s.nextId;
  const order = (id: unknown) => content.ages.find(a => a.id === id)?.order ?? -1;
  const seen = new Set<string>(); // 줄(laneOf)마다 맨 앞의 작업만 진행 중이다. 같은 건물, 같은 연구, 같은 대상의 시대 발전은 하나만 있다
  /** 작업이 가리키는 건물의 지금 레벨. 없는 건물이면 undefined */
  const levelAt = (t: any): number | undefined => {
    if (typeof t.at !== 'string') return undefined;
    const b = Object.hasOwn((cities[t.cityId] as any).buildings, t.at) ? (cities[t.cityId] as any).buildings[t.at] : null;
    return b?.defId === t.buildingId ? b.level : undefined;
  };
  const crafting = new Map<string, number>();
  for (const [id, t] of Object.entries<any>(s.tasks)) {
    const city: any = isObj(t) && typeof t.cityId === 'string' && Object.hasOwn(cities, t.cityId) ? cities[t.cityId] : null;
    const line = `${t?.cityId}:${isObj(t) && laneOf(content, t as any)}`, active = !seen.has(line);
    const faction: any = city?.ownerId ? factions[city.ownerId] : null;
    // 겹치면 안 되는 것의 이름
    const only = t?.kind === 'build' ? `${t.cityId}/${t.at}` : t?.kind === 'research' ? `${faction?.id}/${t.techId}` : t?.kind === 'nation' ? `${faction?.id}/나라` : t?.kind === 'age' ? `${t.cityId}/시대` : id;
    const recipe = t?.kind === 'craft' ? content.recipes.find(r => r.id === t.recipeId) : undefined;
    if (recipe && city) crafting.set(city.id, (crafting.get(city.id) ?? 0) + 1);
    const right = faction && (t.rushed === undefined || t.kind === 'build' && t.rushed === true) && !seen.has(only) && (
      t.kind === 'build' ? t.level <= maxLevel(t.buildingId) && t.level === (levelAt(t) ?? NaN) + 1
      : t.kind === 'craft' ? recipe && isInt(t.count) && t.count > 0 && isObj(t.paid)
        && crafting.get(city.id)! <= content.rules.trainQueue && levelOf(city, 'mill') >= recipe.level
        && recipe.requires.every(r => meets(s, content, city, r))
        && t.count <= (content.buildings.find(b => b.id === 'mill')?.levels[levelOf(city, 'mill') - 1]?.effects.find(e => e.stat === 'craftMax')?.value ?? 0)
        && Object.keys(t.paid).length === Object.keys(recipe.cost).length && Object.entries(recipe.cost).every(([k, n]) => t.paid[k] === n * t.count)
        && Object.keys(t).every(k => ['kind', 'recipeId', 'count', 'id', 'cityId', 'paid', 'startedAt', 'finishAt'].includes(k))
      : t.kind === 'train' ? isUnit(t.unitId) && isInt(t.count) && t.count > 0 && isInt(t.population) && (t.from === undefined || olderUnits(content, t.unitId).some(u => u.id === t.from))
      : t.kind === 'heal' ? amounts(t.troops, isUnit) && Object.values<any>(t.troops).some(n => n > 0)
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
  const isRealm = (id: unknown) => scenario.realms.some(r => r.id === id);
  if (!isObj(s.realms) || !Object.entries<any>(s.realms).every(([id, r]) => isRealm(id) && isObj(r) && (r.name === null || (typeof r.name === 'string' && !!r.name)) && isInt(r.favor) && r.favor <= 100 && isInt(r.giftAt) && typeof r.ally === 'boolean' && [null, 'offer', 'broke'].includes(r.word as string | null) && !(r.ally && r.word) && typeof r.vassal === 'boolean' && !(r.vassal && (r.ally || r.word)) && Array.isArray(r.why) && r.why.every((x: any) => isObj(x) && isInt(x.tick) && WHYS.includes(x.kind as Why) && Number.isSafeInteger(x.by))
    && (r.hurt === null || (isObj(r.hurt) && isInt(r.hurt.until) && amounts(r.hurt.troops, isUnit))))) errors.push('다른 성의 상태가 잘못됐습니다');
  const lead: any = isObj(s.league) && typeof s.league.cityId === 'string' && Object.hasOwn(cities, s.league.cityId) ? cities[s.league.cityId] : null;
  if (s.league !== null && !(lead?.ownerId === s.playerFactionId && typeof (s.league as any).name === 'string' && (s.league as any).name)) errors.push('연합의 내용이 잘못됐습니다');
  const isMonster = (id: unknown) => scenario.monsters.some(m => m.id === id);
  const isLook = (x: any) => isObj(x) && typeof x.name === 'string' && !!x.name && (x.sex === 'm' || x.sex === 'f') && content.classes.some(c => c.id === x.classId) && isInt(x.level) && (x.level as number) > 0 && (x.face === undefined || (isInt(x.face) && x.face < content.rules.faces)) && (x.arms === undefined || content.classes.some(c => c.id === x.arms));
  if (!isObj(s.foes) || !Object.entries<any>(s.foes).every(([id, f]) => isLook(f) && f.id === id && numbered('f', id) && isRealm(f.realmId) && (isRealm(f.toId) || isMonster(f.toId) || Object.hasOwn(cities, f.toId) || Object.hasOwn(sites, f.toId)) && f.toId !== f.realmId && amounts(f.troops, isUnit)
    && (f.bandId === null || typeof f.bandId === 'string' && /^f[1-9]\d*$/.test(f.bandId) && numbered('f', f.bandId) && Number(f.bandId.slice(1)) <= Number(id.slice(1)))
    && isInt(f.departAt) && isInt(f.arriveAt) && f.arriveAt > f.departAt && (f.goneAt === null || (isInt(f.goneAt) && f.goneAt >= f.departAt)))) return [...errors, '들판의 부대가 잘못됐습니다'];
  for (const f of Object.values<any>(s.foes)) if (f.bandId !== null) {
    // 선두는 길에서 먼저 쓰러져 사라질 수 있다.
    const band = Object.values<any>(s.foes).filter(x => x.bandId === f.bandId);
    if (s.foes[f.bandId] && s.foes[f.bandId].bandId !== f.bandId || band.length > content.rules.bandMax
      || band.some(x => x.toId !== f.toId || x.departAt !== f.departAt || x.arriveAt !== f.arriveAt || x !== f && x.realmId === f.realmId)) errors.push('연합 부대가 잘못됐습니다');
  }
  if (!isObj(s.pleas) || !Object.entries<any>(s.pleas).every(([id, p]) => isObj(p) && p.id === id && numbered('p', id) && isRealm(p.realmId) && isInt(p.until) && ['asked', 'taken', 'done', 'failed'].includes(p.state as string)
    && (p.kind === 'trade' ? isResource(p.targetId as string) && isResource(p.take as string) : p.take === '' && (p.kind === 'hunt' ? isMonster(p.targetId) : p.kind === 'avenge' ? isRealm(p.targetId) : p.kind === 'ransom' && typeof p.targetId === 'string')))) errors.push('다른 성의 요청이 잘못됐습니다');
  if (!Array.isArray(s.fallen) || new Set(s.fallen).size !== s.fallen.length || !s.fallen.every((id: any) => isRealm(id) && Object.hasOwn(cities, id) && (cities[id] as any).ownerId === s.playerFactionId)) errors.push('함락한 성의 목록이 잘못됐습니다');
  if (!Array.isArray(s.annals) || !s.annals.every((x: any) => isObj(x) && isInt(x.tick) && ANNALS.includes(x.kind as Annal['kind']) && typeof x.a === 'string')) errors.push('연대기가 잘못됐습니다');
  const life: any = s.world, isPair = (list: any) => Array.isArray(list) && list.length === 2 && list.every(isRealm) && list[0] !== list[1];
  if (!isInt(s.epoch) || !isObj(life) || !isObj(life.lords) || !Object.entries(life.lords).every(isPair) || !isObj(life.rise) || !Object.entries(life.rise).every(([id, n]) => isRealm(id) && isInt(n)) || !Array.isArray(life.pacts) || !life.pacts.every(isPair)
    || !Array.isArray(life.news) || !life.news.every((n: any) => isObj(n) && isInt(n.tick) && ['take', 'raid', 'pact', 'hunt'].includes(n.kind as string) && isRealm(n.a) && (n.kind === 'hunt' ? isMonster(n.b) : isRealm(n.b)))) errors.push('다른 성끼리 벌인 일이 잘못됐습니다');
  const isPlace = (id: unknown) => isMonster(id) || isRealm(id) || Object.hasOwn(s.foes, id as string) || typeof id === 'string' && (Object.hasOwn(cities, id) || Object.hasOwn(sites, id));
  const leading = Object.values<any>(s.armies).map(a => a?.heroId);
  const isHero = (h: any, id: unknown) => {
    const race = isObj(h) && content.races.find(r => r.id === h.raceId), base = isObj(h) ? h.base : null;
    return !!race && h.id === id && typeof id === 'string' && (numbered('h', id) || startHeroes(content, race.id).some(x => x.id === id)) && (h.sex === 'm' || h.sex === 'f') && typeof h.name === 'string' && !!h.name && isInt(h.face) && h.face < content.rules.faces
      && content.roles.some(r => r.id === h.roleId) && content.classes.some(c => c.id === h.classId) && isInt(h.grade) && !!content.grades[h.grade - 1] && isObj(base) && STATS.every(k => isInt(base[k]))
      && isInt(h.xp) && isInt(h.level) && h.level >= 1 && h.level <= content.rules.heroMaxLevel;
  };
  if (!isObj(s.scouts) || !Object.entries<any>(s.scouts).every(([id, x]) => isRealm(id) && isObj(x) && isInt(x.at) && isInt(x.until) && x.until >= x.at && isInt(x.back) && x.back > x.at && (isRealm(x.from) || scenario.cities.some(c => c.id === x.from)))) errors.push('정찰이 잘못됐습니다');
  if (!isObj(s.sieges) || !Object.entries<any>(s.sieges).every(([id, x]) => (isRealm(id) || Object.hasOwn(cities, id)) && isObj(x) && isInt(x.lost) && isInt(x.at) && isInt(x.shield))) errors.push('성의 내구도가 잘못됐습니다');
  if (typeof s.freeHire !== 'boolean' || !isInt(s.freeRerolls)) errors.push('선술집의 무료 횟수가 잘못됐습니다');
  const offered = new Set<string>();
  /** 고용하면 영웅의 ID가 되므로 어디에도 겹치면 안 된다 */
  const isOffer = (h: any) => isHero(h, h?.id) && !('ownerId' in h) && !('cityId' in h) && !Object.hasOwn(s.heroes, h.id) && !offered.has(h.id) && !!offered.add(h.id);
  for (const c of Object.values<any>(cities)) {
    if (c.tavern !== null && !(isObj(c.tavern) && isInt(c.tavern.until) && isInt(c.tavern.paid) && Array.isArray(c.tavern.offers) && c.tavern.offers.every(isOffer))) errors.push(`도시 "${c.id}"의 선술집이 잘못됐습니다`);
    if (!Array.isArray(c.captives) || !c.captives.every(isOffer)) errors.push(`도시 "${c.id}"의 포로가 잘못됐습니다`);
    if (Object.values<any>(s.heroes).filter(h => h?.cityId === c.id).length > content.rules.heroesPerCity) errors.push(`도시 "${c.id}"의 영웅이 너무 많습니다`);
  }
  for (const [id, h] of Object.entries<any>(s.heroes))
    if (!isHero(h, id) || !hasFaction(h.ownerId)
      || (h.cityId === null ? leading.filter(x => x === id).length !== 1 : typeof h.cityId !== 'string' || !Object.hasOwn(cities, h.cityId) || (cities[h.cityId] as any).ownerId !== h.ownerId))
      errors.push(`영웅 "${id}"의 내용이 잘못됐습니다`);
  // 장비: 영웅마다 한 자리에 하나, 옵션은 등급의 상한 안
  if (!isObj(s.items) || !isObj(s.slain)) return [...errors, '장비나 몬스터 목록이 없습니다'];
  const isItem = (x: any, id: unknown) => {
    const grade = isObj(x) && isInt(x.grade) ? content.itemGrades[(x.grade as number) - 1] : undefined;
    return !!grade && x.id === id && typeof id === 'string' && numbered('i', id) && content.itemKinds.some(k => k.id === x.kindId) && isInt(x.plus) && x.plus <= content.rules.enhanceSure + content.rules.enhanceOdds.length
      && amounts(x.options, o => content.options.some(d => d.id === o)) && Object.entries<any>(x.options).every(([o, n]) => n >= 1 && n <= optionMax(content, o, x.grade));
  };
  const happening = isObj(s.event) ? content.events.find(d => d.id === s.event.id) : undefined, done: any = s.event?.done;
  if (s.event !== null && !(happening && isInt(s.event.until) && (done === null || (isObj(done) && !!happening.choices[done.choice as number] && typeof done.won === 'boolean' && (done.item === null || isItem(done.item, (done.item as any)?.id)))))) errors.push('돌발 사건이 잘못됐습니다');
  const worn = new Set<string>(), stocked = new Set<string>();
  for (const [id, x] of Object.entries<any>(s.items)) {
    const hero: any = isObj(x) && typeof x.heroId === 'string' && Object.hasOwn(s.heroes, x.heroId) ? s.heroes[x.heroId] : null, kind = isItem(x, id) ? kindOf(content, x) : null;
    const place = `${x?.heroId}/${kind?.slot}`;
    if (!kind || (x.heroId !== null && (!hero || hero.ownerId !== s.playerFactionId || worn.has(place) || !fits(content, x, hero.classId)))) errors.push(`장비 "${id}"의 내용이 잘못됐습니다`);
    else if (hero) worn.add(place);
  }
  for (const c of Object.values<any>(cities))
    if (!Array.isArray(c.shop) || !c.shop.every((x: any) => isItem(x, x?.id) && !('heroId' in x) && !Object.hasOwn(s.items, x.id) && !stocked.has(x.id) && !!stocked.add(x.id))) errors.push(`도시 "${c.id}"의 상점이 잘못됐습니다`);
  if (!Object.entries(s.slain).every(([id, at]) => isMonster(id) && isInt(at))) errors.push('몬스터의 상태가 잘못됐습니다');
  const kin = (id: unknown) => scenario.monsters.find(m => m.id === id);
  if (!isObj(s.wilds) || !Object.entries<any>(s.wilds).every(([id, x]) => isObj(x) && isMonster(id) && (kin(id)!.boss ? x.like === id : kin(x.like)?.boss === 0 && kin(x.like)!.water === kin(id)!.water) && isInt(x.x) && isInt(x.y) && !!scenario.world && (x.x as number) <= scenario.world.width && (x.y as number) <= scenario.world.height)) errors.push('몬스터의 자리가 잘못됐습니다');
  for (const [id, a] of Object.entries<any>(s.armies)) {
    const hero: any = isObj(a) && typeof a.heroId === 'string' && Object.hasOwn(s.heroes, a.heroId) ? s.heroes[a.heroId] : null;
    if (!hero || a.id !== id || !numbered('a', id) || hero.ownerId !== a.ownerId || hero.cityId !== null || !amounts(a.troops, isUnit)
      || !isPlace(a.toId) || typeof a.homeId !== 'string' || !Object.hasOwn(cities, a.homeId) || (cities[a.homeId] as any).ownerId !== a.ownerId || !isObj(a.from) || !Number.isFinite(a.from.x) || !Number.isFinite(a.from.y) || typeof a.camped !== 'boolean' || (a.camped && a.toId !== a.homeId)
      || !Number.isSafeInteger(a.departAt) || !isInt(a.arriveAt) || a.arriveAt < a.departAt || !isInt(a.fightAt) || a.fightAt < a.arriveAt || !amounts(a.loot, isResource) || !(a.rallyId === null || (typeof a.rallyId === 'string' && numbered('g', a.rallyId)))) errors.push(`부대 "${id}"의 내용이 잘못됐습니다`);
  }
  for (const r of s.reports)
    if (!isObj(r) || typeof r.id !== 'string' || !isInt(r.tick) || !isInt(r.xp) || !isInt(r.levels) || !isInt(r.wounded) || !(r.raceId === undefined || content.races.some(d => d.id === r.raceId)) || typeof r.won !== 'boolean' || typeof r.heroId !== 'string' || typeof r.heroName !== 'string' || typeof r.defend !== 'boolean' || typeof r.title !== 'string' || !Array.isArray(r.heroes) || ![...r.heroes, ...(r.rival === null ? [] : [r.rival])].every((x: any) => isLook(x) && content.races.some(d => d.id === x.raceId)) || !isPlace(r.placeId)
      || ![r.sent, r.left].every(x => amounts(x, isUnit)) || ![r.enemy, r.enemyLeft].every(x => amounts(x, id => isUnit(id) || isMonster(id))) || !(r.wall === null || (isObj(r.wall) && isInt(r.wall.left) && isInt(r.wall.max))) || !isInt(r.health) || !Array.isArray(r.items) || !r.items.every((x: any) => isItem(x, x?.id)) || !amounts(r.loot, isResource)
      || !Array.isArray(r.rounds) || !r.rounds.every(x => Array.isArray(x) && x.length === 2 && x.every(isInt))) errors.push('전투 기록이 잘못됐습니다');
  return errors;
}
