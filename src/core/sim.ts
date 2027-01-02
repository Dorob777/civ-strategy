/* 게임 상태와 규칙. 화면, 실제 시계, Math.random을 쓰지 않는다. 상태는 execute, tick, runClosed로만 바뀐다 */
import { armyPower, nextRandom, resolveBattle, type BattleResult, type BattleUnit, type Power, type Side } from './battle.ts';
import { unitName } from './content.ts';
import type { AgeDef, Amounts, Content, Effect, MonsterDef, RealmDef, Requirement, ScenarioDef, SiteKindDef, Step, UnitDef, WeatherDef, WorldDef } from './content.ts';
import { baseCap, classOf, gradeOf, heroPower, heroStats, recruit, roleStat, type HeroState, type Recruit } from './hero.ts';
import { armsKind, enhanceStep, fits, gearSum, itemGrade, itemOdds, kindOf, rollItem, sellPrice, type Item, type OwnedItem } from './item.ts';
import { bloc, freshWorld, mood, realmAge, realmHero, realmIncome, realmLevel, realmState, realmTroops, type News, type RealmState, type Why, type WorldState } from './realm.ts';

export const SCHEMA = 18;

const TILE = 100;
/** 땅의 모양. 한 글자가 땅 한 칸(TILE)이다. 월드맵을 넓히면 줄과 칸을 더한다 */
const LAND = ['iiissffff', 'iissmmfww', 'ssmmmffww', 'smmmmmcdd', 'fffmmccdd', 'fwwmmcdll', 'wwwfmclll'];
const GROUND: Record<string, string> = { s: 'snow', i: 'ice', f: 'forest', m: 'meadow', c: 'canyon', d: 'desert', w: 'swamp', l: 'lava' };
/** 이 자리의 땅. 시작하는 땅은 늘 초원이다 */
export const landOf = (state: GameState, p: Spot): string => p.x >= state.origin.x && p.x < state.origin.x + TILE && p.y >= state.origin.y && p.y < state.origin.y + TILE ? 'meadow' : GROUND[LAND[Math.max(0, Math.min(LAND.length - 1, Math.floor(p.y / TILE)))]?.[Math.max(0, Math.floor(p.x / TILE))] ?? 'm']!;

/** techs: 배운 연구의 ID */
export interface FactionState { id: string; raceId: string; ageId: string; techs: string[] }
/** 마을의 건물 한 채. 레벨 0은 처음 짓는 중이다. plot: 그 건물의 정해진 자리(plots) 가운데 몇 번째인지 */
export interface Placed { defId: string; level: number; plot: number }
/** 월드맵의 숲과 광산. cityId: 자원을 받는 도시. 주인은 그 도시의 주인이다. left: 주인이 없을 때의 매장량. until: 주인이 있으면 다 캐는 때, 다 캐서 사라졌으면 다시 생기는 때.
    at: 다시 생긴 자리. null이면 자료의 자리다 */
export interface SiteState { id: string; cityId: string | null; level: number; left: number; until: number | null; at: Spot | null }
export type Slot = 'build' | 'research';
export interface CityState {
  jobs: Amounts;
  feastUntil: number;
  governor: { heroId: string; work: string[] } | null;
  id: string;
  name: string;
  ownerId: string | null;
  raceId: string; // 이 성의 종족. 주인이 바뀌어도 그대로다. 건물, 병력, 선술집의 영웅이 모두 이 종족이다
  ageId: string; // 이 도시의 시대. 실제로 쓸 수 있는 시대는 cityAge가 정한다
  slots: Record<Slot, number>; // 처음의 칸과 금화로 늘린 칸. 동시에 할 수 있는 수는 lanesOf로 본다
  buildings: Record<string, Placed>; // 처음부터 있던 건물의 이름은 건물 ID, 새로 지은 것은 b1, b2…
  resources: Amounts;
  accrued: Amounts; // 1이 안 되는 생산량(1/3600 단위). 인구는 'population'
  population: number;
  troops: Amounts; // 주둔군. 병종 ID → 수
  wounded: Amounts; // 병원에서 치료를 기다리는 부상병. 치료 중인 병사는 작업에 있다
  tavern: { offers: Recruit[]; until: number; paid: number } | null; // 선술집에 와 있는 영웅과 떠나는 시각. paid: 그때까지 금화를 내고 다시 뽑은 횟수
  captives: Recruit[]; // 이 성을 함락할 때 사로잡은 영웅. 받아들이거나 처형할 때까지 남는다
  shop: Item[]; // 상점에 나와 있는 장비. 상점을 열 때마다 바뀐다
}
/** finishAt이 null이면 순서를 기다리는 중이다 */
interface TaskBase { id: string; cityId: string; startedAt: number | null; finishAt: number | null; paid: Amounts }
/** at: 도시 안의 건물 이름 */
export interface BuildTask extends TaskBase { kind: 'build'; rushed?: true; buildingId: string; at: string; level: number }
/** population: 훈련하려고 뺀 인구. from: 새로 뽑는 것이 아니라 바꾸는 중인 옛 병종 */
export interface TrainTask extends TaskBase { kind: 'train'; unitId: string; count: number; population: number; from?: string }
export interface ResearchTask extends TaskBase { kind: 'research'; techId: string }
/** 나라가 새 시대를 여는 일. 나라마다 하나 */
export interface NationTask extends TaskBase { kind: 'nation'; ageId: string }
/** 도시 하나가 나라의 시대를 따라가는 일. 도시마다 하나 */
export interface AgeTask extends TaskBase { kind: 'age'; ageId: string }
/** 부상병을 치료한다. 끝나면 주둔군이 된다. 도시마다 하나 */
export interface HealTask extends TaskBase { kind: 'heal'; troops: Amounts }
export interface CraftTask extends TaskBase { kind: 'craft'; recipeId: string; count: number }
export type Task = CraftTask | BuildTask | TrainTask | HealTask | ResearchTask | NationTask | AgeTask;
export type Spot = { x: number; y: number };
/** 성 밖에 나간 부대. homeId: 돌아갈 내 성. from: 이번 길을 떠난 자리. toId: 가는 곳. 내 성이면 들어가고, 남의 곳이면 공격한다.
    rallyId: 함께 싸우는 연합의 이름. 저마다 arriveAt에 닿아 기다리다가, 모두 모이는 fightAt에 싸운다. 혼자면 두 때가 같다. loot: 빼앗아 나르는 자원. 성에 들어갈 때 그 성의 것이 된다.
    camped: 들판(from)에 머물며 다음 명령을 기다린다. 이때 toId는 homeId다 */
export interface ArmyState { id: string; ownerId: string; heroId: string; homeId: string; from: Spot; toId: string; troops: Amounts; departAt: number; arriveAt: number; fightAt: number; rallyId: string | null; camped: boolean; loot: Amounts }
/** 공격받은 성. lost: at 때까지 잃은 내구도. 그 뒤로 조금씩 회복한다. shield: 이때까지 아무도 공격할 수 없다 */
export interface Siege { lost: number; at: number; shield: number }
/** 들판에 나온 다른 성의 영웅과 부대. 자기 성에서 toId까지 곧게 가고, 그 사이에 막아서 싸울 수 있다. toId가 내 성이면 도착해서 공격한다.
    goneAt: 쓰러지거나 도착해 사라진 시각. 이곳으로 오가는 부대가 남아 있는 동안만 지우지 않는다 */
export interface FoeState { bandId: string | null; id: string; realmId: string; name: string; sex: 'm' | 'f'; classId: string; level: number; troops: Amounts; toId: string; departAt: number; arriveAt: number; goneAt: number | null }
/** 다른 성이 먼저 보낸 요청. trade: targetId 자원을 주고 take 자원을 받는다. hunt: 몬스터 targetId를 잡는다. avenge: 성 targetId를 한 번 이긴다. ransom: 포로 targetId를 돌려보낸다.
    state: asked(답을 기다림) → taken(맡음) → done(해냄)이나 failed(못 해냄). 끝난 것은 확인하면 지운다. until: 답하거나 해내야 하는 때 */
export interface Plea { id: string; kind: 'trade' | 'hunt' | 'avenge' | 'ransom'; realmId: string; targetId: string; take: string; state: 'asked' | 'taken' | 'done' | 'failed'; until: number }
/** 내 영지에 생긴 돌발 사건. until: 고르지 않으면 이때 지나간다. done: 고른 뒤의 결과. 확인하면 사건을 지운다 */
export interface Incident { id: string; until: number; done: { choice: number; won: boolean; item: Item | null } | null }
/** 연대기 한 줄. a: 그때의 이름. take: 점령, vassal: 속국으로 삼음, free: 속국을 독립시킴, lost: 성을 잃음, ally: 동맹, broke: 동맹이 깨짐, league: 연합 창설, boss: 보스를 처음 쓰러뜨림, age: 나라의 새 시대 */
export const ANNALS = ['take', 'vassal', 'free', 'lost', 'ally', 'broke', 'league', 'boss', 'age'] as const;
export interface Annal { tick: number; kind: typeof ANNALS[number]; a: string }
/** 전투 장면에 나올 영웅의 모습 */
export interface Look { name: string; raceId: string; sex: 'm' | 'f'; classId: string; level: number; face?: number; /** 직업과 다른 무기를 들었을 때 그 무기 */ arms?: string }
/** 플레이어가 본 전투 기록. defend: 내 성을 지킨 싸움. title: 상대나 장소의 이름. heroes: 우리 영웅들. rival: 상대 영웅. rounds: 라운드마다 남은 [우리, 상대]. xp: 영웅마다 얻은 경험치. levels: 오른 레벨의 합. health: 상대에게 남은 체력(%). items: 주운 장비. wounded: 부상병으로 살아남아 병원에 간 우리 병사. wall: 성이 졌을 때 남은 내구도. 0이면 함락됐다 */
export interface Report {
  id: string; tick: number; ownerId: string; heroId: string; heroName: string; placeId: string; won: boolean; defend: boolean; title: string; heroes: Look[]; rival: Look | null;
  sent: Amounts; left: Amounts; enemy: Amounts; enemyLeft: Amounts; rounds: [number, number][]; xp: number; levels: number; loot: Amounts; health: number; items: Item[]; /** 우리 병력의 종족. 없으면 나라의 종족 */ raceId?: string; wounded: number; wall: { left: number; max: number } | null;
}
export interface GameState {
  schemaVersion: number;
  contentVersion: string;
  tick: number; // 게임 시간(초)
  epoch: number; // 게임을 시작한 실제 시각(유닉스 초). 지금 시각은 epoch + tick이다. 낮과 밤, 다른 성들이 쉬는 시간에 쓴다. 기기 시계에 맞추는 것은 app이 한다
  rng: number; // 난수 상태
  nextId: number;
  scenarioId: string;
  playerFactionId: string;
  origin: { x: number; y: number }; // 월드맵에서 시작하는 땅의 왼쪽 위. 새 게임마다 다르다
  factions: Record<string, FactionState>;
  cities: Record<string, CityState>;
  sites: Record<string, SiteState>;
  tasks: Record<string, Task>; // 넣은 순서대로 진행한다
  heroes: Record<string, HeroState>;
  freeHire: boolean; // 첫 영웅을 아직 고용하지 않아 무료인지
  freeRerolls: number; // 선술집의 영웅을 무료로 다시 뽑을 수 있는 남은 횟수
  armies: Record<string, ArmyState>;
  items: Record<string, OwnedItem>;
  realms: Record<string, RealmState>; // 플레이어와 얽힌 다른 성. 점령한 성은 cities에 있다
  world: WorldState; // 다른 성끼리 벌인 일
  league: { name: string; cityId: string } | null; // 플레이어가 창설한 연합. 모든 동맹이 들어 있고 cityId가 연합장인 성이다
  pleas: Record<string, Plea>;
  event: Incident | null;
  fallen: string[]; // 함락한 뒤 직접 다스릴지 속국으로 삼을지 아직 정하지 않은 성. 정하기 전에는 내 성이다
  annals: Annal[]; // 최근 것이 앞. ANNALS_MAX개까지
  foes: Record<string, FoeState>;
  scouts: Record<string, { from: string; at: number; back: number; until: number }>; // 정찰하는 다른 성마다. from의 정찰병이 at에 닿아 확인하고 back에 돌아온다. at부터 until까지 그 성의 병력이 보인다
  sieges: Record<string, Siege>; // 성마다. 공격받은 적이 없으면 없다
  slain: Record<string, number>; // 쓰러진 몬스터 → 다시 나타나는 시각
  wilds: Record<string, Spot & { like: string }>; // 한 번이라도 쓰러졌던 몬스터가 지금 있는 자리와, 어느 몬스터의 모습과 레벨로 나타났는지. 보스는 자리만 바뀐다
  reports: Report[]; // 최근 것이 앞. REPORTS_MAX개까지
}

export type Command =
  | { type: 'jobs'; cityId: string; jobs: Amounts }
  | { type: 'feast'; cityId: string }
  | { type: 'governor'; cityId: string; heroId: string | null; work: string[] }
  | { type: 'craft'; cityId: string; recipeId: string; count: number }
  | { type: 'rush'; taskId: string }
  | { type: 'build'; cityId: string; buildingId: string; plot: number }
  | { type: 'upgrade'; cityId: string; at: string } // 있는 건물을 올린다
  | { type: 'slot'; cityId: string; kind: Slot } // 건설이나 연구를 동시에 하나 더 할 수 있게 한다
  | { type: 'train'; cityId: string; unitId: string; count: number }
  | { type: 'convert'; cityId: string; from: string; unitId: string; count: number }
  | { type: 'heal'; cityId: string; troops: Amounts }
  | { type: 'scout'; realmId: string } // 정찰병이 남은 가장 가까운 내 성에서 보낸다
  | { type: 'research'; cityId: string; techId: string }
  | { type: 'advance'; cityId: string; kind: 'nation' | 'age' }
  | { type: 'hire'; cityId: string; heroId: string }
  | { type: 'reroll'; cityId: string } // 선술집의 영웅을 모두 새로 뽑는다
  | { type: 'exchange'; cityId: string; give: string; take: string; amount: number } // 시장에서 give를 amount만큼 내고 take를 받는다
  | { type: 'dismiss'; cityId: string; heroId: string }
  | { type: 'captive'; cityId: string; heroId: string; accept: boolean } // 사로잡은 영웅을 받아들이거나 처형한다
  | { type: 'cancelTask'; taskId: string }
  | { type: 'browse'; cityId: string } // 상점을 연다. 열 때마다 장비가 바뀐다
  | { type: 'buy'; cityId: string; itemId: string; heroId: string | null } // heroId가 null이면 보관함에 넣는다
  | { type: 'sell'; cityId: string; itemId: string }
  | { type: 'equip'; cityId: string; itemId: string; heroId: string | null } // heroId가 null이면 벗긴다
  | { type: 'enhance'; cityId: string; itemId: string }
  | { type: 'trade'; cityId: string; realmId: string; give: string; take: string }
  | { type: 'plea'; pleaId: string; accept: boolean } // 요청에 답한다. 끝난 요청에는 어느 쪽이든 확인했다는 뜻이다
  | { type: 'event'; choice: number } // 돌발 사건에서 고른다. 끝난 사건에는 확인했다는 뜻이다
  | { type: 'vassal'; cityId: string; accept: boolean } // 점령했던 성을 속국으로 삼거나, 직접 다스리기로 정한다
  | { type: 'propose'; realmId: string } // 동맹을 제안한다. 거절당할 수 있다
  | { type: 'answer'; realmId: string; accept: boolean } // 상대의 제안에 답한다. 동맹이 깨진 소식에는 어느 쪽이든 확인했다는 뜻이다
  | { type: 'breakPact'; realmId: string } // 속국이면 독립시킨다
  | { type: 'league'; cityId: string; name: string } // 연합을 창설한다. 이미 있으면 이름과 연합장인 성을 바꾼다
  | { type: 'rally'; marches: March[] } // 여러 영웅이 연합해 보스를 사냥한다
  | { type: 'recall'; heroId: string } // 밖에 나간 부대를 제 성으로 돌린다
  | March;
/** 들판에 머무는 영웅에게도 쓴다. 그때 fromCityId는 그 부대의 homeId고, troops는 부대 전부다 */
export interface March { type: 'march'; fromCityId: string; toId: string; heroId: string; troops: Amounts }
export type Result = { ok: true } | { ok: false; reason: string };
const fail = (reason: string): Result => ({ ok: false, reason });
const own = <T>(map: Record<string, T>, id: string): T | undefined => Object.hasOwn(map, id) ? map[id] : undefined;

export const NAME_MAX = 12;
const REPORTS_MAX = 20, ANNALS_MAX = 200;
const HOUR = 3600;

export const startSlots = (content: Content): Record<Slot, number> => ({ build: content.rules.buildQueue, research: content.rules.researchQueue });
/** 칸을 하나 늘리는 값. 다 늘렸으면 undefined */
export const slotPrice = (content: Content, city: CityState, kind: Slot): Amounts | undefined => content.rules.slotPrices[kind][city.slots[kind] - startSlots(content)[kind]];

/** raceId: 플레이어가 고른 종족. 같은 종족이던 상대는 플레이어의 원래 종족을 대신 맡는다 */
export function newGame(content: Content, scenarioId: string, seed: number, raceId?: string): GameState {
  const s = content.scenarios.find(x => x.id === scenarioId);
  if (!s) throw new Error(`없는 시나리오: ${scenarioId}`);
  const usual = s.factions.find(f => f.id === s.playerFactionId)!.raceId, race = raceId ?? usual;
  const [right, rng] = nextRandom(seed), [down, next] = nextRandom(rng), room = (n: number, v: number) => Math.floor(v * (n - s.world!.size + 1));
  // 내 성의 이름은 세계의 도시 가운데 하나다. 그 이름이던 다른 성은 내 성의 본래 이름을 쓴다
  const home = s.cities.find(c => c.ownerId === s.playerFactionId), twin = s.realms[Math.floor(nextRandom(next)[0] * (s.realms.length + 1))];
  return {
    schemaVersion: SCHEMA,
    contentVersion: content.version,
    tick: 0,
    epoch: 0,
    rng: seed >>> 0,
    nextId: 1,
    scenarioId,
    playerFactionId: s.playerFactionId,
    origin: s.world ? { x: room(s.world.width, right), y: room(s.world.height, down) } : { x: 0, y: 0 },
    factions: Object.fromEntries(s.factions.map(f => [f.id, { id: f.id, raceId: f.id === s.playerFactionId ? race : f.raceId === race ? usual : f.raceId, ageId: f.ageId, techs: [] }])),
    cities: Object.fromEntries(s.cities.map(c => [c.id, {
      id: c.id, name: c === home && twin ? twin.name : c.name, ownerId: c.ownerId, raceId: c.ownerId === s.playerFactionId ? race : (r => r === race ? usual : r ?? 'human')(s.factions.find(f => f.id === c.ownerId)?.raceId), ageId: c.ageId,
      slots: startSlots(content), jobs: {}, feastUntil: 0, governor: null,
      buildings: settle(content, Object.fromEntries(content.buildings.map(b => [b.id, b.startLevel]))),
      resources: Object.fromEntries(content.resources.map(r => [r.id, r.start])),
      accrued: {},
      population: content.rules.startPopulation,
      troops: { ...c.troops },
      wounded: {},
      tavern: null,
      captives: [],
      shop: [],
    }])),
    sites: Object.fromEntries(s.sites.map(x => [x.id, { id: x.id, cityId: null, level: x.level, left: content.siteKinds.find(k => k.id === x.kindId)!.levels[x.level - 1]!.reserve, until: null, at: null }])),
    tasks: {},
    heroes: {},
    freeHire: true,
    freeRerolls: content.rules.rerollFree,
    armies: {},
    items: {},
    slain: {},
    wilds: {},
    pleas: {},
    event: null,
    fallen: [],
    annals: [],
    foes: {},
    scouts: {},
    sieges: {},
    realms: home && twin ? { [twin.id]: { ...realmState({ realms: {} }, twin.id), name: home.name } } : {},
    world: freshWorld(),
    league: null,
    reports: [],
  };
}

// ---- 마을의 자리 ----

export const buildingDef = (content: Content, id: string) => content.buildings.find(b => b.id === id)!;
/** 이 건물을 지금 지을 수 있는 빈자리의 번호들. 열리지 않은 자리는 뺀다 */
export function openPlots(content: Content, city: CityState, buildingId: string): number[] {
  const town = levelOf(city, 'town'), used = Object.values(city.buildings).filter(b => b.defId === buildingId).map(b => b.plot);
  return (buildingDef(content, buildingId)?.plots ?? []).flatMap((p, i) => p.town <= town && !used.includes(i) ? [i] : []);
}
/** 건물을 종류마다 한 채씩 첫 자리에 세운다 */
export const settle = (content: Content, levels: Amounts): Record<string, Placed> =>
  Object.fromEntries(content.buildings.filter(b => levels[b.id] && b.plots.length).map(b => [b.id, { defId: b.id, level: levels[b.id]!, plot: 0 }]));

// ---- 읽기 ----

/** 이때(게임 시각)가 밤인지 */
export const isNight = (state: GameState, content: Content, at = state.tick): boolean => Math.floor((state.epoch + at) / content.rules.daySeconds) % 2 === 1;
/** 낮밤이 바뀔 때까지 남은 시간(초) */
export const untilTurn = (state: GameState, content: Content): number => content.rules.daySeconds - (state.epoch + state.tick) % content.rules.daySeconds;
/** 이때 다른 성들이 쉬는지. 한국시간은 세계 표준시보다 9시간 빠르다 */
export function resting(state: GameState, content: Content, at = state.tick): boolean {
  const { restFrom, restTo } = content.rules, hour = Math.floor((state.epoch + at) / HOUR + 9) % 24;
  return restFrom <= restTo ? hour >= restFrom && hour < restTo : hour >= restFrom || hour < restTo;
}
export const scenario = (state: GameState, content: Content) => content.scenarios.find(s => s.id === state.scenarioId)!;
export const siteDef = (state: GameState, content: Content, id: string) => scenario(state, content).sites.find(x => x.id === id)!;
export const siteKind = (state: GameState, content: Content, id: string) => { const { kindId } = siteDef(state, content, id); return content.siteKinds.find(k => k.id === kindId)!; };
/** 다 캐서 사라진 숲이나 광산인지 */
export const siteGone = (x: SiteState): boolean => x.cityId === null && x.until !== null;
/** 처음부터 끝까지 캐는 데 걸리는 시간(초) */
export const siteSeconds = (kind: SiteKindDef, level: number, left = kind.levels[level - 1]!.reserve): number => Math.ceil(left * 60 / kind.levels[level - 1]!.perMinute);
/** 지금 남은 매장량 */
export const siteLeft = (state: GameState, content: Content, x: SiteState): number => x.cityId === null ? x.left : Math.min(x.left, Math.floor((x.until! - state.tick) * siteKind(state, content, x.id).levels[x.level - 1]!.perMinute / 60));
export const citySites = (state: GameState, cityId: string) => Object.values(state.sites).filter(x => x.cityId === cityId);
export const placeName = (state: GameState, content: Content, id: string): string => own(state.cities, id)?.name ?? realmName(state, content, id) ?? monster(state, content, id)?.name ?? own(state.foes, id)?.name ?? siteDef(state, content, id).name;
export const realm = (state: GameState, content: Content, id: string): RealmDef | undefined => own(state.cities, id) ? undefined : scenario(state, content).realms.find(r => r.id === id);
const realmName = (state: GameState, content: Content, id: string) => realmState(state, id).name ?? realm(state, content, id)?.name;
/** 자료에 적힌 본래의 몬스터. 전투 기록과 소식에는 그때의 모습이 이 ID로 남는다 */
export const breed = (state: GameState, content: Content, id: string): MonsterDef | undefined => scenario(state, content).monsters.find(m => m.id === id);
/** 지금 월드맵에 있는 몬스터. 쓰러졌다 다시 나타난 것은 다른 종류와 레벨일 수 있다. 자리는 position으로 읽는다 */
export const monster = (state: GameState, content: Content, id: string): MonsterDef | undefined => { const now = own(state.wilds, id), m = breed(state, content, now?.like ?? id); return m && now ? { ...m, id } : m; };
export const monsters = (state: GameState, content: Content): MonsterDef[] => scenario(state, content).monsters.map(m => own(state.wilds, m.id) ? monster(state, content, m.id)! : m);
/** 이곳에서 싸울 몬스터. 숲과 광산은 레벨이 가장 가까운 몬스터가 지킨다 */
export function preyAt(state: GameState, content: Content, id: string): MonsterDef | undefined {
  const site = own(state.sites, id);
  if (!site) return monster(state, content, id);
  const all = scenario(state, content).monsters.filter(m => !m.boss && !m.water), off = Math.min(...all.map(m => Math.abs(m.level - site.level))), like = all.filter(m => Math.abs(m.level - site.level) === off);
  return like[Math.floor(luckAt(id, site.level) * like.length)];
}
/** 이 부대가 떠나온 성. 그 사이에 점령됐어도 찾는다 */
export const foeHome = (state: GameState, content: Content, foe: FoeState): RealmDef => scenario(state, content).realms.find(r => r.id === foe.realmId)!;
/** 쓰러진 몬스터가 다시 나타날 때까지 남은 시간(초). 살아 있으면 0 */
export const respawnIn = (state: GameState, id: string): number => Math.max(0, (own(state.slain, id) ?? 0) - state.tick);
/** 도시나 자원지의 주인. 몬스터는 주인이 없다 */
export function ownerOf(state: GameState, id: string): string | null {
  const cityId = own(state.sites, id)?.cityId;
  return cityId === undefined ? own(state.cities, id)?.ownerId ?? null : cityId === null ? null : state.cities[cityId]!.ownerId;
}
/** 도시에 있는 이 종류의 건물 가운데 가장 높은 레벨 */
export const levelOf = (city: CityState, buildingId: string): number => Math.max(0, ...Object.values(city.buildings).filter(b => b.defId === buildingId).map(b => b.level));

/** 동맹을 맺은 성의 ID */
export const allied = (state: GameState): string[] => Object.entries(state.realms).filter(([id, r]) => r.ally && !Object.hasOwn(state.cities, id)).map(([id]) => id);
/** 내 속국의 ID */
export const vassals = (state: GameState): string[] => Object.entries(state.realms).filter(([id, r]) => r.vassal && !Object.hasOwn(state.cities, id)).map(([id]) => id);
/** 서로 공격하지 않는 성인지: 동맹이거나 속국 */
export const friendly = (state: GameState, id: string): boolean => { const r = realmState(state, id); return r.ally || r.vassal; };
/** 이 성들이 한 시간에 버는 자원의 percent% */
function cut(state: GameState, content: Content, ids: string[], percent: number): Amounts {
  const sum: Amounts = {};
  for (const def of scenario(state, content).realms) if (ids.includes(def.id)) add(sum, realmIncome(state, content, def)); // 방금 함락해 아직 내 성인 곳도 미리 셈한다
  return Object.fromEntries(Object.entries(sum).map(([id, n]) => [id, Math.floor(n * percent / 100)]));
}
/** 연합장이 한 시간에 받는 자원: 연합에 든 성들의 수입 가운데 정해진 몫 */
export const leagueIncome = (state: GameState, content: Content): Amounts => state.league ? cut(state, content, allied(state), content.rules.leagueShare) : {};
/** 속국들이 한 시간에 바치는 자원 */
export const tribute = (state: GameState, content: Content, ids = vassals(state)): Amounts => cut(state, content, ids, content.rules.vassalShare);
/** 이 주인의 첫 성과 성의 수. 자주 불리므로 목록을 새로 만들지 않는다 */
function seatOf(state: GameState, ownerId: string | null): { first: string; count: number } {
  let first = '', count = 0;
  for (const id in state.cities) if (state.cities[id]!.ownerId === ownerId && count++ === 0) first = id;
  return { first, count };
}
/** 이 성의 금화 생산에서 빠지는 유지비(%). 성이 많고 첫 성에서 멀수록 크다. 이미 가진 자원은 줄이지 않는다 */
export function upkeep(state: GameState, content: Content, city: CityState, { first, count } = seatOf(state, city.ownerId)): number {
  if (city.ownerId === null) return 0;
  const { upkeepCity, upkeepFar, upkeepMax } = content.rules, b = position(state, content, city.id);
  const a = position(state, content, first);
  return Math.min(upkeepMax, upkeepCity * (count - 1) + Math.floor(Math.hypot(a.x - b.x, a.y - b.y) / upkeepFar));
}
/** 종족의 특색과 나라가 배운 연구의 효과를 더한 값. raceId: 그 성이나 병력, 영웅의 종족 */
export function nationStats(state: GameState, content: Content, factionId: string | null, raceId: string): Amounts {
  const sum: Amounts = {};
  if (factionId === null) return sum;
  const { techs } = state.factions[factionId]!;
  const include = (d: { effects: Effect[] }) => { for (const e of d.effects) sum[e.stat] = (sum[e.stat] ?? 0) + e.value; };
  include(content.races.find(r => r.id === raceId)!);
  if (techs.length) for (const x of content.techs) if (techs.includes(x.id)) include(x);
  return sum;
}

export function untilWeather(state: GameState, content: Content): number {
  const n = content.rules.weatherSeconds;
  return n ? n - (state.epoch + state.tick) % n : Infinity;
}

/** 이 자리의 날씨 */
export function skyOver(state: GameState, content: Content, p: Spot, at = state.tick): WeatherDef {
  if (!content.rules.weatherSeconds) return content.weathers[0]!;
  const land = landOf(state, p), mark = Math.floor((state.epoch + at) / content.rules.weatherSeconds);
  const list = content.weathers.filter(w => !w.lands || w.lands.includes(land));
  let n = luckAt('weather-' + land, mark) * list.reduce((sum, w) => sum + w.weight, 0);
  for (const w of list) if ((n -= w.weight) < 0) return w;
  return content.weathers[0]!;
}

export function weatherAt(state: GameState, content: Content, cityId: string, at = state.tick): WeatherDef {
  return content.rules.weatherSeconds ? skyOver(state, content, position(state, content, cityId, at), at) : content.weathers[0]!;
}

const working = (state: GameState, city: CityState) => city.governor && state.heroes[city.governor.heroId]?.cityId === city.id;
type Reason = { name: string; value: number };
function moodValue(state: GameState, city: CityState, happy: number, why?: Reason[]) {
  let n = 50 + happy;
  if (city.feastUntil > state.tick) { n += 20; why?.push({ name: '잔치', value: 20 }); }
  if (working(state, city)) { n += 8; why?.push({ name: '태수', value: 8 }); }
  if (city.ownerId && state.factions[city.ownerId]!.raceId !== city.raceId) { n -= 10; why?.push({ name: '다른 종족', value: -10 }); }
  if ((state.sieges[city.id]?.shield ?? 0) > state.tick) { n -= 15; why?.push({ name: '패전', value: -15 }); }
  return Math.min(100, Math.max(0, n));
}

export function happiness(state: GameState, content: Content, city: CityState) {
  const why: Reason[] = [{ name: '기본', value: 50 }];
  const include = (x: { name: string; effects: Effect[] }, count: number) => {
    for (const e of x.effects) if (e.stat === 'happy' && count) why.push({ name: x.name, value: e.value * count });
  };
  for (const j of content.jobs) include(j, city.jobs[j.id] ?? 0);
  include(weatherAt(state, content, city.id), 1);
  return { value: moodValue(state, city, why.reduce((n, r) => n + r.value, -50), why), why };
}

/** 도시의 건물과 자원지, 나라의 연구 효과를 모두 더하고, 생산에는 연구와 머무는 영웅의 %를 곱한 값 */
export function cityStats(state: GameState, content: Content, city: CityState, seat = seatOf(state, city.ownerId), sites = citySites(state, city.id)): Amounts {
  const sum = nationStats(state, content, city.ownerId, city.raceId);
  const include = (buildingId: string, level: number) => { if (level) for (const e of buildingDef(content, buildingId).levels[level - 1]!.effects) sum[e.stat] = (sum[e.stat] ?? 0) + e.value; };
  for (const b of Object.values(city.buildings)) include(b.defId, b.level);
  for (const x of sites) {
    const kind = siteKind(state, content, x.id), stat = `produce:${kind.resourceId}`;
    sum[stat] = (sum[stat] ?? 0) + kind.levels[x.level - 1]!.perMinute * 60;
    if (kind.find) sum[`find:${kind.find.resourceId}`] = (sum[`find:${kind.find.resourceId}`] ?? 0) + kind.find.base + kind.find.perLevel * (x.level - 1);
  }
  for (const id in city.jobs) for (const e of content.jobs.find(j => j.id === id)!.effects) sum[e.stat] = (sum[e.stat] ?? 0) + city.jobs[id]! * e.value;
  if (content.rules.weatherSeconds) for (const e of weatherAt(state, content, city.id).effects) sum[e.stat] = (sum[e.stat] ?? 0) + e.value;
  const happy = (moodValue(state, city, sum.happy ?? 0) - 50) / 5;
  if (happy && sum.popGrow) sum.popGrow = Math.floor(sum.popGrow * (100 + happy) / 100);
  let percent = 100;
  for (const h of cityHeroes(state, city.id)) {
    percent += roleStat(content, h, 'produce');
    sum.researchSpeed = (sum.researchSpeed ?? 0) + roleStat(content, h, 'research');
  }
  for (const key in sum) if (key.startsWith('produce:')) {
    const rate = Math.floor(sum[key]! * (percent + (sum['boost:' + key.slice(8)] ?? 0)) / 100);
    sum[key] = happy ? Math.floor(rate * (100 + happy) / 100) : rate;
  }
  if (sum['produce:gold']) sum['produce:gold'] = Math.floor(sum['produce:gold'] * (100 - upkeep(state, content, city, seat)) / 100);
  return sum;
}

export const cityHeroes = (state: GameState, cityId: string) => Object.values(state.heroes).filter(h => h.cityId === cityId);
/** 이 성의 자리를 차지하는 영웅의 수. 나가 있는 영웅은 돌아올 자리를, 오고 있는 영웅은 머물 자리를 맡아 둔다 */
export const housed = (state: GameState, cityId: string): number =>
  cityHeroes(state, cityId).length + Object.values(state.armies).filter(a => a.homeId === cityId || a.toId === cityId).length;
export const heroItems = (state: GameState, heroId: string): OwnedItem[] => Object.values(state.items).filter(x => x.heroId === heroId);
/** 이 영웅이 입은 장비의 합 */
export const gear = (state: GameState, content: Content, heroId: string): Amounts => gearSum(content, heroItems(state, heroId));
export const troopCap = (state: GameState, content: Content, hero: HeroState): number =>
  Math.floor(baseCap(content, hero) * (100 + (nationStats(state, content, hero.ownerId, hero.raceId).troopCap ?? 0) + (gear(state, content, hero.id).troopCap ?? 0)) / 100);
export const xpNeeded = (content: Content, level: number): number => Math.floor(content.rules.heroXp * level ** 1.5);

// ---- 자원 ----

const allies = (state: GameState, city: CityState): CityState[] => [city, ...Object.values(state.cities).filter(c => c !== city && c.ownerId !== null && c.ownerId === city.ownerId)];
/** 이 도시가 쓸 수 있는 자원. 성마다 따로 보관하지만 나라의 모든 성의 것을 함께 쓴다 */
export function stock(state: GameState, city: CityState): Amounts {
  const sum: Amounts = {};
  for (const c of allies(state, city)) add(sum, c.resources);
  return sum;
}
/** 이 도시의 것을 먼저 쓰고 모자라면 다른 성에서 가져온다. 모자라지 않는지는 먼저 확인한다 */
function pay(state: GameState, city: CityState, cost: Amounts) {
  for (let [id, left] of Object.entries(cost)) for (const c of allies(state, city)) {
    const n = Math.min(left, c.resources[id] ?? 0);
    if (n) c.resources[id]! -= n;
    left -= n;
  }
}
/** 이 도시부터 차례로 창고에 담고, 다 담지 못한 양을 돌려준다. 금화는 한도가 없다 */
function stow(state: GameState, content: Content, city: CityState, goods: Amounts): number {
  let over = 0;
  for (let [id, left] of Object.entries(goods)) {
    for (const c of allies(state, city)) {
      const room = content.resources.find(r => r.id === id)!.unlimited ? left : Math.max(0, (cityStats(state, content, c).store ?? 0) - (c.resources[id] ?? 0)), n = Math.min(left, room);
      add(c.resources, { [id]: n });
      left -= n;
    }
    over += left;
  }
  return over;
}
export const headcount = (troops: Amounts): number => Object.values(troops).reduce((a, b) => a + b, 0);

export const cityTasks = <K extends Task['kind']>(state: GameState, cityId: string, kind: K) =>
  Object.values(state.tasks).filter((t): t is Extract<Task, { kind: K }> => t.cityId === cityId && t.kind === kind);

/** 이 부대의 종족. 떠나온 성의 종족이다 */
export const armyRace = (state: GameState, a: Pick<ArmyState, 'homeId'>): string => state.cities[a.homeId]!.raceId;
/** 화면과 알림에 쓰는 작업 이름 */
export function taskName(state: GameState, content: Content, t: Task): string {
  const age = (id: string) => `${content.ages.find(a => a.id === id)!.name} 시대`;
  switch (t.kind) {
    case 'craft': return `${content.resources.find(r => r.id === t.recipeId)!.name} ${t.count}개`;
    case 'build': return `${content.buildings.find(b => b.id === t.buildingId)!.name} Lv.${t.level}`;
    case 'train': { const name = (id: string) => unitName(content, state.cities[t.cityId]!.raceId, id); return `${t.from ? `${name(t.from)} → ` : ''}${name(t.unitId)} ${t.count}명`; }
    case 'heal': return `부상병 ${headcount(t.troops)}명 치료`;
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

/** 도시의 속도 효과를 반영한 시간(초). seconds: 자료에 적힌 시간. buildingId: 훈련소나 병원. 그 레벨만큼 빨라진다 */
export function taskTime(state: GameState, content: Content, city: CityState, kind: Task['kind'], seconds: number, buildingId = ''): number {
  const stat = { craft: 'craftSpeed', build: 'buildSpeed', train: 'trainSpeed', heal: '', research: 'researchSpeed', nation: '', age: '' }[kind];
  const stats = cityStats(state, content, city);
  return Math.ceil(seconds * 100 / (100 + (stats[stat] ?? 0) + (stats[`drill:${buildingId}`] ?? 0)));
}

/** 이 건물을 새로 지을 수 없는 이유. 지을 수 있으면 null */
export function buildBlock(state: GameState, content: Content, city: CityState, buildingId: string): string | null {
  const def = buildingDef(content, buildingId);
  if (!def) return '없는 건물입니다';
  if (!openPlots(content, city, buildingId).length) {
    const next = def.plots.find((p, i) => p.town > levelOf(city, 'town') && !Object.values(city.buildings).some(b => b.defId === buildingId && b.plot === i));
    return def.plots.length < 2 ? '한 도시에 하나만 지을 수 있습니다' : next ? `중앙성 레벨 ${next.town}에 자리가 하나 더 열립니다` : '지을 자리를 모두 썼습니다';
  }
  return levelBlock(state, content, city, buildingId, 0);
}
/** 있는 건물을 한 레벨 올릴 수 없는 이유. 올릴 수 있으면 null */
export function upgradeBlock(state: GameState, content: Content, city: CityState, at: string): string | null {
  const b = own(city.buildings, at);
  if (!b) return '없는 건물입니다';
  if (cityTasks(state, city.id, 'build').some(t => t.at === at)) return '이미 건설 중이거나 순서를 기다리고 있습니다';
  return levelBlock(state, content, city, b.defId, b.level);
}
function levelBlock(state: GameState, content: Content, city: CityState, buildingId: string, level: number): string | null {
  const next = buildingDef(content, buildingId).levels[level];
  if (!next) return '최고 레벨입니다';
  if (cityTasks(state, city.id, 'build').length >= lanesOf(state, content, city, 'build')) return '건설 칸이 모두 찼습니다';
  return stepBlock(state, content, city, next);
}
const stepBlock = (state: GameState, content: Content, city: CityState, step: Step): string | null =>
  step.requires.every(r => meets(state, content, city, r)) ? shortage(state, content, city, step.cost) : '필요한 조건을 채우지 못했습니다';
export function shortage(state: GameState, content: Content, city: CityState, cost: Amounts): string | null {
  const have = stock(state, city), short = content.resources.filter(r => (have[r.id] ?? 0) < (cost[r.id] ?? 0));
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
  if (def.raceId && def.raceId !== city.raceId && (cityStats(state, content, city).researchSpeed ?? 0) < content.rules.foreignSpeed) return `다른 종족의 연구는 연구 속도가 +${content.rules.foreignSpeed}% 이상인 성에서 할 수 있습니다`;
  if (cityTasks(state, city.id, 'research').length >= city.slots.research) return '연구 칸이 모두 찼습니다';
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

/** 차례를 함께 기다리는 줄. 훈련은 훈련소마다 한 줄이고, 건설과 연구는 칸마다 따로 진행하므로 기다리지 않는다. 줄이 다르면 함께 진행한다 */
export const laneOf = (content: Content, t: Task): string => t.kind === 'train' ? `train:${content.units.find(u => u.id === t.unitId)?.buildingId}` : t.kind === 'build' || t.kind === 'research' ? `${t.kind}:${t.id}` : t.kind;
const times = (cost: Amounts, n: number): Amounts => Object.fromEntries(Object.entries(cost).map(([id, v]) => [id, v * n]));

/** 지금 동시에 할 수 있는 건설이나 연구의 수. 건설은 도시의 시대가 오를 때마다 늘고, 금화로 늘린 칸(slots)은 그대로 더해진다 */
export const lanesOf = (state: GameState, content: Content, city: CityState, kind: Slot): number => city.slots[kind] + (kind === 'build' ? content.rules.buildPerAge * content.ages.filter(a => a.order < cityAge(state, content, city).order).length : 0);
/** 지금 훈련할 수 없는 이유. 할 수 있으면 null */
export function trainBlock(state: GameState, content: Content, city: CityState, unitId: string, count: number, from?: string): string | null {
  const def = content.units.find(u => u.id === unitId);
  if (!def) return '없는 병종입니다';
  if (from !== undefined && !olderUnits(content, unitId).some(u => u.id === from)) return '이 병종으로 바꿀 수 없습니다';
  if (!Number.isSafeInteger(count) || count < 1) return `${from ? '바꿀' : '훈련할'} 수를 정해 주세요`;
  if (from !== undefined && count > (own(city.troops, from) ?? 0)) return '병력이 부족합니다';
  if (!meets(state, content, city, { type: 'age', id: def.ageId })) return '아직 훈련할 수 없는 시대입니다';
  const hall = buildingDef(content, def.buildingId);
  if (!levelOf(city, hall.id)) return `${hall.name}을(를) 먼저 지어 주세요`;
  if (cityTasks(state, city.id, 'train').filter(t => laneOf(content, t) === `train:${hall.id}`).length >= content.rules.trainQueue) return '이 훈련소의 훈련 대기열이 가득 찼습니다';
  if (from === undefined && city.population < def.population * count) return '인구가 부족합니다';
  return shortage(state, content, city, times(from ? convertStep(content, from, unitId).cost : def.cost, count));
}
/** 이 병종으로 바꿀 수 있는 지난 시대의 병종들. 오래된 것부터 */
export function olderUnits(content: Content, unitId: string): UnitDef[] {
  const before = content.units.find(u => u.next === unitId);
  return before ? [...olderUnits(content, before.id), before] : [];
}
/** 옛 병종 1명을 바꾸는 값과 시간: 새로 훈련할 때와의 차이. 새 병종에 덜 드는 자원은 돌려받지 않는다 */
export function convertStep(content: Content, from: string, to: string): { cost: Amounts; time: number } {
  const a = content.units.find(u => u.id === from)!, b = content.units.find(u => u.id === to)!;
  return { cost: Object.fromEntries(Object.entries(b.cost).map(([id, n]) => [id, n - (a.cost[id] ?? 0)] as const).filter(([, n]) => n > 0)), time: b.time - a.time };
}

/** 병원에 남은 자리. 치료 중인 병사도 자리를 쓴다 */
export const freeBeds = (state: GameState, content: Content, city: CityState): number =>
  Math.max(0, (cityStats(state, content, city).beds ?? 0) - headcount(city.wounded) - cityTasks(state, city.id, 'heal').reduce((n, t) => n + headcount(t.troops), 0));
/** 이 부상병들을 치료하는 값과 시간 */
export function healStep(content: Content, troops: Amounts): { cost: Amounts; time: number } {
  const cost: Amounts = {}, list = content.units.filter(u => troops[u.id]);
  for (const u of list) add(cost, times(u.cost, troops[u.id]!));
  return { cost: Object.fromEntries(Object.entries(cost).map(([id, n]) => [id, Math.ceil(n * content.rules.healCost)])), time: Math.max(1, Math.ceil(list.reduce((n, u) => n + u.time * troops[u.id]!, 0) * content.rules.healTime)) };
}
/** 지금 치료할 수 없는 이유. 할 수 있으면 null */
export function healBlock(state: GameState, content: Content, city: CityState, troops: Amounts): string | null {
  if (!levelOf(city, 'hospital')) return '병원을 먼저 지어 주세요';
  if (cityTasks(state, city.id, 'heal').length) return '먼저 온 부상병을 치료하고 있습니다';
  if (Object.entries(troops).some(([id, n]) => !Number.isSafeInteger(n) || n < 0 || n > (own(city.wounded, id) ?? 0))) return '부상병이 부족합니다';
  return headcount(troops) ? shortage(state, content, city, healStep(content, troops).cost) : '치료할 부상병을 정해 주세요';
}
/** 싸움에서 쓰러진 병사 일부를 병원에 눕히고 그 수를 돌려준다. 자리가 모자라면 훈련에 오래 걸리는 병종부터 살린다 */
function admit(state: GameState, content: Content, city: CityState, before: Amounts, after: Amounts): number {
  let room = freeBeds(state, content, city), saved = 0;
  for (const u of content.units.toSorted((a, b) => b.time - a.time)) {
    const n = Math.min(room, Math.round(Math.max(0, (before[u.id] ?? 0) - (after[u.id] ?? 0)) * content.rules.woundShare));
    add(city.wounded, { [u.id]: n });
    room -= n;
    saved += n;
  }
  return saved;
}

/** 이 성의 병력을 볼 수 있는지. 다른 성은 동맹이나 속국이거나 정찰병이 확인한 뒤 얼마 동안만 보인다 */
export function seen(state: GameState, content: Content, id: string): boolean {
  const x = own(state.scouts, id);
  return !realm(state, content, id) || friendly(state, id) || (!!x && x.at <= state.tick && x.until > state.tick);
}
/** 이 내 성에 남아 있는 정찰병의 수 */
export const scoutsLeft = (state: GameState, content: Content, cityId: string): number => content.rules.scoutMax - Object.values(state.scouts).filter(x => x.from === cityId && x.back > state.tick).length;
/** 이 성으로 보낸 정찰병이 지금 있는 자리와 바라보는 쪽. 닿으면 바로 돌아선다 */
export function scoutAt(state: GameState, content: Content, def: RealmDef): Spot & { left: boolean } {
  const x = state.scouts[def.id]!, to = position(state, content, def.id), from = position(state, content, x.from), part = Math.max(0, 1 - Math.abs(state.tick - x.at) / (x.back - x.at));
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part, left: to.x < from.x === state.tick < x.at };
}
/** 정찰의 값, 보내는 내 성(정찰병이 남은 가장 가까운 성, 모두 나갔으면 가장 가까운 성), 닿을 때까지의 시간(초). 돌아오는 시간도 같다 */
export function scoutStep(state: GameState, content: Content, def: RealmDef): { cost: Amounts; from: string; time: number } {
  const to = position(state, content, def.id), mine = Object.values(state.cities).filter(c => c.ownerId === state.playerFactionId).map(c => { const p = position(state, content, c.id); return { id: c.id, far: Math.hypot(p.x - to.x, p.y - to.y) }; }).sort((a, b) => a.far - b.far);
  const from = mine.find(c => scoutsLeft(state, content, c.id) > 0) ?? mine[0]!;
  return { cost: { gold: content.rules.scoutGold * realmLevel(state, def) }, from: from.id, time: Math.max(1, Math.ceil(from.far * 60 / content.rules.scoutSpeed * 100 / (100 + (cityStats(state, content, state.cities[from.id]!).scoutSpeed ?? 0)))) };
}
/** 지금 정찰할 수 없는 이유. 할 수 있으면 null */
export function scoutBlock(state: GameState, content: Content, def: RealmDef): string | null {
  if (seen(state, content, def.id)) return '이미 병력을 볼 수 있습니다';
  if (own(state.scouts, def.id)) return '정찰병이 아직 돌아오지 않았습니다';
  const { cost, from } = scoutStep(state, content, def);
  if (scoutsLeft(state, content, from) < 1) return `정찰병이 모두 나가 있습니다. 성마다 ${content.rules.scoutMax}곳까지 동시에 정찰합니다`;
  return shortage(state, content, Object.values(state.cities).find(c => c.ownerId === state.playerFactionId)!, cost);
}

/** 이 성과 한 번에 바꾸는 자원과 양. 모두 값이 같다. 금화 1은 다른 자원 4와 같고, 센 성일수록 크게 거래한다 */
export const tradeGoods = (state: GameState, content: Content, city: CityState, def: RealmDef): Amounts =>
  Object.fromEntries(Object.keys(realmIncome(state, content, def)).map(id => content.resources.find(r => r.id === id)!).filter(r => meets(state, content, city, { type: 'age', id: r.ageId })).map(r => [r.id, (r.unlimited ? 25 : 100) * realmLevel(state, def)]));
/** 지금 무역할 수 없는 이유. 할 수 있으면 null */
export function tradeBlock(state: GameState, content: Content, city: CityState, def: RealmDef, give: string, take: string): string | null {
  const goods = tradeGoods(state, content, city, def);
  if (give === take || !own(goods, give) || !own(goods, take)) return '바꿀 수 없는 자원입니다';
  if (realmState(state, def.id).giftAt > state.tick) return '조금 뒤에 다시 무역할 수 있습니다';
  return swapBlock(state, content, city, { [give]: goods[give]! }, take, goods[take]!);
}
/** 자원이 모자라거나, 받을 자원을 담을 자리가 없는 이유 */
function swapBlock(state: GameState, content: Content, city: CityState, cost: Amounts, take: string, n: number): string | null {
  const room = content.resources.find(r => r.id === take)!.unlimited ? Infinity : allies(state, city).reduce((n, c) => n + Math.max(0, (cityStats(state, content, c).store ?? 0) - (c.resources[take] ?? 0)), 0);
  return shortage(state, content, city, cost) ?? (room < n ? '받을 자원을 담을 창고 자리가 부족합니다' : null);
}

/** 시장에서 바꿀 수 있는 자원 */
export const marketGoods = (state: GameState, content: Content, city: CityState) => content.resources.filter(r => r.realm && meets(state, content, city, { type: 'age', id: r.ageId }));
/** 시장의 비율이 바뀔 때까지 남은 시간(초) */
export const marketLeft = (state: GameState, content: Content): number => content.rules.marketSeconds - (state.epoch + state.tick) % content.rules.marketSeconds;
/** give 100을 내면 받는 take의 양. 금화 1은 다른 자원 4와 같은 값에서 시작해, 정해진 시간마다 자원의 값이 저마다 오르내린다. 수수료를 뺀 값이다 */
export function marketRate(state: GameState, content: Content, give: string, take: string): number {
  const { marketSeconds, marketSwing, marketFee } = content.rules, mark = Math.floor((state.epoch + state.tick) / marketSeconds);
  const price = (id: string) => (content.resources.find(r => r.id === id)!.unlimited ? 4 : 1) * (100 - marketSwing + 2 * marketSwing * luckAt(`market-${id}`, mark));
  return Math.floor(price(give) / price(take) * (100 - marketFee));
}
export const marketGain = (state: GameState, content: Content, give: string, take: string, amount: number): number => Math.floor(amount * marketRate(state, content, give, take) / 100);
/** 시장에서 바꿀 수 없는 이유. 할 수 있으면 null */
export function exchangeBlock(state: GameState, content: Content, city: CityState, give: string, take: string, amount: number): string | null {
  const goods = marketGoods(state, content, city).map(r => r.id);
  if (!levelOf(city, 'market')) return '시장을 먼저 지어 주세요';
  if (give === take || !goods.includes(give) || !goods.includes(take)) return '바꿀 수 없는 자원입니다';
  if (!Number.isSafeInteger(amount) || amount < 1) return '바꿀 양을 골라 주세요';
  const n = marketGain(state, content, give, take, amount);
  return n < 1 ? '너무 적어 바꿀 수 없습니다' : swapBlock(state, content, city, { [give]: amount }, take, n);
}

/** 이 영웅을 고용하는 값. 첫 영웅은 무료다 */
export const hireCost = (state: GameState, content: Content, hero: Recruit): Amounts => state.freeHire ? {} : gradeOf(content, hero).cost;
/** 선술집의 영웅을 다시 뽑는 값. 무료 횟수를 다 쓰면 뽑을 때마다 두 배가 되고, 새 영웅들이 찾아오면 처음 값으로 돌아간다 */
export const rerollCost = (state: GameState, content: Content, city: CityState): Amounts => state.freeRerolls ? {} : { gold: content.rules.rerollGold * 2 ** (city.tavern?.paid ?? 0) };

/** 이 성에 동맹을 제안할 수 없는 이유. 할 수 있으면 null */
export function proposeBlock(state: GameState, content: Content, realmId: string): string | null {
  const { proposeFavor, allyMax } = content.rules, r = realmState(state, realmId);
  if (r.vassal) return '이미 속국입니다';
  if (r.ally) return '이미 동맹입니다';
  if (r.favor < proposeFavor) return `친밀도가 ${proposeFavor} 이상이어야 합니다`;
  return allied(state).length >= allyMax ? `동맹은 ${allyMax}곳까지 맺을 수 있습니다` : null;
}
/** 연합을 창설할 수 없는 이유. 할 수 있으면 null */
export const leagueBlock = (state: GameState, content: Content): string | null =>
  !state.league && allied(state).length < content.rules.leagueMin ? `동맹이 ${content.rules.leagueMin}곳 이상이어야 합니다(지금 ${allied(state).length}곳)` : null;

/** o에서 시작하는 땅과 그 둘레의 안인지 */
const inside = (w: WorldDef, p: Spot, o: Spot, margin = w.margin): boolean => p.x > o.x - margin && p.x < o.x + w.size + margin && p.y > o.y - margin && p.y < o.y + w.size + margin;
/** 시작하는 땅의 자리마다 한 번만 계산해 둔다 */
const layouts = new WeakMap<ScenarioDef, { at: Spot; spots: Map<string, Spot>; rings: Map<string, RealmDef[]> }>();
/** 월드맵에서의 자리. 시작하는 땅은 통째로 옮기고, 나머지는 시작하는 곳에서 가까운 순서를 지키며 다시 놓는다. 그래서 어디서 시작해도 가까운 곳이 약하다 */
export function position(state: GameState, content: Content, id: string, at = state.tick): Spot {
  const s = scenario(state, content), { origin } = state;
  let known = layouts.get(s);
  if (known?.at.x !== origin.x || known.at.y !== origin.y) {
    const all: ({ id: string } & Spot)[] = [...s.cities, ...s.sites, ...s.realms, ...s.monsters], w = s.world;
    const spots = new Map<string, Spot>();
    if (!w) for (const p of all) spots.set(p.id, p);
    else {
      const ranked = (o: Spot, cells: Spot[], margin: number) => { const far = (p: Spot) => Math.hypot(p.x - o.x - w.size / 2, p.y - o.y - w.size / 2); return cells.filter(p => !inside(w, p, o, margin)).sort((a, b) => far(a) - far(b)); };
      const before = new Map(ranked(w, w.cells, w.margin).map((p, i) => [`${p.x},${p.y}`, i])), after = ranked(state.origin, w.cells, w.margin);
      // 물에 사는 것은 가까운 순서대로 적혀 있다. 시작하는 곳에서 먼 물까지 고르게 나눠 놓는다
      for (const kind of ['sea', 'lake', 'river'] as const) { const mine = s.monsters.filter(m => m.water === kind), free = ranked(state.origin, w.waters.filter(p => p.kind === kind), w.shore); mine.forEach((m, i) => spots.set(m.id, free[Math.floor(i * free.length / mine.length)]!)); }
      for (const p of all) {
        if (spots.has(p.id)) continue;
        const rank = before.get(`${p.x},${p.y}`);
        spots.set(p.id, inside(w, p, w) ? { x: p.x - w.x + state.origin.x, y: p.y - w.y + state.origin.y } : rank === undefined ? p : after[rank]!);
      }
    }
    layouts.set(s, known = { at: { ...origin }, spots, rings: new Map() });
  }
  const foe = own(state.foes, id);
  if (!foe) return own(state.sites, id)?.at ?? own(state.wilds, id) ?? known.spots.get(id)!;
  const from = known.spots.get(foe.realmId)!, to = position(state, content, foe.toId), part = Math.min(1, ((foe.goneAt ?? at) - foe.departAt) / (foe.arriveAt - foe.departAt));
  return { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
}

/** 내 것이 아닌 다른 성을 이 성에서 가까운 순서로. 성은 움직이지 않으므로 순서를 한 번만 잰다 */
function around(state: GameState, content: Content, id: string): RealmDef[] {
  const s = scenario(state, content); position(state, content, id); // 자리를 먼저 정한다
  const { rings } = layouts.get(s)!;
  if (!rings.has(id)) rings.set(id, near(state, content, id, s.realms));
  return rings.get(id)!.filter(r => !own(state.cities, r.id));
}

/** 부대가 지금 있는 자리 */
export function armyAt(state: GameState, content: Content, a: ArmyState): Spot {
  if (a.camped) return a.from;
  const to = position(state, content, a.toId), part = a.arriveAt > a.departAt ? Math.max(0, Math.min(1, (state.tick - a.departAt) / (a.arriveAt - a.departAt))) : 1;
  return { x: a.from.x + (to.x - a.from.x) * part, y: a.from.y + (to.y - a.from.y) * part };
}
/** 이 영웅이 이끌고 들판에 머무는 부대 */
export const campOf = (state: GameState, heroId: string): ArmyState | undefined => Object.values(state.armies).find(a => a.heroId === heroId && a.camped);
/** 이 숲이나 광산에 머물며 지키는 내 부대 */
export const garrison = (state: GameState, content: Content, siteId: string): ArmyState[] => { const p = position(state, content, siteId); return Object.values(state.armies).filter(a => a.camped && Math.hypot(a.from.x - p.x, a.from.y - p.y) < 0.01); };
/** 내 성이나 숲과 광산으로 오고 있는 적. 먼저 닿는 순서다 */
export const threats = (state: GameState): FoeState[] => Object.values(state.foes).filter(f => f.goneAt === null && !friendly(state, f.realmId) && ownerOf(state, f.toId) === state.playerFactionId).sort((a, b) => a.arriveAt - b.arriveAt);
/** 성의 내구도와 보호막이 남은 시간(초) */
export function siege(state: GameState, content: Content, id: string): { left: number; max: number; shield: number } {
  const { wallBase, wallLevel, wallHeal } = content.rules, city = own(state.cities, id), x = own(state.sieges, id);
  const max = wallBase + wallLevel * (city ? levelOf(city, 'town') : realmLevel(state, realm(state, content, id)!));
  return { left: Math.max(1, max - (x ? Math.max(0, x.lost - Math.floor((state.tick - x.at) * wallHeal / HOUR)) : 0)), max, shield: Math.max(0, (x?.shield ?? 0) - state.tick) };
}

/** 지금 이 장비를 강화할 수 없는 이유. 할 수 있으면 null */
export function enhanceBlock(state: GameState, content: Content, city: CityState, item: OwnedItem): string | null {
  const { enhanceSure, enhanceOdds } = content.rules, most = cityStats(state, content, city).enhanceMax ?? 0;
  if (!levelOf(city, 'smithy')) return '대장간을 먼저 지어 주세요';
  if (item.heroId !== null && state.heroes[item.heroId]!.cityId === null) return '행군 중인 영웅의 장비는 강화할 수 없습니다';
  if (item.plus >= enhanceSure + enhanceOdds.length) return '가장 높은 강화입니다';
  if (item.plus >= most) return `이 대장간은 +${most}까지 강화할 수 있습니다`;
  return shortage(state, content, city, enhanceStep(content, item).cost);
}

/** 이 자리에서 저 자리까지 가는 시간(초). 가장 느린 병종에 맞추고 종족과 영웅의 행군 속도를 더한다 */
function walk(state: GameState, content: Content, a: Spot, b: Spot, troops: Amounts, ownerId: string | null, raceId: string, hero?: HeroState): number {
  const weather = skyOver(state, content, a).effects.find(e => e.stat === 'marchSpeed')?.value ?? 0;
  const speed = Math.min(...content.units.filter(u => troops[u.id]).map(u => u.speed)) * (100 + weather + (nationStats(state, content, ownerId, raceId).marchSpeed ?? 0) + (hero ? roleStat(content, hero, 'march') + (gear(state, content, hero.id).marchSpeed ?? 0) : 0)) / 100;
  return Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * 60 / speed - 1e-9));
}
/** 출정해서 닿을 때까지의 시간(초). 들판에 머무는 영웅은 있는 자리에서 떠난다 */
export function marchTime(state: GameState, content: Content, m: Pick<March, 'fromCityId' | 'toId' | 'troops'> & { heroId?: string }): number {
  const hero = m.heroId === undefined ? undefined : own(state.heroes, m.heroId), spot = (id: string) => position(state, content, id);
  return walk(state, content, (hero && campOf(state, hero.id)?.from) ?? spot(m.fromCityId), spot(m.toId), m.troops, ownerOf(state, m.fromCityId), own(state.cities, m.fromCityId)?.raceId ?? 'human', hero);
}

/** 지금 출정할 수 없는 이유. 할 수 있으면 null. used: 연합의 다른 영웅이 같은 성에서 먼저 데려가는 병력 */
export function marchBlock(state: GameState, content: Content, actorId: string, m: March, used?: Amounts): string | null {
  const from = own(state.cities, m.fromCityId), hero = own(state.heroes, m.heroId), prey = preyAt(state, content, m.toId), site = own(state.sites, m.toId), foe = own(state.foes, m.toId), camp = campOf(state, m.heroId), have = camp ? camp.troops : from?.troops ?? {}, taken = camp ? undefined : used;
  if (!from || !(own(state.cities, m.toId) || foe || prey || realm(state, content, m.toId)) || m.fromCityId === m.toId) return '갈 수 없는 곳입니다';
  if (from.ownerId !== actorId) return '내 도시가 아닙니다';
  if (realmState(state, m.toId).vassal) return '속국입니다. 공격하려면 먼저 독립시켜야 합니다';
  if (realmState(state, m.toId).ally && !own(state.cities, m.toId)) return '동맹을 맺은 성입니다. 공격하려면 먼저 동맹을 끊어야 합니다';
  if (foe && foe.goneAt !== null) return '이미 들판을 떠났습니다';
  if (foe && friendly(state, foe.realmId)) return '우리 편인 성의 부대입니다';
  if (site && siteGone(site)) return '매장량이 바닥나 사라졌습니다';
  if (prey && respawnIn(state, m.toId)) return '이미 쓰러졌습니다. 다시 나타날 때까지 기다려 주세요';
  if (prey && !used && prey.minHeroes > 1) return `영웅 ${prey.minHeroes}명이 연합해야 도전할 수 있습니다`;
  if (site && camp && garrison(state, content, m.toId).includes(camp)) return '이미 이곳을 지키고 있습니다';
  if (ownerOf(state, m.toId) !== actorId && (own(state.cities, m.toId) || realm(state, content, m.toId)) && siege(state, content, m.toId).shield) return `보호막이 있어 ${Math.ceil(siege(state, content, m.toId).shield / 60)}분 동안 공격할 수 없습니다`;
  if (!hero || hero.ownerId !== actorId || (camp ? camp.homeId : hero.cityId) !== from.id) return '이 도시에 있는 영웅을 골라 주세요';
  for (const [id, n] of Object.entries(m.troops))
    if (!content.units.some(u => u.id === id) || !Number.isSafeInteger(n) || n < 0 || n > (have[id] ?? 0) - (taken?.[id] ?? 0)) return '병력이 부족합니다';
  if (own(state.cities, m.toId)?.ownerId === actorId && housed(state, m.toId) >= content.rules.heroesPerCity) return `그 성에는 영웅의 자리가 없습니다(${content.rules.heroesPerCity}명)`;
  const total = headcount(m.troops);
  if (!total) return '데려갈 병력을 정해 주세요';
  if (camp ? total < headcount(camp.troops) : false) return '들판의 부대는 모두 함께 움직입니다';
  if (!camp && total > troopCap(state, content, hero)) return `이 영웅은 ${troopCap(state, content, hero)}명까지 이끌 수 있습니다`;
  if (foe && state.tick + marchTime(state, content, m) > foe.arriveAt) return '닿기 전에 들판을 떠납니다';
  return null;
}

/** 지금 이 연합으로 공격할 수 없는 이유. 할 수 있으면 null */
export function rallyBlock(state: GameState, content: Content, actorId: string, marches: March[]): string | null {
  const first = marches[0], prey = first && preyAt(state, content, first.toId);
  if (!first || marches.some(m => m.toId !== first.toId)) return '함께 갈 영웅을 골라 주세요';
  if (ownerOf(state, first.toId) === actorId) return '내 성에는 연합공격을 할 수 없습니다';
  if (prey && marches.length < prey.minHeroes) return `영웅 ${prey.minHeroes}명이 연합해야 도전할 수 있습니다`;
  if (marches.length > content.rules.rallyMax) return `영웅 ${content.rules.rallyMax}명까지 연합할 수 있습니다`;
  if (new Set(marches.map(m => m.heroId)).size < marches.length) return '같은 영웅이 두 번 들어 있습니다';
  const used: Record<string, Amounts> = {};
  for (const m of marches) {
    const taken = Object.hasOwn(used, m.fromCityId) ? used[m.fromCityId]! : used[m.fromCityId] = {}, block = marchBlock(state, content, actorId, m, taken);
    if (block) return marches.length > 1 && own(state.heroes, m.heroId) ? `${state.heroes[m.heroId]!.name}: ${block}` : block;
    if (!campOf(state, m.heroId)) add(taken, m.troops);
  }
  return null;
}

/** 이 종족이 이때 더 내는 공격과 방어(%). 낮의 종족은 낮에, 밤의 종족은 밤에 조금 강하다 */
export const sunPower = (state: GameState, content: Content, raceId: string, at = state.tick): number => (content.races.find(r => r.id === raceId)?.sun === 'night') === isNight(state, content, at) ? content.rules.sunBonus : 0;
const raceStats = (content: Content, raceId: string): Amounts => Object.fromEntries(content.races.find(r => r.id === raceId)!.effects.map(e => [e.stat, e.value]));
/** 성을 지키는 영웅들: 그 성에 있는 모두. 방어가 강한 순서다 */
function keepers(state: GameState, content: Content, cityId: string): HeroState[] {
  const wall = (h: HeroState) => heroPower(content, h, gear(state, content, h.id)).defense;
  return cityHeroes(state, cityId).sort((a, b) => wall(b) - wall(a));
}
/** 다른 성을 지키는 영웅의 수 */
export const realmHeroes = (level: number): number => 1 + Math.floor(level / 10);
/** 성 보너스(%). 성의 레벨과 시대가 오를수록 크다 */
export function castleBonus(state: GameState, content: Content, id: string): number {
  const city = own(state.cities, id), level = city ? levelOf(city, 'town') : realmLevel(state, realm(state, content, id)!);
  const age = city ? cityAge(state, content, city) : ageOf(content, realmAge(content, level));
  return level * content.rules.castleLevel + content.ages.filter(a => a.order <= age.order).length * content.rules.castleAge;
}
type Party = { hero: HeroState; troops: Amounts; raceId: string };
/** 영웅의 능력치가 앞줄과 뒷줄을 돕는 몫. 힘은 앞줄, 민첩은 뒷줄, 마력은 두 줄의 공격을 올린다. 몫은 0.5~1.5이고 더하면 늘 2다 */
export function rowShare(content: Content, list: Amounts[]): { rows?: { front: number; back: number } } {
  if (!list.length) return {};
  const sum = (k: string) => list.reduce((n, s) => n + s[k]!, 0), front = 0.5 + (sum('str') + sum('ene') / 2) / ((sum('str') + sum('dex') + sum('ene')) || 1);
  return { rows: { front, back: 2 - front } };
}
/** 이 부대들이나 다른 성의 부대(raider)가 이곳을 칠 때의 양쪽 전력. at은 싸우는 때다. 성은 그 안의 모든 영웅과 병력이 성 보너스를 받아 함께 지킨다 */
function sides(state: GameState, content: Content, parties: Party[], placeId: string, raider?: FoeState[], at = state.tick): [BattleUnit[], Side[], Side] {
  const city = own(state.cities, placeId), weather = content.rules.weatherSeconds && weatherAt(state, content, placeId, at).battle;
  // 뒷줄이면서 나는 병종도 더 큰 불이익 하나만 받는다.
  const units = weather ? content.units.map(u => ({ ...u, attack: u.attack * (100 + ((u.fly && weather.fly) || weather[u.row] || 0)) / 100 })) : content.units;
  /** 영웅이 여럿이면 전투력을 모두 더하고, 병력을 돕는 비율은 고르게 나눠 맡은 것으로 본다. castle: 성 보너스 */
  const side = (troops: Amounts, x: Amounts, hs: HeroState[], castle: number | null, lead: { attack: number; defense: number }[] = []): Side => {
    // 영웅도 제 종족의 힘을 받는다. 낮밤의 힘은 병력에만 더한다
    const all = [...lead, ...hs.map(h => { const p = heroPower(content, h, gear(state, content, h.id)), r = raceStats(content, h.raceId); return { attack: p.attack * (100 + (r.attack ?? 0)) / 100, defense: p.defense * (100 + (r.defense ?? 0)) / 100 }; })];
    for (const h of hs) { const worn = gear(state, content, h.id); for (const e of [...classOf(content, h).effects, ...['attack', 'defense'].map(stat => ({ stat, value: worn[stat] ?? 0 }))]) x[e.stat] = (x[e.stat] ?? 0) + e.value / hs.length; }
    const n = (stat: string) => x[stat] ?? 0;
    return {
      troops, attack: n('attack'), defense: n('defense') + (castle === null ? 0 : n('cityDefense')), boost: castle ?? 0,
      rows: { front: { attack: n('front:attack'), defense: n('front:defense') }, back: { attack: n('back:attack'), defense: n('back:defense') } },
      units: Object.fromEntries(content.units.map(u => [u.id, n(`unit:${u.id}`)])),
      ...(all.length && { hero: { attack: all.reduce((n, h) => n + h.attack, 0), defense: all.reduce((n, h) => n + h.defense, 0), ratio: content.rules.heroRatio / all.length, ...rowShare(content, hs.map(h => heroStats(content, h, gear(state, content, h.id)))) } }),
    };
  };
  /** 종족의 힘에 낮밤의 힘을 더한다 */
  const sun = (x: Amounts, raceId: string | undefined): Amounts => {
    const more = raceId ? sunPower(state, content, raceId, at) : 0;
    return { ...x, attack: (x.attack ?? 0) + more, defense: (x.defense ?? 0) + more };
  };
  const race = (raceId: string) => sun(raceStats(content, raceId), raceId), nation = (id: string | null, raceId: string) => sun(nationStats(state, content, id, raceId), id === null ? undefined : raceId);
  const foeSide = (foe: FoeState) => side(foe.troops, race(foeHome(state, content, foe).raceId), [], null, [realmHero(foe.level)]);
  const attackers = raider ? raider.map(foeSide) : parties.map(p => side(p.troops, nation(p.hero.ownerId, p.raceId), [p.hero], null)), prey = preyAt(state, content, placeId);
  const foe = own(state.foes, placeId), ours = !foe && parties[0]?.hero.ownerId === state.playerFactionId;
  /** 이 성들 가운데 센 성들이 병력을 보탠다 */
  const lend = (ids: string[], ratio: number, max: number) => { for (const def of ids.map(id => realm(state, content, id)!).sort((a, b) => realmLevel(state, b) - realmLevel(state, a)).slice(0, max)) attackers.push(side(Object.fromEntries(Object.entries(realmTroops(state, content, def)).map(([u, n]) => [u, Math.floor(n * ratio)])), race(def.raceId), [], null)); };
  // 연합은 보스 사냥을, 속국은 연합공격을 돕는다. 영웅의 수가 정해진 보스는 영웅들만의 힘으로 싸워야 한다
  if (ours && prey?.boss && prey.minHeroes < 2 && state.league) lend(allied(state), content.rules.leagueAid, content.rules.leagueAidMax);
  if (ours && parties.length > 1 && (prey?.minHeroes ?? 0) < 2) lend(vassals(state), content.rules.vassalAid, content.rules.vassalAidMax);
  if (foe) return [units, attackers, foeSide(foe)];
  if (prey) return [[...units, { id: prey.id, row: 'front', attack: prey.attack, defense: 0, hp: prey.hp }], attackers, { troops: { [prey.id]: prey.count }, attack: 0, defense: 0 }];
  const other = realm(state, content, placeId);
  if (other) { const level = realmLevel(state, other); return [units, attackers, side(realmTroops(state, content, other), race(other.raceId), [], castleBonus(state, content, other.id), Array.from({ length: realmHeroes(level) }, () => realmHero(level)))]; }
  return [units, attackers, side(city!.troops, nation(city!.ownerId, city!.raceId), keepers(state, content, placeId), castleBonus(state, content, placeId))];
}
/** 이 성을 지키는 모든 영웅과 병력의 전투력. 성 보너스가 들어 있다 */
export const defence = (state: GameState, content: Content, id: string): Power => { const [units, , d] = sides(state, content, [], id); return armyPower(units, [d]); };
/** 지금 떠나면 도착해서 싸울 때의 양쪽 전력 */
const planned = (state: GameState, content: Content, m: March | March[]) => { const list = [m].flat(); return sides(state, content, list.map(m => ({ hero: state.heroes[m.heroId]!, troops: m.troops, raceId: own(state.cities, m.fromCityId)?.raceId ?? 'human' })), list[0]!.toId, undefined, state.tick + Math.max(...list.map(m => headcount(m.troops) ? marchTime(state, content, m) : 0))); };
/** 화면에 보여 줄 양쪽의 전투력. 여러 개를 주면 연합으로 본다 */
export function powers(state: GameState, content: Content, m: March | March[]): [Power, Power] {
  const [units, a, d] = planned(state, content, m);
  return [armyPower(units, a), armyPower(units, [d])];
}
/** 난수를 바꿔 가며 미리 싸워 본 승률(0~1). 게임의 난수는 쓰지 않는다 */
export function winChance(state: GameState, content: Content, m: March | March[]): number {
  const [units, a, d] = planned(state, content, m);
  let won = 0;
  for (let i = 1; i <= 20; i++) if (resolveBattle(units, a, d, content.rules.retreat, i * 7919).won) won++;
  return won / 20;
}

const force = (units: BattleUnit[], s: Side | Side[]): number => { const p = armyPower(units, s); return Math.sqrt(p.attack * p.defense); };
/** 이긴 쪽이 잃는 병력의 비율. 상대의 전투력이 내 전투력에 가까울수록 많이 잃는다 */
const toll = (content: Content, winner: number, loser: number): number => Math.min(0.95, winner ? content.rules.lossShare * loser / winner : 0);
/** 이 비율만큼 잃고 남은 병력. 이긴 부대는 적어도 한 명이 남는다 */
function thin(troops: Amounts, rate: number): Amounts {
  const left = Object.entries(troops).map(([id, n]): [string, number] => [id, n - Math.round(n * rate)]).filter(([, n]) => n), first = Object.entries(troops).find(([, n]) => n);
  return Object.fromEntries(left.length || !first ? left : [[first[0], 1]]);
}
/** 이겼을 때 잃을 병력의 비율(0~1) */
export function lossRate(state: GameState, content: Content, m: March | March[]): number {
  const [units, a, d] = planned(state, content, m);
  return toll(content, force(units, a), force(units, [d]));
}
/** 싸운다. 진 쪽은 병력을 모두 잃고, 이긴 쪽은 전투력에 견준 만큼 잃는다. 누구의 싸움이든 같다 */
function fight(state: GameState, content: Content, [units, a, d]: ReturnType<typeof sides>): BattleResult {
  const b = resolveBattle(units, a, d, content.rules.retreat, state.rng), ours = force(units, a), theirs = force(units, [d]), rate = b.won ? toll(content, ours, theirs) : toll(content, theirs, ours);
  state.rng = b.rng;
  const parties = a.map(s => b.won ? thin(s.troops, rate) : {}), attacker: Amounts = {}, defender = b.won ? {} : thin(d.troops, rate);
  for (const p of parties) add(attacker, p);
  // 라운드 기록도 결과에 맞춘다. 이긴 쪽은 고르게 줄고, 진 쪽은 마지막에 0이 된다
  const full = b.won ? a.reduce((n, s) => n + headcount(s.troops), 0) : headcount(d.troops), lost = full - headcount(b.won ? attacker : defender), n = b.rounds.length;
  const rounds = b.rounds.map(([x, y], i): [number, number] => { const mine = full - Math.round(lost * (i + 1) / n), other = i === n - 1 ? 0 : b.won ? y : x; return b.won ? [mine, other] : [other, mine]; });
  return { ...b, parties, attacker, defender, rounds };
}

// ---- 시간 ----

/** 우연히 찾는 자원은 이 간격마다 본다 */
const FIND = 600;
/** 상태의 난수를 쓰지 않는다. 한꺼번에 보내든 1초씩 보내든 같은 것을 찾아야 한다 */
export const luckAt = (id: string, mark: number): number => nextRandom([...id].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, mark))[0];
/** 지금부터 seconds초 동안의 생산. 그동안 건물과 영웅이 바뀌지 않아야 한다 */
function produce(state: GameState, content: Content, city: CityState, seconds: number, seat: ReturnType<typeof seatOf>, sites: SiteState[]) {
  const stats = cityStats(state, content, city, seat, sites);
  // 한도를 넘게 가진 것은 줄이지 않고 더 쌓이지만 않게 한다
  const grow = (key: string, have: number, rate: number, cap: number): number => {
    if (have >= cap) { delete city.accrued[key]; return have; }
    const total = (city.accrued[key] ?? 0) + rate * seconds;
    const next = have + Math.floor(total / HOUR);
    if (next >= cap) delete city.accrued[key]; // 한도에 닿은 뒤의 우수리는 버린다
    else city.accrued[key] = total % HOUR;
    return Math.min(cap, next);
  };
  for (const r of content.resources) {
    const rate = stats[`produce:${r.id}`];
    if (rate) city.resources[r.id] = grow(r.id, city.resources[r.id] ?? 0, rate, r.unlimited ? Infinity : stats.store ?? 0);
    const find = stats[`find:${r.id}`];
    if (find) for (let mark = Math.floor(state.tick / FIND) + 1; mark * FIND <= state.tick + seconds; mark++) add(city.resources, { [r.id]: Math.floor(find * FIND / HOUR + luckAt(city.id + r.id, mark)) });
  }
  if (stats.popGrow) city.population = grow('population', city.population, stats.popGrow, stats.popCap ?? 0);
}

/** 이 줄(laneOf)에서 진행 중인 작업이 없으면 다음 것을 시작한다 */
function startNext(state: GameState, content: Content, cityId: string, lane: string) {
  const first = Object.values(state.tasks).find(t => t.cityId === cityId && laneOf(content, t) === lane);
  if (!first || first.finishAt !== null) return;
  first.startedAt = state.tick;
  first.finishAt = state.tick + taskTime(state, content, state.cities[cityId]!, first.kind, baseTime(content, first), first.kind === 'train' ? content.units.find(u => u.id === first.unitId)!.buildingId : first.kind === 'heal' ? 'hospital' : undefined);
}
export function baseTime(content: Content, t: Task): number {
  switch (t.kind) {
    case 'craft': return content.recipes.find(r => r.id === t.recipeId)!.time * t.count;
    case 'build': return content.buildings.find(b => b.id === t.buildingId)!.levels[t.level - 1]!.time;
    case 'train': return (t.from ? convertStep(content, t.from, t.unitId) : content.units.find(u => u.id === t.unitId)!).time * t.count;
    case 'heal': return healStep(content, t.troops).time;
    case 'research': return content.techs.find(x => x.id === t.techId)!.time;
    case 'nation': return ageOf(content, t.ageId).nation!.time;
    case 'age': return ageOf(content, t.ageId).city!.time;
  }
}

function add(to: Amounts, more: Amounts) { for (const [id, n] of Object.entries(more)) if (n) to[id] = (to[id] ?? 0) + n; }

/** 비용을 이 성에서 먼저 내므로, 여기서 남길 몫을 확인한 뒤 평소의 명령을 쓴다. */
function govern(state: GameState, content: Content, city: CityState) {
  if (!working(state, city)) return;
  const cityId = city.id, { work } = city.governor!, store = cityStats(state, content, city).store ?? 0;
  const spare = (cost: Amounts) => Object.entries(cost).every(([id, n]) => {
    const have = city.resources[id] ?? 0;
    return have - n >= (id === 'gold' ? have : store) * content.rules.governorKeep / 100;
  });
  const tryOrder = (cmd: Command, cost: Amounts) => spare(cost) && execute(state, content, city.ownerId!, cmd).ok;
  let empty = work.includes('build') ? lanesOf(state, content, city, 'build') - cityTasks(state, cityId, 'build').length : 0;
  if (empty > 0) {
    const choices: { cmd: Command; step: Step }[] = [];
    for (const [at, b] of Object.entries(city.buildings)) {
      const step = buildingDef(content, b.defId).levels[b.level];
      if (step) choices.push({ cmd: { type: 'upgrade', cityId, at }, step });
    }
    for (const b of content.buildings) {
      for (const plot of openPlots(content, city, b.id)) choices.push({ cmd: { type: 'build', cityId, buildingId: b.id, plot }, step: b.levels[0]! });
    }
    for (const { cmd, step } of choices.sort((a, b) => a.step.time - b.step.time)) {
      if (!empty) break;
      if (tryOrder(cmd, step.cost)) empty--;
    }
  }
  if (work.includes('research')) for (const t of [...content.techs].sort((a, b) => a.time - b.time)) {
    if (tryOrder({ type: 'research', cityId, techId: t.id }, t.cost)) break;
  }
  if (work.includes('heal') && headcount(city.wounded)) tryOrder({ type: 'heal', cityId, troops: city.wounded }, healStep(content, city.wounded).cost);
  if (!work.includes('train')) return;
  const queue = cityTasks(state, cityId, 'train'), busy = new Set(queue.map(t => laneOf(content, t)));
  let room = cityHeroes(state, cityId).reduce((n, h) => n + troopCap(state, content, h), 100) - headcount(city.troops) - queue.reduce((n, t) => n + t.count, 0);
  for (const u of [...content.units].reverse()) {
    const lane = 'train:' + u.buildingId;
    if (busy.has(lane) || !levelOf(city, u.buildingId) || Object.keys(u.cost).some(id => !city.resources[id]) || !meets(state, content, city, { type: 'age', id: u.ageId })) continue;
    busy.add(lane);
    for (let count = Math.min(room, 20, Math.floor(city.population / u.population)); count > 0; count--) {
      if (tryOrder({ type: 'train', cityId, unitId: u.id, count }, times(u.cost, count))) { room -= count; break; }
    }
  }
}

function finishTasks(state: GameState, content: Content) {
  for (const t of Object.values(state.tasks)) {
    if (t.finishAt === null || t.finishAt > state.tick) continue;
    delete state.tasks[t.id];
    const city = state.cities[t.cityId]!;
    switch (t.kind) {
      case 'craft': add(city.resources, { [t.recipeId]: t.count }); break;
      case 'build': city.buildings[t.at]!.level = t.level; break;
      case 'train': add(city.troops, { [t.unitId]: t.count }); break;
      case 'heal': add(city.troops, t.troops); break;
      case 'research': state.factions[city.ownerId!]!.techs.push(t.techId); break;
      case 'nation':
        state.factions[city.ownerId!]!.ageId = t.ageId;
        if (city.ownerId === state.playerFactionId) note(state, 'age', ageOf(content, t.ageId).name);
        break;
      case 'age': city.ageId = t.ageId; break;
    }
    startNext(state, content, t.cityId, laneOf(content, t));
    if (city.governor) govern(state, content, city);
  }
}

/** 지금 회군할 수 없는 이유. 할 수 있으면 null */
export const recallBlock = (state: GameState, heroId: string): string | null => {
  const a = Object.values(state.armies).find(a => a.heroId === heroId);
  return !a ? '성에 있는 영웅입니다' : !a.camped && a.toId === a.homeId ? '이미 성으로 돌아오고 있습니다' : null;
};
/** 지금 있는 자리에서 제 성으로 돌아간다. 걸리는 시간은 싸우기 전의 병력으로 잰다 */
function goBack(state: GameState, content: Content, army: ArmyState, troops = army.troops) {
  const from = armyAt(state, content, army), arriveAt = state.tick + walk(state, content, from, position(state, content, army.homeId), army.troops, army.ownerId, armyRace(state, army), state.heroes[army.heroId]);
  state.armies[army.id] = { ...army, from, toId: army.homeId, troops, departAt: state.tick, arriveAt, fightAt: arriveAt, rallyId: null, camped: false };
}
/** 들판에 머물며 다음 명령을 기다린다 */
const camp = (state: GameState, content: Content, army: ArmyState, troops = army.troops) => { state.armies[army.id] = { ...army, from: armyAt(state, content, army), toId: army.homeId, troops, departAt: state.tick, arriveAt: state.tick, fightAt: state.tick, rallyId: null, camped: true }; };

/** 진 성의 내구도를 깎고 보호막을 친다. 함락됐으면 left가 0이고, 새 주인의 내구도는 가득 찬다 */
function strike(state: GameState, content: Content, id: string): { left: number; max: number } {
  const { left, max } = siege(state, content, id), next = Math.max(0, left - content.rules.wallHit);
  state.sieges[id] = { lost: next ? max - next : 0, at: state.tick, shield: state.tick + content.rules.shieldSeconds };
  return { left: next, max };
}
const share = (content: Content, from: Amounts): Amounts => Object.fromEntries(Object.entries(from).map(([id, n]) => [id, Math.floor(n * content.rules.raidLoss / 100)]).filter(([, n]) => n));
/** 다른 성의 창고에 있는 자원 */
const goods = (content: Content, level: number): Amounts => Object.fromEntries(content.resources.filter(r => r.realm && r.ageId === content.ages[0]!.id).map(r => [r.id, (r.unlimited ? 100 : 400) * level]));
/** 빼앗은 자원을 성에 담는다. 창고에 넘치는 것은 버리고, 담은 것을 돌려준다 */
function bring(state: GameState, content: Content, city: CityState, loot: Amounts): Amounts {
  const store = cityStats(state, content, city).store ?? 0, got = Object.fromEntries(Object.entries(loot).map(([id, n]) => [id, content.resources.find(r => r.id === id)!.unlimited ? n : Math.min(n, Math.max(0, store - (city.resources[id] ?? 0)))]).filter(([, n]) => n));
  add(city.resources, got);
  return got;
}

/** 싸울 때가 됐다. 연합이면 모두가 함께 싸운다 */
function arrive(state: GameState, content: Content, army: ArmyState) {
  const group = Object.values(state.armies).filter(a => a === army || (a.rallyId !== null && a.rallyId === army.rallyId));
  const prey = preyAt(state, content, army.toId), site = own(state.sites, army.toId), foe = own(state.foes, army.toId), back = () => group.forEach(a => goBack(state, content, a));
  if (foe) return foe.goneAt !== null || friendly(state, foe.realmId) ? back() : hunt(state, content, group, bounty(state, content, foe), foe);
  // 가는 동안 다 캤으면 돌아가고, 내가 차지한 곳이면 머물며 지킨다
  if (site && siteGone(site)) return back();
  if (site && ownerOf(state, site.id) === army.ownerId) return group.forEach(a => camp(state, content, a));
  // 가는 동안 영웅을 불러들여 모자라면 싸우지 않고 돌아간다
  if (prey) return group.length < prey.minHeroes ? back() : hunt(state, content, group, prey);
  const other = realm(state, content, army.toId), city = own(state.cities, army.toId), hero = state.heroes[army.heroId]!;
  if (city?.ownerId === army.ownerId) {
    // 가는 동안 내 것이 됐다. 연합은 모두 제 성으로 돌아간다
    if (group.length > 1) return back();
    // 가는 동안 자리가 다 찼으면 제 성으로 돌아간다. 제 성에는 늘 자리를 맡아 두었다
    if (city.id !== army.homeId && housed(state, city.id) > content.rules.heroesPerCity) return goBack(state, content, army);
    delete state.armies[army.id];
    add(city.troops, army.troops);
    bring(state, content, city, army.loot);
    const home = state.cities[army.homeId]!;
    if (city !== home && home.governor?.heroId === hero.id) home.governor = null;
    hero.cityId = city.id;
    return;
  }
  // 가는 동안 동맹이 됐거나, 다른 부대에 져서 보호막이 있다
  if ((other && friendly(state, other.id)) || siege(state, content, army.toId).shield) return back();
  const guard = city && keepers(state, content, city.id)[0], rival = other ? lord(state, content, other) : guard ? armed(state, content, guard) : null;
  const enemy = other ? realmTroops(state, content, other) : { ...city!.troops };
  const parties = group.map(a => ({ hero: state.heroes[a.heroId]!, troops: a.troops, raceId: armyRace(state, a) })), b = fight(state, content, sides(state, content, parties, army.toId));
  const xp = headcount(enemy) - headcount(b.defender); // 쓰러뜨린 적 1명에 1. 함께 간 영웅이 모두 받는다
  const levels = parties.reduce((n, p) => n + gainXp(state, content, p.hero, xp), 0), sent: Amounts = {}, left: Amounts = {};
  let wounded = 0;
  for (const [i, p] of parties.entries()) {
    if (b.won) revive(state, content, army.ownerId, p.raceId, p.troops, b.parties[i]!, p.hero);
    wounded += admit(state, content, state.cities[group[i]!.homeId]!, p.troops, b.parties[i]!);
    add(sent, p.troops);
    add(left, b.parties[i]!);
  }
  if (!b.won) revive(state, content, ownerOf(state, army.toId), city?.raceId ?? other!.raceId, enemy, b.defender, guard);
  if (city) city.troops = { ...b.defender };
  else Object.assign(mood(state, other!.id, 'attack', 0), { word: null, hurt: { troops: { ...b.defender }, until: state.tick + content.rules.realmHeal } });
  const title = placeName(state, content, army.toId), wall = b.won ? strike(state, content, army.toId) : null;
  if (wall) fulfil(state, content, 'avenge', army.toId);
  let loot: Amounts = {};
  if (wall && !wall.left) {
    if (other) { found(state, content, army, other); state.fallen.push(other.id); } else capture(state, content, army);
    note(state, 'take', title);
    loot = { ...state.cities[army.toId]!.resources };
  } else if (wall) {
    loot = share(content, other ? goods(content, realmLevel(state, other)) : city!.resources);
    if (city) add(city.resources, times(loot, -1));
    // 고르게 나눠 들고 돌아가서 저마다 제 성에 넣는다
    for (const [i, a] of group.entries()) a.loot = Object.fromEntries(Object.entries(loot).map(([id, n]) => [id, Math.floor(n / group.length) + Number(i < n % group.length)]).filter(([, n]) => n));
  }
  // 성을 친 부대는 이기든 지든 제 성으로 돌아온다
  for (const [i, a] of group.entries()) goBack(state, content, a, b.parties[i]!);
  report(state, {
    raceId: parties[0]!.raceId, ownerId: army.ownerId, heroId: hero.id, heroName: crew(parties.map(p => p.hero)), placeId: army.toId, won: b.won, defend: false, title, heroes: parties.map(p => armed(state, content, p.hero)), rival,
    sent, left, enemy, enemyLeft: { ...b.defender }, rounds: b.rounds, xp, levels, loot, health: Math.ceil(b.health * 100), items: [], wounded, wall,
  });
}
/** 전투 기록에 적을 이름 */
const crew = (heroes: HeroState[]): string => !heroes[0] ? '' : heroes.length > 1 ? `${heroes[0].name} 외 ${heroes.length - 1}명` : heroes[0].name;
function report(state: GameState, r: Omit<Report, 'id' | 'tick'>) {
  state.reports.unshift({ id: `r${state.nextId++}`, tick: state.tick, ...r });
  state.reports.splice(REPORTS_MAX);
}

const look = ({ name, raceId, sex, classId, level, face = 0 }: Look): Look => ({ name, raceId, sex, classId, level, face });
/** 영웅이 손에 든 무기(직업의 ID). 입은 무기가 없으면 자기 직업의 무기다 */
export const armsOf = (state: GameState, content: Content, h: Pick<Recruit, 'id' | 'classId'>): string => heroItems(state, h.id).map(x => kindOf(content, x).classId).find(Boolean) ?? h.classId;
const armed = (state: GameState, content: Content, h: HeroState): Look => { const arms = armsOf(state, content, h); return { ...look(h), ...(arms !== h.classId && { arms }) }; };
/** 다른 성을 지키는 장수의 얼굴. 성마다 늘 같다 */
export const lordFace = (content: Content, realmId: string): number => Math.floor(luckAt(realmId, 4) * content.rules.faces);
/** 다른 성을 지키는 장수의 모습. 성마다 늘 같다 */
function lord(state: GameState, content: Content, def: RealmDef): Look & { face: number } {
  const race = content.races.find(r => r.id === def.raceId)!, sex = luckAt(def.id, 1) < 0.5 ? 'm' : 'f', pick = <T>(list: T[], mark: number) => list[Math.floor(luckAt(def.id, mark) * list.length)]!;
  return { name: pick(race.names[sex], 2), raceId: race.id, sex, classId: pick(race.classes, 3), level: realmLevel(state, def), face: lordFace(content, def.id) };
}

/** 들판에 나온 영웅을 이겼을 때 얻는 것: 레벨이 가장 가까운 몬스터의 두 배 */
export function bounty(state: GameState, content: Content, foe: FoeState): MonsterDef {
  const like = scenario(state, content).monsters.filter(m => !m.boss).reduce((a, b) => Math.abs(b.level - foe.level) < Math.abs(a.level - foe.level) ? b : a);
  return { ...like, id: foe.id, name: foe.name, gold: like.gold * 2, xp: like.xp * 2, spoils: like.spoils * 2 };
}
/** 한 시간마다: 가까운 성의 영웅이 부대를 이끌고 들판에 나온다 */
function sally(state: GameState, content: Content) {
  const { rules } = content, random = () => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v; }, pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]!;
  if (resting(state, content) || resting(state, content, state.tick + rules.foeSeconds)) return;
  const out = Object.values(state.foes), room = rules.foeMax - out.filter(f => f.goneAt === null && !breed(state, content, f.toId)).length;
  if (room <= 0 || random() * 100 >= rules.foeChance) return;
  const mine = Object.values(state.cities).filter(c => c.ownerId === state.playerFactionId), town = pick(mine);
  const close = around(state, content, town.id).slice(0, 12);
  const free = (r: RealmDef) => !friendly(state, r.id) && !out.some(f => f.realmId === r.id);
  const def = pick(close.filter(free)), others = close.filter(r => r !== def);
  if (!def || !others.length) return;
  const bold = levelOf(town, 'town') >= rules.foeTown, raid = bold && random() * 100 < rules.foeRaid, id = `f${state.nextId++}`;
  const group = [def];
  if (raid && rules.bandChance && rules.bandShare && rules.bandMax > 1 && levelOf(town, 'town') >= rules.bandTown && random() * 100 < rules.bandChance) {
    const allies = bloc(state, def.id).flatMap(id => realm(state, content, id) ?? []);
    for (const r of [...allies, ...others]) {
      if (group.length >= Math.min(rules.bandMax, room)) break;
      if (free(r) && !group.includes(r) && headcount(realmTroops(state, content, r))) group.push(r);
    }
  }
  const bandId = group.length > 1 ? id : null, ratio = rules.foeShare * (bandId ? rules.bandShare : 1);
  // 닿기 전에 다 캘 곳은 노리지 않는다
  const held = bold && !raid ? Object.values(state.sites).filter(x => ownerOf(state, x.id) === state.playerFactionId && x.until! > state.tick + rules.foeSeconds) : [], claim = held.length && random() * 100 < rules.foeSite ? pick(held).id : null;
  for (const r of group) {
    const troops = Object.fromEntries(Object.entries(realmTroops(state, content, r)).map(([u, n]) => [u, Math.ceil(n * ratio)]).filter(([, n]) => n));
    if (!headcount(troops)) return;
    const key = r === def ? id : `f${state.nextId++}`, { name, sex, classId, level } = lord(state, content, r);
    state.foes[key] = { name, sex, classId, level, id: key, bandId, realmId: r.id, troops, toId: raid ? town.id : claim ?? pick(others).id, departAt: state.tick, arriveAt: state.tick + rules.foeSeconds, goneAt: null };
  }
}
/** 사냥 부대가 닿는 때와 그들이 잡은 몬스터가 나타나는 때를 이만큼의 시각(초)에 맞춘다. 앱을 꺼 둔 시간을 적은 걸음으로 계산하려는 것이다 */
const HUNT_STEP = 1800;
/** 한 시간마다: 내 성 둘레의 다른 성들이 자기 성에서 가까운, 이길 만한 몬스터를 사냥하러 나온다 */
function forage(state: GameState, content: Content) {
  const { rules } = content, random = () => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v; }, pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  if (resting(state, content) || resting(state, content, state.tick + rules.foeSeconds)) return;
  const mine = Object.values(state.cities).filter(c => c.ownerId === state.playerFactionId), { world: w } = scenario(state, content);
  // 시작하는 땅의 몬스터는 플레이어가 처음 키울 영웅의 몫으로 남겨 둔다
  const all = monsters(state, content).filter(m => !m.boss && !respawnIn(state, m.id) && !(w && inside(w, position(state, content, m.id), state.origin)));
  for (let i = 0; i < rules.hunterSend && Object.values(state.foes).filter(f => f.goneAt === null && breed(state, content, f.toId)).length < rules.hunterMax; i++) {
    const def = pick(around(state, content, pick(mine)!.id).slice(0, 24).filter(r => !friendly(state, r.id) && !Object.values(state.foes).some(f => f.realmId === r.id)));
    if (!def) return;
    const { name, sex, classId, level } = lord(state, content, def), id = `f${state.nextId}`, troops = Object.fromEntries(Object.entries(realmTroops(state, content, def)).filter(([, n]) => n));
    const party = (toId: string): FoeState => ({ id, realmId: def.id, name, sex, classId, level, troops, toId, departAt: state.tick, arriveAt: state.tick + Math.ceil(rules.foeSeconds * (0.5 + random() / 2) / HUNT_STEP) * HUNT_STEP, goneAt: null, bandId: null });
    const wins = (toId: string) => { const [units, a, d] = sides(state, content, [], toId, [party(toId)]); return force(units, a) > force(units, [d]) * 1.2; };
    // 누가 이미 가고 있는 몬스터는 가로채지 않는다
    const sought = new Set([...Object.values(state.foes), ...Object.values(state.armies)].map(x => x.toId));
    const prey = pick(near(state, content, def.id, all.filter(m => m.level <= level && !sought.has(m.id))).slice(0, 12).filter(m => wins(m.id)));
    if (prey) { state.nextId++; state.foes[id] = party(prey.id); }
  }
}
/** 쓰러진 몬스터가 다시 나타난다. 가까운 빈자리 가운데 한 곳에, 1부터 그곳의 본래 레벨보다 조금 높은 레벨까지 무작위로, 약한 것이 더 자주 나온다. 그래서 내 성 둘레에 약한 몬스터가 늘 있다 */
function rise(state: GameState, content: Content) {
  for (const [id, at] of Object.entries(state.slain)) {
    if (at > state.tick) continue;
    // 이곳으로 가던 부대가 닿을 때까지는 나타나지 않는다. 가던 길이 갑자기 꺾이지 않게 한다
    const late = Math.max(...Object.values(state.armies).filter(a => a.toId === id || own(state.foes, a.toId)?.toId === id).map(a => a.fightAt), ...Object.values(state.foes).filter(f => f.toId === id && f.goneAt === null).map(f => f.arriveAt));
    if (late >= state.tick) { state.slain[id] = late + 1; continue; }
    delete state.slain[id];
    const { world: w, cities, realms, sites, monsters: all } = scenario(state, content), { rules } = content;
    if (!w) continue;
    const random = () => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v; }, pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]!, key = (p: Spot) => p.x * 1e4 + p.y /* 자리는 모두 1만보다 작은 정수다 */, far = (a: Spot, b: Spot) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2; // 견주기만 하므로 제곱 그대로 쓴다
    const spots = [...cities, ...realms, ...sites, ...all].filter(d => d.id !== id).map(d => position(state, content, d.id)), used = new Set(spots.map(key)), old = position(state, content, id);
    // 시작하는 땅에는 칸에 맞추지 않고 놓은 것들이 있어 거리를 잰다
    const def = breed(state, content, id)!, pool: Spot[] = def.water ? w.waters.filter(p => p.kind === def.water && !inside(w, p, state.origin, w.shore)) : w.cells;
    const free: { d: number; p: Spot }[] = [], most = rules.wildCells;
    // 가까운 순서로 정해진 수만큼만 골라 둔다. 모두 줄 세우면 느리다
    for (const p of pool) {
      const d = far(p, old);
      if ((free.length === most && d >= free[most - 1]!.d) || used.has(key(p)) || key(p) === key(old) || (inside(w, p, state.origin) && spots.some(q => far(p, q) < (w.margin * 1.5) ** 2))) continue;
      const i = free.findLastIndex(x => x.d <= d) + 1;
      free.splice(i, 0, { d, p }); free.splice(most);
    }
    const to = free.length ? pick(free).p : old;
    const base = layouts.get(scenario(state, content))!.spots, common = all.filter(m => !m.boss && m.water === def.water);
    if (def.boss) { state.wilds[id] = { x: to.x, y: to.y, like: id }; continue; }
    const here = common.map(m => [far(to, base.get(m.id)!), m.level] as const).reduce((a, b) => b[0] < a[0] ? b : a)[1], top = Math.max(...common.map(m => m.level)), level = 1 + Math.floor(random() ** 2 * Math.min(top, here + rules.wildLevels));
    const off = Math.min(...common.map(m => Math.abs(m.level - level)));
    state.wilds[id] = { x: to.x, y: to.y, like: pick(common.filter(m => Math.abs(m.level - level) === off)).id };
  }
}
/** 다른 성이 부대를 내보내 잃은 만큼 수비군이 줄어든다 */
function bleed(state: GameState, content: Content, def: RealmDef, sent: Amounts, left: Amounts) {
  if (own(state.cities, def.id)) return;
  const have = realmTroops(state, content, def);
  state.realms[def.id] = { ...realmState(state, def.id), hurt: { troops: Object.fromEntries(Object.entries(have).map(([u, n]) => [u, Math.max(0, n - (sent[u] ?? 0) + (left[u] ?? 0))])), until: state.tick + content.rules.realmHeal } };
}
/** 다른 성 a가 b를 친 결과. 이기면 내구도를 깎고, 0이 되면 차지한다 */
function clash(state: GameState, content: Content, a: RealmDef, b: RealmDef, sent: Amounts, left: Amounts, kept: Amounts, won: boolean) {
  const w = state.world;
  bleed(state, content, a, sent, left);
  state.realms[b.id] = { ...realmState(state, b.id), hurt: { troops: won ? {} : kept, until: state.tick + content.rules.realmHeal } };
  if (!won) return;
  if (strike(state, content, b.id).left) return tell(state, 'raid', a.id, b.id);
  for (const [id, by] of Object.entries(w.lords)) if (by === b.id) delete w.lords[id];
  w.lords[b.id] = a.id;
  w.rise[a.id] = Math.min(content.rules.realmRise, (own(w.rise, a.id) ?? 0) + 1);
  w.pacts = w.pacts.filter(p => !p.includes(b.id));
  tell(state, 'take', a.id, b.id);
}
/** a가 b를 칠 수 있는지: 점령되지 않았고, 같은 편이나 플레이어의 동맹이나 속국이나 보호막이 있는 성이 아니다 */
function hostile(state: GameState, content: Content, a: RealmDef, b: RealmDef): boolean {
  const { lords } = state.world, friends = [a.id, ...bloc(state, a.id)];
  return !own(lords, a.id) && !friendly(state, b.id) && !friends.includes(b.id) && !friends.includes(own(lords, b.id) ?? '') && !siege(state, content, b.id).shield;
}
/** 내 숲이나 광산을 빼앗으러 온 부대. 지키는 부대가 없거나 지면 빼앗기고, 이곳은 주인 없는 곳이 된다 */
function seize(state: GameState, content: Content, foe: FoeState, site: SiteState) {
  const guards = garrison(state, content, site.id), from = foeHome(state, content, foe), sent = { ...foe.troops };
  if (guards.length) {
    hunt(state, content, guards, bounty(state, content, foe), foe);
    if (state.reports[0]!.won) return;
    bleed(state, content, from, sent, foe.troops);
  } else report(state, {
    ownerId: state.playerFactionId, heroId: '', heroName: '', placeId: site.id, won: false, defend: true, title: placeName(state, content, site.id), heroes: [], rival: look({ ...foe, raceId: from.raceId, face: lordFace(content, foe.realmId) }),
    sent: {}, left: {}, enemy: sent, enemyLeft: sent, rounds: [], xp: 0, levels: 0, loot: {}, health: 100, items: [], wounded: 0, wall: null,
  });
  release(state, content, site);
}
/** 들판을 지난 부대가 목적지에 닿았다. 몬스터면 사냥하고 성이면 공격한다. 이긴 성에서는 자원의 일부를 빼앗고 내구도를 깎는다 */
function raid(state: GameState, content: Content, foe: FoeState) {
  const arrived = foe.bandId ? Object.values(state.foes).filter(f => f.bandId === foe.bandId && f.goneAt === null) : [foe];
  for (const f of arrived) f.goneAt = state.tick;
  const group = foe.bandId ? arrived.filter(f => !own(state.cities, f.realmId) && !friendly(state, f.realmId)) : arrived;
  if (!group.length) return;
  foe = group[0]!;
  const city = own(state.cities, foe.toId), prey = monster(state, content, foe.toId), other = realm(state, content, foe.toId), from = foeHome(state, content, foe);
  if (resting(state, content) || own(state.cities, foe.realmId)) return; // 떠나온 성이 그사이 내 것이 됐으면 흩어진다
  const site = own(state.sites, foe.toId);
  if (site) { if (ownerOf(state, site.id) === state.playerFactionId && !friendly(state, foe.realmId)) seize(state, content, foe, site); return; }
  if (prey ? respawnIn(state, prey.id) : other ? !hostile(state, content, from, other) : city?.ownerId !== state.playerFactionId || friendly(state, foe.realmId) || siege(state, content, foe.toId).shield) return;
  const guards = city ? keepers(state, content, city.id) : [], guard = guards[0], sent = { ...city?.troops }, b = fight(state, content, sides(state, content, [], foe.toId, group));
  if (other) return clash(state, content, from, other, foe.troops, b.attacker, b.defender, b.won);
  const enemy: Amounts = {};
  group.forEach((f, i) => {
    add(enemy, f.troops);
    bleed(state, content, foeHome(state, content, f), f.troops, b.parties[i]!);
  });
  if (prey) {
    if (b.won) { state.slain[prey.id] = Math.ceil((state.tick + prey.respawn) / HUNT_STEP) * HUNT_STEP; tell(state, 'hunt', foe.realmId, own(state.wilds, prey.id)?.like ?? prey.id); }
    return;
  }
  const mine = city!, xp = headcount(enemy) - headcount(b.attacker), levels = guards.reduce((n, h) => n + gainXp(state, content, h, xp), 0), title = group.length > 1 ? `${placeName(state, content, from.id)} 외 ${group.length - 1}곳 연합군` : mine.name;
  if (!b.won) revive(state, content, mine.ownerId, mine.raceId, sent, b.defender, guard);
  mine.troops = { ...b.defender };
  const loot = b.won ? share(content, mine.resources) : {}, wall = b.won ? strike(state, content, mine.id) : null;
  add(mine.resources, times(loot, -1));
  const fallen = wall?.left === 0 && Object.values(state.cities).some(c => c !== mine && c.ownerId === mine.ownerId);
  if (wall?.left === 0 && !fallen) {
    // 마지막 성은 함락되지 않는다. 내구도 1로 버틴다
    wall.left = 1;
    state.sieges[mine.id]!.lost = wall.max - 1;
  }
  report(state, {
    raceId: mine.raceId, ownerId: mine.ownerId!, heroId: guard?.id ?? '', heroName: crew(guards), placeId: mine.id, won: !b.won, defend: true, title, heroes: guards.map(h => armed(state, content, h)), rival: look({ ...foe, raceId: from.raceId, face: lordFace(content, foe.realmId) }),
    sent, left: { ...b.defender }, enemy, enemyLeft: { ...b.attacker }, rounds: b.rounds.map(([a, d]): [number, number] => [d, a]), xp, levels, loot, health: Math.ceil(headcount(b.attacker) / headcount(enemy) * 100), items: [], wounded: fallen ? 0 : admit(state, content, mine, sent, b.defender), wall,
  });
  if (fallen) lose(state, content, mine, foe, b.parties[0]!);
}
/** 내 성이 함락됐다. 머물던 영웅과 밖에 나간 영웅은 자리가 있는 내 다른 성으로 옮기고, 자리가 없으면 떠난다. 장비는 보관함에 남는다 */
function lose(state: GameState, content: Content, city: CityState, foe: FoeState, troops: Amounts) {
  const at = position(state, content, city.id), far = (c: CityState) => { const p = position(state, content, c.id); return Math.hypot(p.x - at.x, p.y - at.y); };
  const rest = Object.values(state.cities).filter(c => c !== city && c.ownerId === city.ownerId).sort((a, b) => far(a) - far(b));
  for (const t of Object.values(state.tasks)) if (t.cityId === city.id) {
    delete state.tasks[t.id];
    if (t.kind === 'build') clear(city, t);
  }
  for (const site of citySites(state, city.id)) release(state, content, site);
  // 이 성을 도우러 오던 부대는 제 성으로 돌아간다
  for (const a of Object.values(state.armies)) if (a.toId === city.id && a.homeId !== city.id) goBack(state, content, a);
  city.governor = null;
  const homeless = [...cityHeroes(state, city.id), ...Object.values(state.armies).filter(a => a.homeId === city.id).map(a => state.heroes[a.heroId]!)];
  for (const h of homeless) {
    // 가고 있던 성에는 이미 제 자리를 맡아 두었다
    const a = Object.values(state.armies).find(a => a.heroId === h.id), to = rest.find(c => housed(state, c.id) - Number(a?.toId === c.id) < content.rules.heroesPerCity);
    if (to && a) Object.assign(a, { homeId: to.id, ...(a.toId === city.id && { toId: to.id, from: armyAt(state, content, a), departAt: state.tick, arriveAt: a.camped ? state.tick : Math.max(state.tick + 1, a.arriveAt), fightAt: a.camped ? state.tick : Math.max(state.tick + 1, a.arriveAt) }) });
    else if (to) h.cityId = to.id;
    else {
      for (const x of heroItems(state, h.id)) x.heroId = null;
      delete state.heroes[h.id];
      if (a) delete state.armies[a.id];
    }
  }
  if (state.league?.cityId === city.id) state.league.cityId = rest[0]!.id;
  state.fallen = state.fallen.filter(id => id !== city.id);
  note(state, 'lost', city.name);
  if (scenario(state, content).realms.some(r => r.id === city.id)) {
    delete state.cities[city.id];
    state.realms[city.id] = { ...realmState(state, city.id), name: city.name };
    if (!own(state.world.lords, foe.realmId)) state.world.lords[city.id] = foe.realmId;
  } else Object.assign(city, { ownerId: null, troops: { ...troops }, wounded: {}, tavern: null, captives: [], shop: [] }); // 처음 시작한 성은 적의 병력이 지키는 빈 성이 된다
}

/** 이 성을 속국으로 삼을 수 없는 이유. 할 수 있으면 null */
export function vassalBlock(state: GameState, content: Content, city: CityState): string | null {
  const rest = Object.values(state.cities).filter(c => c !== city && c.ownerId === city.ownerId), { heroesPerCity } = content.rules;
  if (!scenario(state, content).realms.some(r => r.id === city.id)) return '처음 세운 성은 속국으로 삼을 수 없습니다';
  if (!rest.length) return '하나뿐인 성은 속국으로 삼을 수 없습니다';
  if (Object.values(state.armies).some(a => a.homeId === city.id || a.toId === city.id)) return '이 성을 오가는 부대가 모두 닿은 뒤에 정해 주세요';
  return cityHeroes(state, city.id).length > rest.reduce((n, c) => n + Math.max(0, heroesPerCity - housed(state, c.id)), 0) ? '이 성의 영웅들이 옮겨 갈 자리가 다른 성에 없습니다' : null;
}
/** 점령했던 성을 돌려주고 속국으로 삼는다. 영웅과 병력, 창고에 들어가는 만큼의 자원은 가까운 내 성으로 옮기고, 남은 포로는 풀려난다 */
function submit(state: GameState, content: Content, city: CityState) {
  const rest = near(state, content, city.id, Object.values(state.cities).filter(c => c !== city && c.ownerId === city.ownerId)), to = rest[0]!;
  for (const t of Object.values(state.tasks)) if (t.cityId === city.id) {
    delete state.tasks[t.id];
    add(city.resources, t.paid);
    if (t.kind === 'heal') add(city.wounded, t.troops);
  }
  for (const site of citySites(state, city.id)) release(state, content, site);
  for (const h of cityHeroes(state, city.id)) h.cityId = rest.find(c => housed(state, c.id) < content.rules.heroesPerCity)!.id;
  if (state.league?.cityId === city.id) state.league.cityId = to.id;
  for (const p of Object.values(state.pleas)) if (p.kind === 'ransom' && city.captives.some(h => h.id === p.targetId)) delete state.pleas[p.id];
  delete state.cities[city.id];
  add(to.troops, city.troops);
  add(to.wounded, city.wounded);
  stow(state, content, to, city.resources);
  Object.assign(mood(state, city.id, 'vassal', content.rules.vassalFavor), { name: city.name, vassal: true, hurt: { troops: {}, until: state.tick + content.rules.realmHeal } });
  note(state, 'vassal', city.name);
}

/** 함께 도착한 부대들이나 숲과 광산을 지키던 부대들이 몬스터나 숲과 광산을 지키는 몬스터나 들판의 적 부대(foe)와 싸운다. 지면 몬스터는 다시 기운을 차린다. 경험치는 모두가 다 받는다 */
function hunt(state: GameState, content: Content, group: ArmyState[], prey: MonsterDef, foe?: FoeState) {
  const place = foe?.id ?? group[0]!.toId, site = own(state.sites, place);
  // 먼저 온 부대가 쓰러뜨렸으면 그대로 돌아간다
  if (respawnIn(state, place)) return group.forEach(a => goBack(state, content, a));
  const parties = group.map(a => ({ hero: state.heroes[a.heroId]!, troops: a.troops, raceId: armyRace(state, a) }));
  const b = fight(state, content, sides(state, content, parties, place));
  const loot: Amounts = {}, items: Item[] = [], left: Amounts = {}, enemy = foe ? foe.troops : { [prey.id]: prey.count };
  if (foe) foe.troops = { ...b.defender };
  if (b.won) {
    if (foe) {
      // 부대를 잃은 성은 한동안 수비가 줄어든다
      foe.goneAt = state.tick;
      // 사냥하러 온 병력은 성 전체의 병력이다. 들판에서 이겼다고 성이 텅 비지는 않게 다른 부대만큼만 줄인다
      bleed(state, content, foeHome(state, content, foe), breed(state, content, foe.toId) ? Object.fromEntries(Object.entries(enemy).map(([u, n]) => [u, Math.ceil(n * content.rules.foeShare)])) : enemy, {});
    } else if (site) {
      // 부대가 떠나온 성이 자원을 받는다. 남은 매장량을 이어서 캔다
      release(state, content, site);
      Object.assign(site, { cityId: group[0]!.homeId, until: state.tick + siteSeconds(siteKind(state, content, place), site.level, site.left) });
    } else {
      state.slain[prey.id] = state.tick + prey.respawn;
      fulfil(state, content, 'hunt', prey.id);
      if (prey.boss && !state.annals.some(x => x.kind === 'boss' && x.a === prey.name)) note(state, 'boss', prey.name);
    }
    const random = () => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v; };
    const homes = group.map(a => state.cities[a.homeId]!);
    const bonus = Math.max(...parties.map(p => gear(state, content, p.hero.id).gold ?? 0));
    let gold = Math.round(prey.gold * (0.8 + random() * 0.4) * (100 + bonus) / 100);
    for (let i = 0; i < prey.drops; i++) {
      const relic = i === 0 && random() * 100 < prey.relic, odds = relic ? prey.odds.map((_, i) => Number(i === prey.odds.length - 1)) : prey.odds;
      const [item, rng] = rollItem(content, `i${state.nextId++}`, odds, state.rng);
      state.rng = rng;
      items.push(item);
      if (bag(state).length < content.rules.bagMax) state.items[item.id] = { ...item, options: { ...item.options }, heroId: null };
      else gold += sellPrice(content, item);
    }
    // 자재는 영웅들이 떠나온 성의 창고에 나눠 담고, 넘치는 것은 버린다
    const nation = state.factions[group[0]!.ownerId]!, known = content.resources.filter(r => r.realm && !r.unlimited && ageOf(content, r.ageId).order <= ageOf(content, nation.ageId).order);
    for (let i = 0; i < (prey.boss ? 2 : 1) && known.length; i++) {
      const r = known.splice(Math.floor(random() * known.length), 1)[0]!, share = Math.max(1, Math.round(prey.spoils * (0.7 + random() * 0.6) / group.length));
      for (const c of homes) {
        const have = c.resources[r.id] ?? 0, n = Math.min(share, Math.max(0, (cityStats(state, content, c).store ?? 0) - have));
        add(c.resources, { [r.id]: n });
        add(loot, { [r.id]: n });
      }
    }
    if (homes[0]) add(homes[0].resources, { gold });
    add(loot, { gold });
  }
  let levels = 0, wounded = 0;
  for (const [i, a] of group.entries()) {
    const { hero } = parties[i]!, after = b.parties[i]!;
    if (b.won) levels += gainXp(state, content, hero, prey.xp);
    if (b.won) revive(state, content, a.ownerId, armyRace(state, a), a.troops, after, hero);
    wounded += admit(state, content, state.cities[a.homeId]!, a.troops, after);
    add(left, after);
    // 모두 제 성으로 돌아간다. 지키던 부대는 이기면 그대로 머문다
    if (b.won && a.camped) camp(state, content, a, after); else goBack(state, content, a, after);
  }
  const sent: Amounts = {}, first = parties[0]!.hero, now = own(state.wilds, place)?.like, known = (t: Amounts): Amounts => now ? { [now]: t[place] ?? 0 } : t; // 나중에 다른 모습으로 나타나도 기록은 그대로 남게
  for (const a of group) add(sent, a.troops);
  report(state, {
    raceId: parties[0]!.raceId, ownerId: first.ownerId, heroId: first.id, heroName: crew(parties.map(p => p.hero)), placeId: !foe ? place : group[0]!.camped ? foe.toId : foe.realmId, won: b.won, defend: false, title: site ? placeName(state, content, place) : prey.name, heroes: parties.map(p => armed(state, content, p.hero)), rival: foe ? look({ ...foe, raceId: foeHome(state, content, foe).raceId, face: lordFace(content, foe.realmId) }) : null,
    sent, left, enemy: known(enemy), enemyLeft: known({ ...b.defender }), rounds: b.rounds, xp: b.won ? prey.xp : 0, levels, loot, health: Math.ceil(b.health * 100), items, wounded, wall: null,
  });
}
/** 보관함에 있는 장비 */
export const bag = (state: GameState): OwnedItem[] => Object.values(state.items).filter(x => x.heroId === null);

/** 숲이나 광산에서 주인이 손을 뗀다. 남은 매장량은 그대로 있고, 지키던 부대는 제 성으로 돌아간다 */
const release = (state: GameState, content: Content, site: SiteState) => { for (const a of garrison(state, content, site.id)) goBack(state, content, a); Object.assign(site, { left: siteLeft(state, content, site), cityId: null, until: null }); };
/** 다 캔 숲과 광산이 사라지고, 때가 되면 내 성 하나의 둘레 어딘가에 다른 레벨로 다시 생긴다. 시작한 곳에서 멀수록, 그 성의 중앙성이 높을수록 높은 레벨이 나온다 */
function exhaust(state: GameState, content: Content) {
  const { rules } = content, w = scenario(state, content).world, random = () => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v; }, pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]!;
  const far = (p: Spot, q: Spot) => Math.hypot(p.x - q.x, p.y - q.y);
  for (const x of Object.values(state.sites)) {
    if (x.until === null || x.until > state.tick) continue;
    if (x.cityId !== null) { release(state, content, x); Object.assign(x, { cityId: null, left: 0, until: state.tick + rules.siteBack }); continue; }
    // 이곳으로 가던 부대가 닿을 때까지는 자리를 옮기지 않는다
    if (Object.values(state.armies).some(a => a.toId === x.id)) continue;
    const { levels } = siteKind(state, content, x.id);
    if (w) {
      const { cities, realms, monsters: all } = scenario(state, content), key = (p: Spot) => `${p.x},${p.y}`, used = new Set([...cities, ...realms, ...all, ...Object.values(state.sites)].map(d => key(position(state, content, d.id))));
      const free = w.cells.filter(p => !inside(w, p, state.origin) && !used.has(key(p))), city = pick(Object.values(state.cities).filter(c => c.ownerId === state.playerFactionId)), home = position(state, content, city.id);
      const { x: px, y: py } = pick(free.sort((a, b) => far(a, home) - far(b, home)).slice(0, rules.siteCells));
      const start = { x: state.origin.x + w.size / 2, y: state.origin.y + w.size / 2 }, part = far({ x: px, y: py }, start) / Math.max(...w.cells.map(p => far(p, start)));
      x.at = { x: px, y: py };
      x.level = Math.max(1, Math.min(levels.length, Math.round(part * levels.length * 0.7 + random() * (levelOf(city, 'town') + 1))));
    }
    Object.assign(x, { left: levels[x.level - 1]!.reserve, until: null });
  }
}

/** 종족과 영웅의 힘으로 전사자 일부가 돌아온다. 싸움에서 이기고 지는 것은 바뀌지 않는다 */
function revive(state: GameState, content: Content, factionId: string | null, raceId: string, before: Amounts, after: Amounts, hero?: HeroState) {
  const percent = (nationStats(state, content, factionId, raceId).revive ?? 0) + (hero ? classOf(content, hero).effects.find(e => e.stat === 'revive')?.value ?? 0 : 0);
  if (percent) for (const [id, n] of Object.entries(before)) add(after, { [id]: Math.floor((n - (after[id] ?? 0)) * percent / 100) });
}

/** 오른 레벨 수를 돌려준다 */
function gainXp(state: GameState, content: Content, hero: HeroState, xp: number): number {
  const before = hero.level;
  hero.xp += Math.floor(xp * (100 + (gear(state, content, hero.id).xp ?? 0)) / 100);
  while (hero.level < content.rules.heroMaxLevel && hero.xp >= xpNeeded(content, hero.level)) hero.xp -= xpNeeded(content, hero.level++);
  if (hero.level >= content.rules.heroMaxLevel) hero.xp = 0;
  return hero.level - before;
}

/** 건물과 도시의 시대는 그대로, 작업은 취소, 자원은 일부만 넘겨받는다. 딸린 자원지는 주인 없는 땅이 되고 수비군은 흩어진다. 배운 연구는 이전 나라에 남는다. 비어 있던 성이나 옛 저장의 세력에게만 쓴다 */
function capture(state: GameState, content: Content, army: ArmyState) {
  const city = state.cities[army.toId]!;
  for (const t of Object.values(state.tasks)) if (t.cityId === city.id) {
    delete state.tasks[t.id];
    add(city.resources, t.paid);
    if (t.kind === 'train') city.population += t.population;
    else if (t.kind === 'build') clear(city, t);
  }
  for (const site of citySites(state, city.id)) release(state, content, site);
  for (const [id, n] of Object.entries(city.resources)) city.resources[id] = Math.floor(n * content.rules.captureKeep);
  city.governor = null;
  city.ownerId = army.ownerId;
  city.shop = [];
  city.tavern = null;
  city.troops = {};
  city.wounded = {};
}

/** 점령한 다른 성이 내 도시가 된다. 그 성의 레벨만큼 건물이 서 있고, 자원은 일부만 넘겨받는다. 부대는 돌아가므로 성은 비어 있다 */
function found(state: GameState, content: Content, army: ArmyState, def: RealmDef) {
  const captives = capturedHeroes(state, content, def), level = realmLevel(state, def), n = 1 + Math.floor(level / 3), many = (id: string) => Math.min(buildingDef(content, id).levels.length, Math.ceil(1 + (n - 1) / 0.6));
  const has = { town: n, house: many('house'), farm: many('farm'), lumber: many('lumber'), warehouse: n, ...(n > 1 && { market: n - 1, lab: n - 1 }), barracks: n, ...(n > 3 && { archery: n - 2, stable: n - 3 }) };
  state.cities[def.id] = {
    id: def.id, name: placeName(state, content, def.id), ownerId: army.ownerId, raceId: def.raceId, ageId: realmAge(content, level), slots: startSlots(content), jobs: {}, feastUntil: 0, governor: null,
    buildings: settle(content, has), resources: Object.fromEntries(content.resources.map(r => [r.id, !r.realm || r.unlimited || r.ageId !== content.ages[0]!.id ? 0 : Math.floor(400 * level * content.rules.captureKeep)])),
    accrued: {}, population: content.rules.startPopulation, troops: {}, wounded: {}, tavern: null, captives, shop: [],
  };
  add(state.cities[def.id]!.resources, { gold: 100 * level });
  // 가까운 같은 종족의 성이 붙잡힌 영웅을 돌려 달라고 한다
  const kin = near(state, content, def.id, neutral(state, content).filter(r => r !== def && r.raceId === def.raceId))[0];
  if (captives[0] && kin && !resting(state, content)) ask(state, content, { kind: 'ransom', realmId: kin.id, targetId: captives[0].id, take: '' });
  delete state.realms[def.id];
  delete state.scouts[def.id];
  // 이 성이 차지했던 곳들은 풀려나고, 다른 성과의 동맹도 끝난다
  const w = state.world;
  delete w.lords[def.id];
  delete w.rise[def.id];
  for (const [id, by] of Object.entries(w.lords)) if (by === def.id) delete w.lords[id];
  w.pacts = w.pacts.filter(p => !p.includes(def.id));
}
/** 함락한 성을 지키던 영웅 가운데 사로잡은 이들. 레벨이 높은 성일수록 여럿이 지킨다. 첫째는 전투에 나온 장수다 */
function capturedHeroes(state: GameState, content: Content, def: RealmDef): Recruit[] {
  const boss = lord(state, content, def), level = Math.min(content.rules.heroMaxLevel, boss.level), list: Recruit[] = [];
  for (let i = 0; i < realmHeroes(level); i++) {
    const [roll, next] = nextRandom(state.rng);
    state.rng = next;
    if (roll * 100 >= content.rules.captiveChance) continue;
    const [hero, rng] = recruit(content, def.raceId, level / 3, `h${state.nextId++}`, [...list, ...Object.values(state.heroes), boss], state.rng, i ? { level } : { name: boss.name, face: boss.face, sex: boss.sex, classId: boss.classId, level });
    state.rng = rng;
    list.push(hero);
  }
  return list;
}

/** 처음 짓다가 그만둔 건물의 자리를 비운다 */
function clear(city: CityState, t: BuildTask) { if (own(city.buildings, t.at)?.level === 0) delete city.buildings[t.at]; }

/** 선술집에 새 영웅들을 들인다. 때가 되지 않았으면 그대로다 */
function visit(state: GameState, content: Content) {
  for (const city of Object.values(state.cities)) {
    if (city.ownerId === null || (city.tavern && city.tavern.until > state.tick) || !levelOf(city, 'tavern')) continue;
    // 오래 꺼 두었어도 처음 정한 간격을 지킨다
    const { tavernSeconds } = content.rules, due = city.tavern?.until ?? state.tick;
    city.tavern = { offers: guests(state, content, city), until: due + (Math.floor((state.tick - due) / tavernSeconds) + 1) * tavernSeconds, paid: 0 };
  }
}
/** 선술집에 올 영웅들을 뽑는다 */
function guests(state: GameState, content: Content, city: CityState): Recruit[] {
  const luck = cityStats(state, content, city).heroLuck ?? 0, offers: Recruit[] = [];
  while (offers.length < content.rules.tavernOffers) {
    const taken = [...offers, ...Object.values(state.heroes)];
    const [hero, rng] = recruit(content, city.raceId, luck, `h${state.nextId++}`, taken, state.rng);
    state.rng = rng;
    offers.push(hero);
  }
  return offers;
}

/** 한 시간마다: 연합장이 몫을 받고, 속국이 자원을 바치고, 동맹의 친밀도가 식고, 가까운 성이 동맹을 제안하거나 멀어진 동맹이 약속을 깬다 */
function diplomacy(state: GameState, content: Content) {
  const { rules } = content, chance = (percent: number) => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v * 100 < percent; };
  const lead = state.league && state.cities[state.league.cityId]!, rest = resting(state, content);
  // 몫은 연합장의 성에 먼저 담고, 차면 같은 주인의 다른 성에 담는다. 모든 창고가 차면 더 받지 못한다. 금화는 한도가 없다
  if (lead) stow(state, content, lead, leagueIncome(state, content));
  stow(state, content, lead ?? Object.values(state.cities).find(c => c.ownerId === state.playerFactionId)!, tribute(state, content));
  for (const [id, r] of Object.entries(state.realms)) {
    if (r.ally) {
      if (state.tick % rules.fadeSeconds === 0) mood(state, id, 'fade', r.favor - 1);
      if (!rest && r.favor < rules.breakFavor && chance(rules.breakChance)) { Object.assign(r, { ally: false, word: 'broke' }); note(state, 'broke', placeName(state, content, id)); }
    } else if (!rest && r.favor >= rules.offerFavor && !r.word && !proposeBlock(state, content, id) && chance(rules.offerChance)) r.word = 'offer';
  }
}

/** 친밀도를 바꾼다. 충분히 친해진 순간 상대가 먼저 동맹을 제안한다 */
function warm(state: GameState, content: Content, id: string, kind: Why, by: number, giftAt?: number) {
  const before = realmState(state, id).favor, r = mood(state, id, kind, before + by), { offerFavor } = content.rules;
  r.giftAt = giftAt ?? r.giftAt;
  if (before < offerFavor && r.favor >= offerFavor && !resting(state, content) && !proposeBlock(state, content, id)) r.word = 'offer';
}
/** 값이 같은 자원을 서로 바꾼다 */
function barter(state: GameState, content: Content, city: CityState, def: RealmDef, give: string, take: string, kind: Why, favor: number) {
  const goods = tradeGoods(state, content, city, def);
  pay(state, city, { [give]: goods[give]! });
  stow(state, content, city, { [take]: goods[take]! });
  warm(state, content, def.id, kind, favor, state.tick + content.rules.tradeSeconds);
}

// ---- 다른 성이 먼저 보내는 요청 ----

/** 내 것이 아닌 다른 성 */
const neutral = (state: GameState, content: Content): RealmDef[] => scenario(state, content).realms.filter(r => !own(state.cities, r.id));
/** 이곳에서 가까운 순서 */
function near<T extends { id: string }>(state: GameState, content: Content, id: string, list: T[]): T[] {
  const p = position(state, content, id), far = (x: T) => { const q = position(state, content, x.id); return Math.hypot(p.x - q.x, p.y - q.y); };
  return list.map(x => [far(x), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
function ask(state: GameState, content: Content, p: Pick<Plea, 'kind' | 'realmId' | 'targetId' | 'take'>) {
  if (Object.keys(state.pleas).length >= content.rules.pleaMax) return;
  const id = `p${state.nextId++}`;
  state.pleas[id] = { id, ...p, state: 'asked', until: state.tick + content.rules.pleaWait };
}
/** 한 시간마다: 가까운 성 하나가 요청을 보낸다. 요즘 나와 싸운 성은 부탁하지 않고, 들어줄 수 없는 것도 부탁하지 않는다 */
function plead(state: GameState, content: Content) {
  const { rules } = content, open = Object.values(state.pleas), random = () => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v; }, pick = <T>(list: T[]): T | undefined => list[Math.floor(random() * list.length)];
  if (resting(state, content) || random() * 100 >= rules.pleaChance) return;
  const home = Object.values(state.cities).find(c => c.ownerId === state.playerFactionId)!, best = Math.max(...Object.values(state.heroes).filter(h => h.ownerId === state.playerFactionId).map(h => h.level));
  const def = pick(around(state, content, home.id).slice(0, 12).filter(r => !own(state.world.lords, r.id) && !realmState(state, r.id).word && !open.some(p => p.realmId === r.id || p.targetId === r.id) && !state.reports.some(x => x.placeId === r.id)));
  if (!def) return;
  const goods = Object.keys(tradeGoods(state, content, home, def));
  const swap = pick(goods.flatMap(give => goods.filter(take => !tradeBlock(state, content, home, def, give, take)).map(take => ({ give, take }))));
  const prey = pick(near(state, content, def.id, monsters(state, content).filter(m => !m.boss && m.level <= best && !respawnIn(state, m.id) && !open.some(p => p.targetId === m.id))).slice(0, 3));
  const rival = near(state, content, def.id, neutral(state, content).filter(r => r !== def && realmLevel(state, r) <= best && realmState(state, r.id).favor < rules.proposeFavor && !open.some(p => p.realmId === r.id || p.targetId === r.id) && hostile(state, content, def, r)))[0];
  const wish = pick([swap && { kind: 'trade' as const, targetId: swap.give, take: swap.take }, prey && { kind: 'hunt' as const, targetId: prey.id, take: '' }, rival && { kind: 'avenge' as const, targetId: rival.id, take: '' }].filter(x => !!x));
  if (wish) ask(state, content, { realmId: def.id, ...wish });
}
/** 맡은 부탁이 끝났다 */
function close(state: GameState, content: Content, p: Plea, good: boolean) {
  p.state = good ? 'done' : 'failed';
  warm(state, content, p.realmId, good ? 'plea' : 'late', good ? content.rules.pleaFavor[p.kind] : -content.rules.pleaFail);
}
const fulfil = (state: GameState, content: Content, kind: Plea['kind'], targetId: string) => { for (const p of Object.values(state.pleas)) if (p.kind === kind && p.targetId === targetId && p.state === 'taken' && p.until >= state.tick) close(state, content, p, true); };
/** 때가 지났거나 이제 뜻이 없는 요청을 정리한다. 남이 먼저 해결한 부탁은 벌 없이 없던 일이 된다 */
function sift(state: GameState, content: Content) {
  for (const p of Object.values(state.pleas)) {
    if (own(state.cities, p.realmId)) { delete state.pleas[p.id]; continue; }
    if (p.state === 'done' || p.state === 'failed') continue;
    const real = p.kind === 'trade' || (p.kind === 'hunt' ? !respawnIn(state, p.targetId) : p.kind === 'avenge' ? !own(state.cities, p.targetId) && !friendly(state, p.targetId) : Object.values(state.cities).some(c => c.captives.some(h => h.id === p.targetId)));
    if (!real || (p.state === 'asked' && p.until <= state.tick)) delete state.pleas[p.id];
    else if (p.until <= state.tick) close(state, content, p, false);
  }
}

// ---- 돌발 사건 ----

/** 사건에서 주고받는 양. 가장 높은 중앙성의 레벨을 곱한다 */
export const eventScale = (state: GameState): number => Math.max(1, ...Object.values(state.cities).filter(c => c.ownerId === state.playerFactionId).map(c => levelOf(c, 'town')));
/** 한 시간마다: 쉬는 시간이 아니면 가끔 일이 생긴다. 답을 기다리는 일은 하나뿐이다 */
function happen(state: GameState, content: Content) {
  const { events, rules } = content;
  if (!rules.eventChance || !events.length || state.event || resting(state, content)) return;
  const [roll, next] = nextRandom(state.rng), [which, rng] = nextRandom(next);
  state.rng = rng;
  if (roll * 100 < rules.eventChance) state.event = { id: events[Math.floor(which * events.length)]!.id, until: state.tick + rules.pleaWait, done: null };
}
/** 고른 일을 벌인다. 결과는 확인할 때까지 남는다 */
function settleEvent(state: GameState, content: Content, choice: number): Result {
  const e = state.event, x = e && content.events.find(d => d.id === e.id)?.choices[choice], home = Object.values(state.cities).find(c => c.ownerId === state.playerFactionId)!;
  if (!e) return fail('이미 지나간 일입니다');
  if (e.done) { state.event = null; return { ok: true }; }
  if (!x) return fail('고를 수 없습니다');
  const scale = eventScale(state), cost = times(x.cost ?? {}, scale), block = shortage(state, content, home, cost), random = () => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v; };
  if (block) return fail(block);
  pay(state, home, cost);
  const won = x.chance === undefined || random() * 100 < x.chance;
  e.done = { choice, won, item: null };
  if (!won) return { ok: true };
  stow(state, content, home, times(x.gain ?? {}, scale));
  if (x.people) home.population = Math.max(home.population, Math.min(home.population + x.people * scale, cityStats(state, content, home).popCap ?? 0));
  if (x.xp) for (const h of Object.values(state.heroes)) if (h.ownerId === state.playerFactionId) gainXp(state, content, h, x.xp * scale);
  if (x.favor) for (const r of near(state, content, home.id, neutral(state, content).filter(r => !friendly(state, r.id))).slice(0, 3)) warm(state, content, r.id, 'event', x.favor);
  if (x.item) {
    const [item, rng] = rollItem(content, `i${state.nextId++}`, itemOdds(content, scale), state.rng);
    state.rng = rng;
    e.done.item = item;
    if (bag(state).length < content.rules.bagMax) state.items[item.id] = { ...item, options: { ...item.options }, heroId: null };
    else add(home.resources, { gold: sellPrice(content, item) });
  }
  return { ok: true };
}

function note(state: GameState, kind: Annal['kind'], a: string) { state.annals.unshift({ tick: state.tick, kind, a }); state.annals.splice(ANNALS_MAX); }
const NEWS_MAX = 12;
function tell(state: GameState, kind: News['kind'], a: string, b: string) { if (kind === 'hunt') state.world.news = state.world.news.filter((n, i, all) => n.kind !== 'hunt' || all.slice(0, i).filter(x => x.kind === 'hunt').length < 2); /* 잦은 사냥 소식이 다른 소식을 밀어내지 않게 한다 */ state.world.news.unshift({ tick: state.tick, kind, a, b }); state.world.news.splice(NEWS_MAX); }
/** 한 시간마다: 다른 성끼리 이웃을 점령하고 동맹을 맺는다. 플레이어의 성과 동맹은 건드리지 않는다 */
function rivalry(state: GameState, content: Content) {
  const { rules } = content, w = state.world, random = () => { const [v, rng] = nextRandom(state.rng); state.rng = rng; return v; }, pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  if (resting(state, content)) return;
  const free = scenario(state, content).realms.filter(r => !own(state.cities, r.id));
  const beside = (r: RealmDef) => around(state, content, r.id).filter(x => x !== r).slice(0, 6);
  /** 이웃을 한 번 친다. 싸우고 남은 병력이 많은 쪽이 이기기 쉽다 */
  const attack = (a: RealmDef, b: RealmDef) => {
    const have = realmTroops(state, content, a), held = realmTroops(state, content, b), x = headcount(have) ** 2, y = headcount(held) ** 2, won = random() * (x + y) < x, rate = toll(content, 1, Math.min(x, y) / Math.max(x, y, 1));
    const sent = Object.fromEntries(Object.entries(have).map(([u, n]) => [u, Math.ceil(n * rules.foeShare)]));
    clash(state, content, a, b, sent, won ? thin(sent, rate) : {}, won ? {} : thin(held, rate), won);
  };
  // 내구도가 깎인 성은 회복하기 전까지 가장 강한 이웃이 이어서 노린다. 플레이어가 치고 있는 성은 가로채지 않는다
  for (const id of Object.keys(state.sieges)) {
    const { left, max, shield } = siege(state, content, id), b = realm(state, content, id);
    if (left === max && !shield) delete state.sieges[id];
    else if (b && !shield && rules.realmWars && !state.reports.some(r => r.placeId === id && r.wall)) {
      const a = beside(b).filter(r => hostile(state, content, r, b)).sort((p, q) => headcount(realmTroops(state, content, q)) - headcount(realmTroops(state, content, p)))[0];
      if (a) attack(a, b);
    }
  }
  for (let i = 0; i < rules.realmWars; i++) {
    if (random() * 100 >= rules.realmWarChance) continue;
    const a = pick(free.filter(r => !own(w.lords, r.id)));
    if (!a) break;
    const b = pick(beside(a).filter(r => hostile(state, content, a, r)));
    if (b) attack(a, b);
  }
  if (random() * 100 < rules.realmPactChance) {
    // 이미 동맹이 있는 성이 더 모아서 연합으로 커지기도 한다
    const known = free.filter(r => w.pacts.some(p => p.includes(r.id))), a = pick(known.length && random() < 0.6 ? known : free.filter(r => !own(w.lords, r.id)));
    const friends = a ? bloc(state, a.id) : [], b = a && pick(beside(a).filter(r => !own(w.lords, r.id) && !friends.includes(r.id)));
    if (a && b) { w.pacts.push([a.id, b.id]); w.pacts.splice(0, w.pacts.length - rules.realmPactMax); tell(state, 'pact', a.id, b.id); }
  }
}

/** 게임 시간을 보낸다. 그 사이(마지막 1초를 빼고)에는 아무 일도 끝나지 않아야 한다 */
function advance(state: GameState, content: Content, seconds: number) {
  const sites: Record<string, SiteState[]> = {};
  for (const x of Object.values(state.sites)) if (x.cityId) (sites[x.cityId] ??= []).push(x);
  const seats = new Map<string | null, ReturnType<typeof seatOf>>(); // 성마다 다시 세지 않는다
  for (const city of Object.values(state.cities)) {
    if (!seats.has(city.ownerId)) seats.set(city.ownerId, seatOf(state, city.ownerId));
    produce(state, content, city, seconds, seats.get(city.ownerId)!, sites[city.id] ?? []);
  }
  state.tick += seconds;
  finishTasks(state, content);
  if (state.tick % HOUR === 0) for (const c of Object.values(state.cities)) if (c.governor) govern(state, content, c);
  exhaust(state, content);
  visit(state, content);
  if (state.tick % HOUR === 0) { diplomacy(state, content); rivalry(state, content); sally(state, content); forage(state, content); plead(state, content); happen(state, content); }
  rise(state, content);
  // 먼저 도착한 부대의 전투와 점령을 끝까지 마친 뒤 다음 부대로 간다
  for (const a of Object.values(state.armies)) if (!a.camped && a.fightAt <= state.tick && state.armies[a.id] === a) arrive(state, content, a);
  for (const f of Object.values(state.foes)) {
    if (f.goneAt === null && f.arriveAt <= state.tick) raid(state, content, f);
    if (f.goneAt !== null && !Object.values(state.armies).some(a => a.toId === f.id)) delete state.foes[f.id];
  }
  for (const [id, x] of Object.entries(state.scouts)) if (Math.max(x.until, x.back) <= state.tick) delete state.scouts[id];
  sift(state, content);
  if (state.event && !state.event.done && state.event.until <= state.tick) state.event = null;
}

/** 게임 시간을 1초 보낸다 */
export const tick = (state: GameState, content: Content): void => advance(state, content, 1);

/** 앱을 꺼 둔 시간을 한꺼번에 보낸다. 켜 둔 것과 똑같이 모든 것이 진행된다. 빨리 끝나게, 다음에 무언가 바뀌는 때까지 건너뛴다 */
export function runClosed(state: GameState, content: Content, seconds: number): void {
  for (let left = seconds; left > 0;) {
    const events = [
      state.tick + untilWeather(state, content),
      ...Object.values(state.cities).map(c => c.feastUntil > state.tick ? c.feastUntil : Infinity),
      ...Object.values(state.sieges).map(x => x.shield > state.tick ? x.shield : Infinity),
      ...Object.values(state.tasks).map(t => t.finishAt ?? Infinity), ...Object.values(state.armies).filter(a => !a.camped).map(a => a.fightAt),
      ...Object.values(state.cities).filter(c => c.ownerId !== null && levelOf(c, 'tavern')).map(c => c.tavern?.until ?? 0),
      ...Object.values(state.foes).map(f => f.arriveAt), ...Object.values(state.slain), ...Object.values(state.sites).map(x => x.until ?? Infinity), ...Object.values(state.pleas).filter(p => p.state === 'asked' || p.state === 'taken').map(p => p.until), state.event && !state.event.done ? state.event.until : Infinity, (Math.floor(state.tick / HOUR) + 1) * HOUR,
    ];
    const step = Math.max(1, Math.min(left, ...events.map(at => at - state.tick)));
    advance(state, content, step);
    left -= step;
  }
}

export const validJobs = (content: Content, jobs: Amounts) => !!jobs && typeof jobs === 'object' && !Array.isArray(jobs)
  && Object.entries(jobs).every(([id, n]) => content.jobs.some(j => j.id === id) && Number.isSafeInteger(n) && n > 0 && n <= 10) && headcount(jobs) <= 10;
export const validWork = (work: unknown) => Array.isArray(work) && new Set(work).size === work.length && work.every(x => ['build', 'research', 'train', 'heal'].includes(x));

export const feastCost = (content: Content, city: CityState): Amounts => times(content.rules.feast.cost, levelOf(city, 'town'));
export const feastBlock = (state: GameState, content: Content, city: CityState): string | null =>
  !content.rules.feast.seconds || city.feastUntil > state.tick ? '이미 잔치 중입니다' : shortage(state, content, city, feastCost(content, city));

export function craftBlock(state: GameState, content: Content, city: CityState, recipeId: string, count: number): string | null {
  const r = content.recipes.find(x => x.id === recipeId), missing = r?.requires.find(q => !meets(state, content, city, q));
  if (!r) return '만들 수 없습니다';
  if (levelOf(city, 'mill') < r.level) return `가공소 레벨 ${r.level}이 필요합니다`;
  if (missing) return `${missing.type === 'age' ? ageOf(content, missing.id).name : ''} 시대가 필요합니다`;
  const stats = cityStats(state, content, city), queue = cityTasks(state, city.id, 'craft');
  if (!Number.isSafeInteger(count) || count < 1) return '만들 수를 골라 주세요';
  if (count > (stats.craftMax ?? 0)) return '한 번에 만들 수 있는 수를 넘었습니다';
  if (queue.length >= content.rules.trainQueue) return '가공 대기열이 가득 찼습니다';
  const pending = queue.reduce((n, t) => n + (t.recipeId === recipeId ? t.count : 0), 0);
  if ((city.resources[recipeId] ?? 0) + pending + count > (stats.store ?? 0)) return '창고가 부족합니다';
  return shortage(state, content, city, times(r.cost, count));
}

export const rushBlock = (state: GameState, content: Content, task: Task): string | null =>
  task.kind !== 'build' || task.rushed || task.finishAt === null ? '자재를 투입할 수 없습니다' : shortage(state, content, state.cities[task.cityId]!, rushCost(content, task));
export function rushCost(content: Content, task: BuildTask): Amounts {
  const { wood = 0, stone = 0 } = buildingDef(content, task.buildingId).levels[task.level - 1]!.cost;
  const n = Math.max(5, Math.ceil((wood + stone) / 50));
  return { plank: n, brick: n };
}

// ---- 명령 ----

/** 명령 하나를 실행한다. 실패하면 상태를 전혀 바꾸지 않고 이유를 돌려준다. 플레이어와 AI가 함께 쓴다 */
export function execute(state: GameState, content: Content, actorId: string, cmd: Command): Result {
  if (cmd.type === 'recall') {
    const a = Object.values(state.armies).find(a => a.heroId === cmd.heroId), block = recallBlock(state, cmd.heroId);
    if (!a || a.ownerId !== actorId) return fail('밖에 나간 내 부대가 아닙니다');
    if (block) return fail(block);
    goBack(state, content, a);
    // 가장 늦던 영웅이 빠졌으면 남은 연합은 더 기다리지 않는다
    const rest = a.rallyId === null ? [] : Object.values(state.armies).filter(x => x.rallyId === a.rallyId), fightAt = Math.max(state.tick, ...rest.map(x => x.arriveAt));
    for (const x of rest) x.fightAt = fightAt;
    return { ok: true };
  }
  if (cmd.type === 'event') return actorId === state.playerFactionId ? settleEvent(state, content, cmd.choice) : fail('고를 수 없습니다');
  if (cmd.type === 'plea') {
    const p = own(state.pleas, cmd.pleaId), def = p && realm(state, content, p.realmId), home = Object.values(state.cities).find(c => c.ownerId === actorId);
    if (!p || !def || !home || actorId !== state.playerFactionId) return fail('이미 지나간 요청입니다');
    if (p.state === 'taken') return fail('이미 맡은 부탁입니다');
    if (p.state === 'asked' && !cmd.accept) warm(state, content, p.realmId, 'refuse', -content.rules.pleaRefuse);
    else if (p.state === 'asked') {
      if (p.kind === 'hunt' || p.kind === 'avenge') { Object.assign(p, { state: 'taken', until: state.tick + content.rules.pleaSeconds[p.kind] }); return { ok: true }; }
      const block = p.kind === 'trade' ? tradeBlock(state, content, home, def, p.targetId, p.take) : null, favor = content.rules.pleaFavor[p.kind];
      if (block) return fail(block);
      if (p.kind === 'trade') barter(state, content, home, def, p.targetId, p.take, 'plea', favor);
      else {
        for (const c of Object.values(state.cities)) c.captives = c.captives.filter(h => h.id !== p.targetId);
        warm(state, content, p.realmId, 'plea', favor);
      }
    }
    delete state.pleas[p.id];
    return { ok: true };
  }
  const task = (cmd.type === 'cancelTask' || cmd.type === 'rush') ? own(state.tasks, cmd.taskId) : undefined;
  if ((cmd.type === 'cancelTask' || cmd.type === 'rush') && !task) return fail('이미 끝났거나 없는 작업입니다');
  const city = own(state.cities, (cmd.type === 'cancelTask' || cmd.type === 'rush') ? task!.cityId : cmd.type === 'march' ? cmd.fromCityId : cmd.type === 'rally' ? cmd.marches[0]?.fromCityId ?? '' : 'realmId' in cmd && !('cityId' in cmd) ? Object.values(state.cities).find(c => c.ownerId === actorId)?.id ?? '' : cmd.cityId);
  if (!city) return fail('없는 도시입니다');
  if (city.ownerId !== actorId) return fail('내 도시가 아닙니다');
  const other = 'realmId' in cmd ? realm(state, content, cmd.realmId) : undefined;
  if ('realmId' in cmd && (!other || actorId !== state.playerFactionId)) return fail('없는 성입니다');

  /** 비용을 내고 대기열에 넣는다 */
  const order = (task: Pick<CraftTask, 'kind' | 'recipeId' | 'count'> | { kind: 'build'; buildingId: string; at: string; level: number } | { kind: 'train'; unitId: string; count: number; population: number; from?: string }
    | { kind: 'heal'; troops: Amounts } | { kind: 'research'; techId: string } | { kind: 'nation' | 'age'; ageId: string }, cost: Amounts): Result => {
    pay(state, city, cost);
    const id = `t${state.nextId++}`;
    state.tasks[id] = { id, cityId: city.id, startedAt: null, finishAt: null, paid: { ...cost }, ...task } as Task;
    startNext(state, content, city.id, laneOf(content, state.tasks[id]!));
    return { ok: true };
  };

  /** 바로 떠난다. fightAt: 연합이 모두 모이는 때 */
  const depart = (m: March, fightAt: number, rallyId: string | null) => {
    const departAt = state.tick, arriveAt = departAt + marchTime(state, content, m), waiting = campOf(state, m.heroId);
    if (waiting) return void Object.assign(waiting, { toId: m.toId, departAt, arriveAt, fightAt, rallyId, camped: false });
    const from = state.cities[m.fromCityId]!, troops = Object.fromEntries(Object.entries(m.troops).filter(([, n]) => n)), id = `a${state.nextId++}`;
    add(from.troops, times(troops, -1));
    for (const [id, n] of Object.entries(from.troops)) if (!n) delete from.troops[id];
    state.armies[id] = { id, ownerId: actorId, heroId: m.heroId, homeId: from.id, from: { ...position(state, content, from.id) }, toId: m.toId, troops, departAt, arriveAt, fightAt, rallyId, camped: false, loot: {} };
    state.heroes[m.heroId]!.cityId = null;
  };
  /** 이 장비를 이 영웅에게 줄 수 없는 이유 */
  const wearBlock = (x: Item, heroId: string): string | null => {
    const hero = own(state.heroes, heroId), need = armsKind(content, x);
    if (!hero || hero.ownerId !== actorId) return '내 영웅이 아닙니다';
    if (hero.cityId === null) return '행군 중인 영웅의 장비는 바꿀 수 없습니다';
    return fits(content, x, hero.classId) ? null : `${need} 무기는 ${need} 영웅만 쓸 수 있습니다`;
  };
  /** 장비를 입힌다. 같은 자리에 있던 것은 보관함으로 간다 */
  const wear = (x: OwnedItem, heroId: string) => {
    for (const y of heroItems(state, heroId)) if (y !== x && kindOf(content, y).slot === kindOf(content, x).slot) y.heroId = null;
    x.heroId = heroId;
  };
  /** 내가 가진 장비. 이 게임에서는 플레이어만 장비를 갖는다 */
  const mine = (id: string) => actorId === state.playerFactionId ? own(state.items, id) : undefined;
  const away = (x: OwnedItem) => x.heroId !== null && state.heroes[x.heroId]!.cityId === null;

  switch (cmd.type) {
    case 'jobs':
      if (!validJobs(content, cmd.jobs)) return fail('주민은 열 몫까지 나눌 수 있습니다');
      city.jobs = { ...cmd.jobs };
      return { ok: true };
    case 'governor':
      if (!validWork(cmd.work) || (cmd.heroId !== null && own(state.heroes, cmd.heroId)?.cityId !== city.id)) return fail('태수와 할 일을 확인해 주세요');
      city.governor = cmd.heroId === null ? null : { heroId: cmd.heroId, work: [...cmd.work] };
      return { ok: true };
    case 'feast': {
      const block = feastBlock(state, content, city);
      if (block) return fail(block);
      pay(state, city, feastCost(content, city));
      city.feastUntil = state.tick + content.rules.feast.seconds;
      return { ok: true };
    }
    case 'rush': {
      const block = rushBlock(state, content, task!);
      if (block || task?.kind !== 'build') return fail(block ?? '자재를 투입할 수 없습니다');
      pay(state, city, rushCost(content, task));
      task.rushed = true;
      task.finishAt! -= Math.floor((task.finishAt! - state.tick) / 4);
      return { ok: true };
    }
    case 'craft': {
      const { recipeId, count } = cmd, block = craftBlock(state, content, city, recipeId, count);
      return block ? fail(block) : order({ kind: 'craft', recipeId, count }, times(content.recipes.find(r => r.id === recipeId)!.cost, count));
    }
    case 'league': {
      const name = cmd.name.trim();
      if (!name) return fail('이름을 입력해 주세요');
      if ([...name].length > NAME_MAX) return fail(`이름은 ${NAME_MAX}자까지 쓸 수 있습니다`);
      const block = actorId !== state.playerFactionId ? '창설할 수 없습니다' : leagueBlock(state, content);
      if (block) return fail(block);
      if (!state.league) note(state, 'league', name);
      state.league = { name, cityId: city.id };
      return { ok: true };
    }
    case 'build': {
      const block = buildBlock(state, content, city, cmd.buildingId);
      if (block) return fail(block);
      const def = buildingDef(content, cmd.buildingId);
      if (!openPlots(content, city, def.id).includes(cmd.plot)) return fail('이 자리에는 지을 수 없습니다');
      const at = `b${state.nextId++}`;
      city.buildings[at] = { defId: def.id, level: 0, plot: cmd.plot };
      return order({ kind: 'build', buildingId: def.id, at, level: 1 }, def.levels[0]!.cost);
    }
    case 'upgrade': {
      const block = upgradeBlock(state, content, city, cmd.at);
      if (block) return fail(block);
      const { defId, level } = city.buildings[cmd.at]!;
      return order({ kind: 'build', buildingId: defId, at: cmd.at, level: level + 1 }, buildingDef(content, defId).levels[level]!.cost);
    }
    case 'slot': {
      const price = slotPrice(content, city, cmd.kind);
      if (!price) return fail('칸을 끝까지 늘렸습니다');
      const block = shortage(state, content, city, price);
      if (block) return fail(block);
      pay(state, city, price);
      city.slots[cmd.kind]++;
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
    case 'convert': {
      const block = trainBlock(state, content, city, cmd.unitId, cmd.count, cmd.from);
      if (block) return fail(block);
      city.troops[cmd.from]! -= cmd.count;
      if (!city.troops[cmd.from]) delete city.troops[cmd.from];
      return order({ kind: 'train', unitId: cmd.unitId, count: cmd.count, population: 0, from: cmd.from }, times(convertStep(content, cmd.from, cmd.unitId).cost, cmd.count));
    }
    case 'heal': {
      const block = healBlock(state, content, city, cmd.troops);
      if (block) return fail(block);
      const troops = Object.fromEntries(Object.entries(cmd.troops).filter(([, n]) => n));
      add(city.wounded, times(troops, -1));
      return order({ kind: 'heal', troops }, healStep(content, troops).cost);
    }
    case 'scout': {
      const block = scoutBlock(state, content, other!);
      if (block) return fail(block);
      const { cost, from, time } = scoutStep(state, content, other!), at = state.tick + time;
      pay(state, city, cost);
      state.scouts[other!.id] = { from, at, back: at + time, until: at + content.rules.scoutSeconds };
      return { ok: true };
    }
    case 'march': {
      const block = marchBlock(state, content, actorId, cmd);
      if (block) return fail(block);
      depart(cmd, state.tick + marchTime(state, content, cmd), null);
      return { ok: true };
    }
    case 'rally': {
      const block = rallyBlock(state, content, actorId, cmd.marches);
      if (block) return fail(block);
      // 저마다 바로 떠나 목표 앞에서 기다리고, 가장 늦는 영웅이 닿으면 함께 싸운다
      const fightAt = state.tick + Math.max(...cmd.marches.map(m => marchTime(state, content, m))), rallyId = `g${state.nextId++}`;
      for (const m of cmd.marches) depart(m, fightAt, rallyId);
      return { ok: true };
    }
    case 'trade': {
      const block = tradeBlock(state, content, city, other!, cmd.give, cmd.take);
      if (block) return fail(block);
      barter(state, content, city, other!, cmd.give, cmd.take, 'trade', content.rules.tradeFavor);
      return { ok: true };
    }
    case 'propose': {
      const block = proposeBlock(state, content, other!.id);
      if (block) return fail(block);
      const r = state.realms[other!.id]!, [roll, rng] = nextRandom(state.rng);
      state.rng = rng;
      // 상대가 먼저 제안해 둔 것이 있으면 바로 맺어진다
      if (r.word === 'offer' || roll * 100 < r.favor) { r.ally = true; note(state, 'ally', placeName(state, content, other!.id)); }
      else mood(state, other!.id, 'jilt', r.favor - content.rules.refuseFavor);
      r.word = null;
      return { ok: true };
    }
    case 'answer': {
      const r = own(state.realms, other!.id);
      if (!r?.word) return fail('답할 것이 없습니다');
      if (r.word === 'offer' && cmd.accept) {
        const block = proposeBlock(state, content, other!.id);
        if (block) return fail(block);
        r.ally = true;
        note(state, 'ally', placeName(state, content, other!.id));
      } else if (r.word === 'offer') mood(state, other!.id, 'jilt', r.favor - content.rules.refuseFavor);
      r.word = null;
      return { ok: true };
    }
    case 'breakPact': {
      const r = own(state.realms, other!.id);
      if (!r?.ally && !r?.vassal) return fail('동맹이 아닙니다');
      note(state, r.vassal ? 'free' : 'broke', placeName(state, content, other!.id));
      if (r.ally) mood(state, other!.id, 'break', 0);
      Object.assign(r, { ally: false, vassal: false });
      return { ok: true };
    }
    case 'vassal': {
      const block = cmd.accept ? vassalBlock(state, content, city) : null;
      if (block) return fail(block);
      state.fallen = state.fallen.filter(id => id !== city.id);
      if (cmd.accept) submit(state, content, city);
      return { ok: true };
    }
    case 'browse': {
      if (!levelOf(city, 'shop')) return fail('상점을 먼저 지어 주세요');
      const odds = itemOdds(content, cityStats(state, content, city).shopLuck ?? 0);
      city.shop = Array.from({ length: content.rules.shopOffers }, () => {
        const [item, rng] = rollItem(content, `i${state.nextId++}`, odds, state.rng);
        state.rng = rng;
        return item;
      });
      return { ok: true };
    }
    case 'buy': {
      const item = city.shop.find(x => x.id === cmd.itemId);
      if (!item) return fail('이미 팔린 물건입니다');
      if (actorId !== state.playerFactionId) return fail('살 수 없습니다');
      const cost = { gold: itemGrade(content, item).price };
      const block = cmd.heroId !== null ? wearBlock(item, cmd.heroId) : bag(state).length >= content.rules.bagMax ? '보관함이 가득 찼습니다' : null;
      const short = block ?? shortage(state, content, city, cost);
      if (short) return fail(short);
      pay(state, city, cost);
      city.shop = city.shop.filter(x => x !== item);
      const bought = state.items[item.id] = { ...item, heroId: null };
      if (cmd.heroId !== null) wear(bought, cmd.heroId);
      return { ok: true };
    }
    case 'sell': {
      const item = mine(cmd.itemId);
      if (!item || item.heroId !== null) return fail('보관함에 있는 장비만 팔 수 있습니다');
      if (!levelOf(city, 'shop')) return fail('상점을 먼저 지어 주세요');
      delete state.items[item.id];
      add(city.resources, { gold: sellPrice(content, item) });
      return { ok: true };
    }
    case 'equip': {
      const item = mine(cmd.itemId);
      if (!item) return fail('없는 장비입니다');
      const block = away(item) ? '행군 중인 영웅의 장비는 바꿀 수 없습니다' : cmd.heroId === null ? null : wearBlock(item, cmd.heroId);
      if (block) return fail(block);
      if (cmd.heroId === null) item.heroId = null; else wear(item, cmd.heroId);
      return { ok: true };
    }
    case 'enhance': {
      const item = mine(cmd.itemId), block = item && enhanceBlock(state, content, city, item);
      if (!item || block) return fail(block || '없는 장비입니다');
      const { cost, chance } = enhanceStep(content, item), [roll, rng] = nextRandom(state.rng);
      state.rng = rng;
      pay(state, city, cost);
      if (roll * 100 < chance) item.plus++; // 실패하면 값만 사라지고 단계는 그대로다
      return { ok: true };
    }
    case 'hire': {
      const hero = city.tavern?.offers.find(h => h.id === cmd.heroId);
      if (!hero) return fail('이미 떠난 영웅입니다');
      const cost = hireCost(state, content, hero), block = housed(state, city.id) >= content.rules.heroesPerCity ? `한 성에는 영웅을 ${content.rules.heroesPerCity}명까지 둘 수 있습니다` : shortage(state, content, city, cost);
      if (block) return fail(block);
      pay(state, city, cost);
      city.tavern!.offers = city.tavern!.offers.filter(h => h !== hero);
      state.heroes[hero.id] = { ...hero, ownerId: actorId, cityId: city.id };
      state.freeHire = false;
      return { ok: true };
    }
    case 'reroll': {
      if (!city.tavern) return fail('선술집에 찾아온 영웅이 없습니다');
      const cost = rerollCost(state, content, city), short = shortage(state, content, city, cost);
      if (short) return fail(short);
      pay(state, city, cost);
      if (state.freeRerolls) state.freeRerolls--; else city.tavern.paid++;
      city.tavern.offers = guests(state, content, city);
      return { ok: true };
    }
    case 'exchange': {
      const block = exchangeBlock(state, content, city, cmd.give, cmd.take, cmd.amount);
      if (block) return fail(block);
      const n = marketGain(state, content, cmd.give, cmd.take, cmd.amount);
      pay(state, city, { [cmd.give]: cmd.amount });
      stow(state, content, city, { [cmd.take]: n });
      return { ok: true };
    }
    case 'captive': {
      const hero = city.captives.find(h => h.id === cmd.heroId);
      if (!hero) return fail('사로잡은 영웅이 아닙니다');
      if (cmd.accept && housed(state, city.id) >= content.rules.heroesPerCity) return fail(`한 성에는 영웅을 ${content.rules.heroesPerCity}명까지 둘 수 있습니다`);
      city.captives = city.captives.filter(h => h !== hero);
      // 돌려 달라던 성은 실망하고, 처형하면 원한을 품는다
      for (const p of Object.values(state.pleas)) if (p.kind === 'ransom' && p.targetId === hero.id) { warm(state, content, p.realmId, 'captive', -(cmd.accept ? content.rules.pleaRefuse : content.rules.pleaFavor.ransom)); delete state.pleas[p.id]; }
      if (cmd.accept) state.heroes[hero.id] = { ...hero, ownerId: actorId, cityId: city.id };
      return { ok: true };
    }
    case 'dismiss': {
      const hero = own(state.heroes, cmd.heroId);
      if (!hero || hero.cityId !== city.id) return fail('이 성에 있는 영웅이 아닙니다');
      if (Object.values(state.heroes).filter(h => h.ownerId === actorId).length < 2) return fail('마지막 영웅은 내보낼 수 없습니다');
      for (const x of heroItems(state, hero.id)) x.heroId = null;
      if (city.governor?.heroId === hero.id) city.governor = null;
      delete state.heroes[hero.id];
      return { ok: true };
    }
    case 'cancelTask': {
      const t = task!;
      const ratio = t.finishAt === null ? 1 : content.rules.refundStarted;
      for (const [id, n] of Object.entries(t.paid)) city.resources[id] = (city.resources[id] ?? 0) + Math.floor(n * ratio);
      if (t.kind === 'train') { city.population += t.population; if (t.from) add(city.troops, { [t.from]: t.count }); }
      else if (t.kind === 'heal') add(city.wounded, t.troops);
      else if (t.kind === 'build') clear(city, t);
      delete state.tasks[t.id];
      startNext(state, content, city.id, laneOf(content, t));
      return { ok: true };
    }
  }
}
