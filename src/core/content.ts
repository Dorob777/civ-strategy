/* 정의 데이터의 형식과 검사기. 실제 자료는 src/content에 있다 */
export type Amounts = Record<string, number>; // 자원 ID → 수량. 없는 자원은 0

export type Requirement =
  | { type: 'building'; id: string; level: number }
  | { type: 'age'; id: string }
  | { type: 'tech'; id: string }
  | { type: 'population'; min: number };

/** 도시의 값은 건물의 효과와 그 나라가 배운 연구의 효과를 stat마다 더한 것이다.
    건물만: shopLuck(상점에 높은 등급이 나올 운), enhanceMax(강화할 수 있는 단계), find:<자원 ID>(시간당 평균 몇 개를 우연히 찾는지), heroLuck(선술집에 높은 등급이 올 운), produce:<자원 ID>(시간당), drill:<건물 ID>(그 훈련소의 훈련 속도 +%), store(자원마다 보관 한도), beds(병원에 누울 수 있는 부상병), popCap(인구 한도), popGrow(시간당 인구)
    건물, 연구, 종족(+%): buildSpeed, researchSpeed, trainSpeed
    연구, 종족(+%): boost:<자원 ID>(생산), attack, defense(부대 전체), front:attack, front:defense(앞줄), back:attack, back:defense(뒷줄), unit:<병종 ID>(그 병종의 공격과 체력),
    marchSpeed(행군), cityDefense(성을 지킬 때의 방어), troopCap(영웅의 병력 한도), revive(전투가 끝난 뒤 돌아오는 전사자) */
export interface Effect { stat: string; value: number }
/** 비용을 내고 시간이 지나면 끝나는 일. 조건은 비용을 내는 도시에서 본다. time: 초 */
export interface Step { cost: Amounts; time: number; requires: Requirement[] }

/** nation: 나라가 이 시대를 여는 일. city: 그다음에 도시 하나가 이 시대로 발전하는 일. 첫 시대에는 없다 */
export interface AgeDef { id: string; order: number; name: string; nation?: Step; city?: Step }
/** 나라가 한 번 배우면 모든 도시가 함께 쓴다. ageId: 배울 수 있는 시대. series: 단계별로 이어지는 연구의 묶음 이름.
    raceId: 종족의 연구. 다른 종족은 연구 속도가 rules.foreignSpeed 이상인 성에서만 배운다 */
export interface TechDef extends Step { id: string; series?: string; name: string; icon: string; about: string; ageId: string; effects: Effect[]; raceId?: string }
/** ageId: 처음 나타나는 시대. start: 새 도시가 가진 양. unlimited: 보관 한도가 없는 자원. realm: 레벨 1인 다른 성이 한 시간에 버는 양 */
export interface ResourceDef { id: string; name: string; icon: string; ageId: string; start: number; unlimited?: boolean; realm?: number }
/** levels[0]이 Lv.1이다. effects는 그 레벨에서의 전체 값이며 이전 레벨에 더하지 않는다. startLevel: 새 도시에서의 레벨(0은 아직 없음).
    plots: 마을에서 이 건물이 서는 정해진 자리. 여러 곳이면 여러 채를 짓고, 비어 있으면 도시 안에 짓지 않는다. size: 자리의 가로세로 크기 */
export interface BuildingDef { id: string; name: string; icon: string; about: string; startLevel: number; size: number; plots: Plot[]; levels: BuildingLevel[] }
/** x, y: 뒤쪽 모서리. town: 이 자리가 열리는 중앙성 레벨 */
export interface Plot { x: number; y: number; town: number }
export interface BuildingLevel extends Step { effects: Effect[] }
export interface JobDef { id: string; name: string; icon: string; about: string; effects: Effect[] }
export interface WeatherDef extends JobDef { weight: number; lands?: string[]; battle?: { front?: number; back?: number; fly?: number } }
export interface RecipeDef extends Step { id: string; level: number }

export interface Rules {
  weatherSeconds: number; governorKeep: number; feast: { cost: Amounts; seconds: number };
  bandChance: number; bandMax: number; bandTown: number; bandShare: number;
  buildQueue: number; // 도시마다 처음에 동시에 할 수 있는 건설
  buildPerAge: number; // 도시의 시대가 하나 오를 때마다 늘어나는 동시 건설
  refundStarted: number; // 시작한 작업을 취소할 때 돌려받는 비율
  startPopulation: number;
  village: number; // 마을의 가로세로 크기
  researchQueue: number; // 도시마다 처음에 동시에 할 수 있는 연구
  slotPrices: Record<'build' | 'research', Amounts[]>; // 한 칸씩 늘리는 값. 다 사면 더 늘릴 수 없다
  trainQueue: number; // 훈련소마다 진행 중인 것을 포함한 훈련 대기열 길이
  castleLevel: number; // 성 보너스(%): 성의 레벨 x castleLevel + 몇 번째 시대인지 x castleAge. 성을 지키는 영웅과 병력 모두의 공격과 방어에 곱한다
  castleAge: number;
  retreat: number; // 공격군이 처음의 이 비율 이하로 줄면 물러난다
  captureKeep: number; // 점령한 성의 자원과 취소된 작업의 비용 가운데 점령자가 갖는 비율
  heroXp: number; // Lv.n에서 다음 레벨까지 필요한 경험치는 이 값 x n
  heroMaxLevel: number;
  heroRatio: number; // 영웅의 전투력 1이 이끄는 병력의 전투력을 몇 % 올리는지
  faces: number; // 종족과 성별마다 있는 영웅 얼굴 그림의 수
  heroesPerCity: number; // 성마다 둘 수 있는 영웅. 그 성에서 나간 영웅과 오고 있는 영웅도 센다
  tavernOffers: number; // 선술집에 한 번에 오는 영웅의 수
  tavernSeconds: number; // 새 영웅들로 바뀌는 간격
  rerollFree: number; // 선술집의 영웅을 무료로 다시 뽑을 수 있는 횟수
  rerollGold: number; // 그 뒤로 처음 다시 뽑는 값. 뽑을 때마다 두 배가 된다
  marketSeconds: number; // 시장의 교환 비율이 바뀌는 간격
  marketSwing: number; // 자원의 값이 오르내리는 폭(±%)
  marketFee: number; // 시장의 수수료(%)
  foreignSpeed: number; // 다른 종족의 연구를 할 수 있는 성의 연구 속도(+%)
  tradeFavor: number; // 무역 한 번에 오르는 친밀도
  tradeSeconds: number; // 같은 성과 다시 무역할 수 있는 간격
  pleaChance: number; // 가까운 성이 한 시간마다 요청을 보낼 확률(%)
  pleaMax: number; // 한꺼번에 있을 수 있는 요청의 수. 맡은 것도 센다
  pleaWait: number; // 답을 기다리는 시간(초). 지나면 없던 일이 된다
  pleaSeconds: { hunt: number; avenge: number }; // 맡은 부탁을 끝내야 하는 시간(초)
  pleaFavor: { trade: number; hunt: number; avenge: number; ransom: number }; // 들어주면 오르는 친밀도
  pleaRefuse: number; // 거절하면 내려가는 친밀도
  pleaFail: number; // 맡고도 해내지 못하면 내려가는 친밀도
  proposeFavor: number; // 내가 동맹을 제안할 수 있는 친밀도. 받아들일 확률은 친밀도와 같은 %다
  offerFavor: number; // 상대가 먼저 동맹을 제안하는 친밀도
  refuseFavor: number; // 동맹 제안을 거절하면 내려가는 친밀도
  offerChance: number; // 친밀도가 offerFavor 이상인 성이 한 시간마다 먼저 제안할 확률(%)
  breakFavor: number; // 동맹의 친밀도가 이보다 낮으면 상대가 동맹을 깰 수 있다
  breakChance: number; // 그때 한 시간마다 깰 확률(%)
  fadeSeconds: number; // 동맹의 친밀도가 1씩 내려가는 간격
  allyMax: number;
  leagueMin: number; // 연합을 창설하는 데 필요한 동맹
  leagueShare: number; // 연합장이 받는 연합 성들의 수입(%)
  vassalShare: number; // 속국이 버는 자원 가운데 한 시간마다 바치는 몫(%)
  vassalAid: number; // 연합공격에 속국이 보태는 병력의 비율
  vassalAidMax: number; // 연합공격을 돕는 속국의 수. 레벨이 높은 성부터 돕는다
  vassalFavor: number; // 속국이 됐을 때의 친밀도
  siteBack: number; // 다 캔 숲과 광산이 다시 생기는 시간(초)
  siteCells: number; // 내 성에서 가까운 빈자리 이만큼 가운데 한 곳에 다시 생긴다. 다 캐는 것은 플레이어뿐이라, 아무 곳에나 생기면 가까운 곳이 점점 비어 버린다
  upkeepCity: number; // 유지비: 성이 하나 늘 때마다 모든 성의 금화 생산에서 빠지는 %
  upkeepFar: number; // 첫 성에서 이 거리만큼 멀 때마다 그 성의 금화 생산에서 1%가 더 빠진다
  upkeepMax: number; // 유지비의 한도(%)
  eventChance: number; // 내 영지에 돌발 사건이 생길 확률(한 시간마다 %)
  leagueAid: number; // 연합한 성이 보스 사냥에 보태는 병력의 비율
  leagueAidMax: number; // 보스 사냥을 돕는 성의 수. 레벨이 높은 성부터 돕는다
  foeChance: number; // 다른 성의 영웅이 부대를 이끌고 들판에 나올 확률(한 시간마다 %)
  foeMax: number; // 한꺼번에 나와 있을 수 있는 수
  foeSeconds: number; // 나와서 목적지에 닿을 때까지의 시간(초). 그 사이에 막아설 수 있다
  foeRaid: number; // 나온 부대가 내 성을 노릴 확률(%). 나머지는 이웃 성으로 간다
  hunterMax: number; // 몬스터를 사냥하러 나와 있을 수 있는 다른 성의 부대 수. foeMax와 따로 센다
  hunterSend: number; // 한 시간마다 나오는 사냥 부대의 수
  wildCells: number; // 쓰러진 몬스터는 쓰러진 곳에서 가까운 빈자리 이만큼 가운데 한 곳에 다시 나타난다. 아무 곳에나 나타나면 사냥이 잦은 내 성 둘레가 비어 버린다
  wildLevels: number; // 다시 나타나는 몬스터의 레벨은 1부터 그곳의 본래 레벨보다 이만큼 높은 레벨까지 무작위다
  foeSite: number; // 성을 노리지 않는 부대가 내 숲이나 광산을 빼앗으러 올 확률(%)
  foeTown: number; // 중앙성이 이 레벨이 된 성부터 노린다
  foeShare: number; // 데리고 나오는 병력의 비율
  raidLoss: number; // 진 성에서 빼앗기는 자원(%)
  wallBase: number; // 성의 내구도: 이 값 + 성의 레벨 x wallLevel
  wallLevel: number;
  wallHit: number; // 성이 한 번 질 때마다 깎이는 내구도. 0이 되면 함락된다
  wallHeal: number; // 한 시간마다 회복하는 내구도
  shieldSeconds: number; // 진 성을 아무도 공격할 수 없는 시간(초)
  lossShare: number; // 이긴 쪽이 잃는 병력의 비율: 이 값 x (상대 전투력 / 내 전투력). 진 쪽은 병력을 모두 잃는다
  woundShare: number; // 쓰러진 병력 가운데 병원에 자리가 있으면 부상병으로 살아남는 비율
  healCost: number; // 치료에 드는 자원과 시간: 새로 훈련하는 값의 이 비율
  healTime: number;
  scoutGold: number; // 정찰 비용(금화): 이 값 x 성의 레벨
  scoutSpeed: number; // 정찰병이 1분에 가는 지도 거리
  scoutSeconds: number; // 정찰병이 확인한 뒤 그 성의 병력을 볼 수 있는 시간(초)
  scoutMax: number; // 내 성 하나가 동시에 정찰할 수 있는 곳의 수
  captiveChance: number; // 성을 함락했을 때 지키던 영웅마다 사로잡을 확률(%)
  realmWars: number; // 한 시간마다 다른 성끼리 전쟁이 일어날 수 있는 횟수
  realmWarChance: number; // 그때마다 정말 싸울 확률(%)
  realmPactChance: number; // 한 시간마다 다른 성끼리 동맹을 맺을 확률(%)
  realmPactMax: number; // 다른 성끼리 맺은 동맹의 수. 넘으면 오래된 것부터 풀린다
  realmRise: number; // 다른 성을 점령해 오를 수 있는 레벨의 한도
  daySeconds: number; // 낮의 길이(초). 밤도 같다
  sunBonus: number; // 낮의 종족은 낮에, 밤의 종족은 밤에 오르는 공격과 방어(%). 16이면 병력 10%의 차이와 맞먹는다
  restFrom: number; // 한국시간으로 이 시부터
  restTo: number; // 이 시까지 다른 성들은 공격, 동맹, 사냥을 하지 않는다
  realmHeal: number; // 싸운 성이 병력을 다시 채우는 시간(초)
  rallyMax: number; // 연합 사냥에 함께 갈 수 있는 영웅
  bagMax: number; // 보관함의 칸. 가득 차면 주운 장비를 그 자리에서 판다
  shopOffers: number; // 상점에 한 번에 나오는 장비
  sellRate: number; // 장비를 팔 때 받는 값의 비율
  enhanceBonus: number; // 강화 한 단계마다 장비의 전투력(%)
  enhanceSure: number; // 이 단계까지는 강화가 실패하지 않는다
  enhanceOdds: number[]; // 그다음 단계마다의 성공 확률(%). 길이를 더한 것이 가장 높은 강화다
}

/** row: 앞줄이 살아 있는 동안 뒷줄은 다치지 않는다. defense: 체력에 더하는 %. speed: 1분에 가는 지도 거리. cost, time, population: 1명 기준. buildingId: 이 병종을 훈련하는 건물. next: 다음 시대에 이 병종을 잇는 병종 */
export interface UnitDef {
  fly?: true;
  id: string; name: string; icon: string; ageId: string; buildingId: string; row: 'front' | 'back';
  attack: number; defense: number; hp: number; speed: number; cost: Amounts; time: number; population: number; next?: string;
}
export interface Growth { base: number; perLevel: number } // Lv.1의 값과 레벨마다 늘어나는 값
export const STATS = ['str', 'dex', 'vit', 'ene'] as const;
export type Stat = typeof STATS[number]; // 힘, 민첩, 체력, 마력
/** attack, defense(%): 영웅의 전투력. produce(%): 머무는 도시의 모든 자원 생산. research(%): 머무는 도시의 연구 속도. march(%): 행군 속도 */
export type RoleStat = 'attack' | 'defense' | 'produce' | 'research' | 'march';
/** 영웅의 유형. 하는 일과 이끄는 병력의 수를 정한다 */
export interface RoleDef { id: string; name: string; about: string; troopCap: Growth; effects: Partial<Record<RoleStat, Growth>> }
/** 영웅의 직업. kind: 화면에 쓰는 계열. stats: 능력치의 비율(합이 100). attack: 공격 전투력에 쓰는 능력치와 배율. effects: 이끄는 병력에 주는 효과(연구와 같은 이름, 음수도 된다) */
/** kind: 근거리, 원거리, 마법. 같은 계열의 무기는 서로 바꿔 쓴다. weapon: 무기가 없을 때 드는 것 */
export interface ClassDef { id: string; name: string; kind: string; weapon: string; about: string; stats: Record<Stat, number>; attack: Partial<Record<Stat, number>>; effects: Effect[] }
/** 낮은 등급부터 놓는다. points: 레벨 1의 능력치 합. perLevel: 레벨마다 느는 능력치 합. odds: 선술집에 올 비율(운이 1 오를 때마다 perLevel) */
export interface GradeDef { name: string; points: number; perLevel: number; cost: Amounts; odds: Growth }
/** 세력이 고르는 종족. effects의 값은 음수(약점)도 된다. classes: 이 종족의 영웅이 갖는 직업. 첫째와 마지막은 시작 영웅의 직업이다 */
/** sun: 힘을 더 내는 때 */
/** troops: 병종마다 이 종족이 부르는 이름 */
export interface RaceDef { troops: Record<string, string>; sun: 'day' | 'night'; id: string; name: string; icon: string; about: string; effects: Effect[]; classes: string[]; names: Record<'m' | 'f', string[]> }

/** 월드맵의 자원지. levels: 레벨마다의 매장량(reserve)과 분당 생산량(perMinute). find: 레벨마다 시간당 평균 몇 개를 우연히 찾는 자원 */
export interface SiteKindDef { id: string; name: string; icon: string; resourceId: string; levels: { perMinute: number; reserve: number }[]; find?: { resourceId: string } & Growth }
/** level: 처음의 레벨. 다 캐면 사라졌다가 다른 자리에 다른 레벨로 다시 생긴다. 같은 레벨의 몬스터가 지킨다 */
export interface SiteDef { id: string; name: string; kindId: string; x: number; y: number; level: number }
/** 장비의 종류. classId: 무기의 모양과 쓰는 동작. 이 직업과 같은 계열이면 누구나 쓴다. attack, defense: 가장 높은 등급의 강화 전 전투력 */
export interface ItemKindDef { id: string; name: string; slot: string; classId?: string; attack: number; defense: number }
/** 낮은 등급부터 놓는다. power, option: 가장 높은 등급에 견준 전투력과 옵션의 크기(%). options: 옵션의 수. enhance: 강화 비용의 바탕. shop: 상점에 나올 비율 */
export interface ItemGradeDef { name: string; power: number; option: number; options: number; price: number; enhance: number; shop: Growth }
/** 옵션. max: 장비 하나에 붙을 수 있는 가장 큰 값. cap: 영웅 한 명이 입은 장비를 모두 더한 상한.
    str, dex, vit, ene는 능력치, attack, defense, marchSpeed, troopCap은 연구와 같은 효과(%), xp, gold는 사냥에서 얻는 경험치와 금화(%) */
export interface OptionDef { id: string; name: string; unit: string; max: number; cap: number }
/** 월드맵의 몬스터. boss: 0은 일반, 1~10은 보스의 단계. attack, hp: 한 마리의 값. spoils: 자재 전리품의 양. drops: 장비의 수.
    odds: 장비 등급의 비율. relic: 첫 장비가 가장 높은 등급일 확률(%). respawn: 다시 나타나는 시간(초). minHeroes: 함께 가야 하는 영웅 */
export interface MonsterDef { id: string; name: string; art: string; level: number; boss: number; count: number; attack: number; hp: number; xp: number; gold: number; spoils: number; drops: number; odds: number[]; relic: number; respawn: number; minHeroes: number; x: number; y: number; /** 물에 사는 몬스터. 이런 물에만 나타난다 */ water?: WaterDef['kind'] }
/** 어디서 시작해도 늘 물인 자리 */
export interface WaterDef { x: number; y: number; kind: 'sea' | 'lake' | 'river' }
/** raceId: 플레이어는 새 게임에서 고를 수 있다 */
export interface FactionDef { id: string; name: string; raceId: string; ageId: string }
/** x, y: 지도 위치. troops: 처음의 주둔군 */
export interface CityDef { id: string; name: string; ownerId: string | null; ageId: string; x: number; y: number; troops: Amounts }
/** 스스로 발전하는 다른 성. level: 처음의 레벨. pace: 발전하는 빠르기(1이 보통) */
export interface RealmDef { id: string; name: string; raceId: string; level: number; pace: number; x: number; y: number }
/** 새 게임마다 시작하는 땅의 자리가 달라지는 세계. x, y는 자료에 적힌 시작하는 땅의 왼쪽 위이고 크기는 size x size, margin은 그 둘레의 빈 곳.
    cells: 나머지가 놓일 수 있는 자리. 자료에는 (x, y)에서 시작할 때의 자리가 적혀 있다(sim.ts의 position). waters: 물에 사는 몬스터의 자리. shore: 시작하는 땅에서 이만큼 안의 물은 시작할 때마다 달라져 쓰지 않는다 */
export interface WorldDef { width: number; height: number; x: number; y: number; size: number; margin: number; cells: { x: number; y: number }[]; waters: WaterDef[]; shore: number }
export interface ScenarioDef { id: string; name: string; playerFactionId: string; factions: FactionDef[]; cities: CityDef[]; sites: SiteDef[]; monsters: MonsterDef[]; realms: RealmDef[]; world?: WorldDef }
/** 돌발 사건. choices: 고를 수 있는 일. cost, gain, people의 양은 가장 높은 중앙성의 레벨을 곱한다. chance: 얻을 확률(%). 없으면 늘 얻는다.
    people: 느는 인구. xp: 모든 영웅의 경험치. favor: 가까운 세 성의 친밀도. item: 장비 하나. 잃기만 하는 선택은 두지 않는다. 저장에 남으므로 ID는 지우지 않는다 */
export interface EventDef { id: string; icon: string; title: string; text: string; choices: { name: string; after: string; cost?: Amounts; gain?: Amounts; people?: number; xp?: number; favor?: number; item?: boolean; chance?: number; fail?: string }[] }
export interface Content {
  events: EventDef[];
  version: string;
  rules: Rules;
  jobs: JobDef[]; weathers: WeatherDef[]; recipes: RecipeDef[];
  ages: AgeDef[];
  resources: ResourceDef[];
  buildings: BuildingDef[];
  siteKinds: SiteKindDef[];
  techs: TechDef[];
  units: UnitDef[];
  races: RaceDef[];
  roles: RoleDef[];
  classes: ClassDef[];
  grades: GradeDef[];
  itemKinds: ItemKindDef[];
  itemGrades: ItemGradeDef[];
  options: OptionDef[];
  bossTitles: string[]; // 보스의 단계마다 부르는 이름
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
  const techs = ids('연구', c.techs);
  const speeds = ['buildSpeed', 'researchSpeed', 'trainSpeed'];
  const stats = new Set(['craftMax', 'craftSpeed', 'scoutSpeed', 'store', 'popCap', 'popGrow', 'heroLuck', 'shopLuck', 'enhanceMax', 'beds', ...speeds]);
  const techStats = new Set([...speeds, 'attack', 'defense', 'front:attack', 'front:defense', 'back:attack', 'back:defense', 'marchSpeed', 'cityDefense', 'troopCap', 'revive']);
  const checkEffects = (where: string, effects: Effect[], known: Set<string>) => {
    for (const { stat, value } of effects) {
      if (!known.has(stat)) errors.push(`${where}: 없는 효과 "${stat}"`);
      if (!integer(value, 1)) errors.push(`${where}: 잘못된 효과 값 "${stat}"`);
    }
  };
  const checkStep = (where: string, step: Step) => {
    for (const [id, amount] of Object.entries(step.cost)) {
      if (!resources.has(id)) errors.push(`${where}: 없는 자원 "${id}"`);
      if (!integer(amount, 1)) errors.push(`${where}: 잘못된 비용 "${id}"`);
    }
    if (!integer(step.time, 1)) errors.push(`${where}: 잘못된 시간(time)`);
    for (const req of step.requires) {
      if (req.type === 'building') {
        const target = buildings.get(req.id);
        if (!target) errors.push(`${where}: 없는 건물 "${req.id}"`);
        else if (!integer(req.level, 1) || req.level > target.levels.length) errors.push(`${where}: 없는 레벨 "${req.id} Lv.${req.level}"`);
      } else if (req.type === 'population') {
        if (!integer(req.min, 1)) errors.push(`${where}: 잘못된 인구 조건`);
      } else if (!(req.type === 'age' ? ages : techs).has(req.id)) errors.push(`${where}: 없는 ${req.type === 'age' ? '시대' : '연구'} "${req.id}"`);
    }
  };
  for (const r of c.resources) {
    stats.add(`produce:${r.id}`);
    stats.add(`find:${r.id}`);
    techStats.add(`boost:${r.id}`);
    if (!ages.has(r.ageId)) errors.push(`${r.id}: 없는 시대 "${r.ageId}"`);
    if (!integer(r.realm ?? 0, 0)) errors.push(`${r.id}: 잘못된 다른 성의 수입(realm)`);
    if (!integer(r.start, 0)) errors.push(`${r.id}: 잘못된 시작 수량(start)`);
  }
  for (const b of c.buildings) stats.add(`drill:${b.id}`);
  for (const b of c.buildings) {
    if (!b.levels.length) errors.push(`${b.id}: 레벨이 없다`);
    if (!integer(b.startLevel, 0) || b.startLevel > b.levels.length)
      errors.push(`${b.id}: 잘못된 시작 레벨(startLevel)`);
    if (!integer(b.size, 1)) errors.push(`${b.id}: 잘못된 크기(size)`);
    for (const [i, p] of b.plots.entries()) {
      if (!integer(p.x, 0) || !integer(p.y, 0) || !integer(p.town, 1) || Math.max(p.x, p.y) + b.size > c.rules.village) errors.push(`${b.id}: 잘못된 자리 ${i + 1}`);
      if (c.buildings.some(o => o.plots.some(q => p !== q && p.x < q.x + o.size && q.x < p.x + b.size && p.y < q.y + o.size && q.y < p.y + b.size))) errors.push(`${b.id}: 다른 자리와 겹친다 ${i + 1}`);
    }
    if (b.startLevel && !b.plots.length) errors.push(`${b.id}: 처음부터 있는데 자리가 없다`);
    for (const [i, level] of b.levels.entries()) {
      const where = `${b.id} Lv.${i + 1}`;
      checkStep(where, level);
      checkEffects(where, level.effects, stats);
    }
  }
  const kinds = ids('자원지 종류', c.siteKinds);
  for (const k of c.siteKinds) {
    if (!resources.has(k.resourceId)) errors.push(`${k.id}: 없는 자원 "${k.resourceId}"`);
    if (!k.levels.length || k.levels.some((x, i) => !integer(x.perMinute, (k.levels[i - 1]?.perMinute ?? 0) + 1) || !integer(x.reserve, (k.levels[i - 1]?.reserve ?? 0) + 1))) errors.push(`${k.id}: 레벨이 오를수록 매장량과 생산량이 많아야 한다`);
  }
  const firstAge = Math.min(...c.ages.map(a => a.order));
  for (const a of c.ages) {
    if (a.order > firstAge && !(a.nation && a.city)) errors.push(`${a.id}: 발전 조건이 없다`);
    for (const [who, step] of [['나라', a.nation], ['도시', a.city]] as const) if (step) checkStep(`${a.id} ${who}`, step);
  }
  for (const x of c.techs) {
    if (!ages.has(x.ageId)) errors.push(`${x.id}: 없는 시대 "${x.ageId}"`);
    checkStep(x.id, x);
    checkEffects(x.id, x.effects, techStats);
    if (x.raceId && !c.races.some(r => r.id === x.raceId)) errors.push(`${x.id}: 없는 종족 "${x.raceId}"`);
  }
  const rules = c.rules;
  for (const [key, min] of [['buildQueue', 1], ['buildPerAge', 0], ['researchQueue', 1], ['startPopulation', 0], ['village', 1], ['trainQueue', 1], ['castleLevel', 0], ['castleAge', 0], ['heroXp', 1], ['heroMaxLevel', 1], ['heroesPerCity', 2], ['faces', 1], ['tavernOffers', 1], ['tavernSeconds', 1], ['rerollFree', 0], ['rerollGold', 1], ['marketSeconds', 1], ['marketSwing', 0], ['marketFee', 0], ['foreignSpeed', 0], ['pleaChance', 0], ['pleaMax', 0], ['pleaWait', 1], ['pleaRefuse', 0], ['pleaFail', 0], ['tradeFavor', 1], ['tradeSeconds', 0], ['proposeFavor', 1], ['offerFavor', 1], ['refuseFavor', 0], ['offerChance', 0], ['breakFavor', 0], ['breakChance', 0], ['fadeSeconds', 1], ['allyMax', 0], ['leagueMin', 1], ['leagueShare', 0], ['leagueAidMax', 0], ['vassalShare', 0], ['vassalAidMax', 0], ['vassalFavor', 0], ['siteBack', 1], ['siteCells', 1], ['upkeepCity', 0], ['upkeepFar', 1], ['upkeepMax', 0], ['eventChance', 0], ['realmHeal', 0], ['foeChance', 0], ['foeMax', 0], ['foeSeconds', 1], ['foeRaid', 0], ['foeSite', 0], ['hunterMax', 0], ['hunterSend', 0], ['wildCells', 1], ['wildLevels', 0], ['foeTown', 0], ['raidLoss', 0], ['wallBase', 1], ['wallLevel', 0], ['wallHit', 1], ['wallHeal', 0], ['shieldSeconds', 0], ['captiveChance', 0], ['scoutGold', 0], ['scoutSpeed', 1], ['scoutSeconds', 1], ['scoutMax', 1], ['realmWars', 0], ['realmWarChance', 0], ['realmPactChance', 0], ['realmPactMax', 0], ['realmRise', 0], ['daySeconds', 1], ['sunBonus', 0], ['restFrom', 0], ['restTo', 0], ['rallyMax', 1], ['bagMax', 1], ['shopOffers', 1], ['enhanceBonus', 0], ['enhanceSure', 0]] as const)
    if (!integer(rules[key], min)) errors.push(`규칙: 잘못된 ${key}`);
  for (const [name, prices] of [['건설 칸', rules.slotPrices.build], ['연구 칸', rules.slotPrices.research]] as const)
    for (const [i, price] of prices.entries()) for (const [id, n] of Object.entries(price)) if (!resources.has(id) || !integer(n, 1)) errors.push(`규칙: 잘못된 ${name} 값 ${i + 1}`);
  for (const key of ['refundStarted', 'retreat', 'captureKeep', 'sellRate', 'leagueAid', 'vassalAid', 'lossShare', 'woundShare', 'healCost', 'healTime'] as const)
    if (!(rules[key] >= 0 && rules[key] <= 1)) errors.push(`규칙: 잘못된 ${key}`);

  ids('돌발 사건', c.events);
  for (const e of c.events) for (const x of e.choices) {
    for (const [id, n] of Object.entries({ ...x.cost, ...x.gain })) if (!resources.has(id) || !integer(n, 1)) errors.push(`${e.id}: 잘못된 자원 "${id}"`);
    if (x.chance !== undefined && !x.fail) errors.push(`${e.id}: 실패했을 때의 말이 없다`);
  }
  const units = ids('병종', c.units);
  for (const u of c.units) {
    if (!buildings.has(u.buildingId)) errors.push(`${u.id}: 없는 훈련소 "${u.buildingId}"`);
    if (!ages.has(u.ageId)) errors.push(`${u.id}: 없는 시대 "${u.ageId}"`);
    for (const [key, min] of [['attack', 1], ['defense', 0], ['hp', 1], ['speed', 1], ['time', 1], ['population', 0]] as const)
      if (!integer(u[key], min)) errors.push(`${u.id}: 잘못된 ${key}`);
    for (const [id, amount] of Object.entries(u.cost)) {
      if (!resources.has(id)) errors.push(`${u.id}: 없는 자원 "${id}"`);
      if (!integer(amount, 1)) errors.push(`${u.id}: 잘못된 비용 "${id}"`);
    }
    const next = c.units.find(x => x.id === u.next), age = (id: string) => c.ages.find(a => a.id === id)?.order ?? 0;
    if (u.next && !(next && next.row === u.row && next.time > u.time && age(next.ageId) > age(u.ageId) && c.units.filter(x => x.next === u.next).length === 1)) errors.push(`${u.id}: 잘못된 다음 병종 "${u.next}"`);
  }
  const roles = ids('영웅 유형', c.roles), races = ids('종족', c.races), classes = ids('직업', c.classes);
  const mixed = (where: string, effects: Effect[]) => {
    for (const { stat, value } of effects) if (!techStats.has(stat) || !Number.isInteger(value) || value === 0 || value < -50) errors.push(`${where}: 잘못된 효과 "${stat}"`);
  };
  for (const id of ['attack', 'finance']) if (c.races.length && !roles.has(id)) errors.push(`영웅 유형: 시작 영웅의 유형 "${id}"가 없다`);
  if (!(rules.heroRatio >= 0)) errors.push('규칙: 잘못된 heroRatio');
  for (const u of units) techStats.add(`unit:${u}`);
  for (const r of c.races) {
    for (const [id, name] of Object.entries(r.troops)) if (!units.has(id) || !name) errors.push(`${r.id}: 잘못된 병종 이름 "${id}"`);
    mixed(r.id, r.effects);
    if (r.sun !== 'day' && r.sun !== 'night') errors.push(`${r.id}: 힘을 내는 때가 없다`);
    if (!r.classes.length || r.classes.some(x => !classes.has(x))) errors.push(`${r.id}: 잘못된 직업`);
    if (!r.names.m.length || !r.names.f.length) errors.push(`${r.id}: 영웅의 이름이 없다`);
  }
  for (const r of c.roles) for (const [key, g] of [['troopCap', r.troopCap], ...Object.entries(r.effects)] as const)
    if (!integer(g.base, key === 'troopCap' ? 1 : 0) || !integer(g.perLevel, key === 'troopCap' ? 1 : 0)) errors.push(`${r.id}: 잘못된 ${key}`);
  for (const x of c.classes) {
    mixed(x.id, x.effects);
    if (STATS.some(s => !integer(x.stats[s], 1)) || STATS.reduce((n, s) => n + x.stats[s], 0) !== 100 || !Object.keys(x.attack).length) errors.push(`${x.id}: 잘못된 능력치 비율`);
  }
  for (const [i, g] of c.grades.entries()) {
    const last = c.grades[i - 1];
    if (!integer(g.points, 4) || !integer(g.perLevel, 1) || (last && (g.points <= last.points || g.perLevel <= last.perLevel))) errors.push(`등급 ${g.name}: 아래 등급보다 세야 한다`);
    for (const [id, n] of Object.entries(g.cost)) if (!resources.has(id) || !integer(n, 1)) errors.push(`등급 ${g.name}: 잘못된 비용`);
  }
  if (rules.enhanceOdds.some(n => !(n > 0 && n <= 100))) errors.push('규칙: 잘못된 enhanceOdds');
  ids('장비', c.itemKinds);
  if (new Set(c.options.map(o => o.id)).size < c.options.length) errors.push('옵션: 겹치는 ID');
  for (const k of c.itemKinds) if (!k.slot || (k.classId && !classes.has(k.classId)) || !integer(k.attack, 0) || !integer(k.defense, 0) || k.attack + k.defense < 1) errors.push(`${k.id}: 잘못된 장비`);
  for (const o of c.options) if (!integer(o.max, 1) || !integer(o.cap, o.max)) errors.push(`${o.id}: 잘못된 옵션 상한`);
  for (const [i, g] of c.itemGrades.entries()) if (!integer(g.options, 1) || g.options > c.options.length || !integer(g.price, 1) || !integer(g.enhance, 1) || !(g.power > (c.itemGrades[i - 1]?.power ?? 0) && g.option > 0)) errors.push(`장비 등급 ${g.name}: 잘못된 값`);
  if (c.races.length && c.grades.length < 2) errors.push('등급: 시작 영웅의 등급이 없다');
  for (const s of c.scenarios) {
    for (const x of s.cities) {
      if (!integer(x.x, 0) || !integer(x.y, 0)) errors.push(`${s.id} ${x.id}: 잘못된 위치`);
      for (const [id, n] of Object.entries(x.troops)) if (!units.has(id) || !integer(n, 1)) errors.push(`${s.id} ${x.id}: 잘못된 주둔군 "${id}"`);
    }
    for (const x of s.sites) {
      if (s.cities.some(y => y.id === x.id) || s.sites.some(y => y !== x && y.id === x.id)) errors.push(`${s.id}: 겹치는 자원지 ID "${x.id}"`);
      if (!kinds.has(x.kindId)) errors.push(`${s.id} ${x.id}: 없는 자원지 종류 "${x.kindId}"`);
      if (!integer(x.x, 0) || !integer(x.y, 0) || !c.siteKinds.find(k => k.id === x.kindId)?.levels[x.level - 1] || !s.monsters.some(m => !m.boss)) errors.push(`${s.id} ${x.id}: 잘못된 자원지`);
    }
    for (const m of ids(`${s.id} 몬스터`, s.monsters)) if ([...s.cities, ...s.sites, ...s.realms].some(y => y.id === m) || units.has(m)) errors.push(`${s.id}: 겹치는 몬스터 ID "${m}"`);
    ids(`${s.id} 다른 성`, s.realms);
    const spots = new Map<string, string>();
    for (const p of [...s.cities, ...s.sites, ...s.monsters, ...s.realms]) {
      const at = `${p.x},${p.y}`;
      if (spots.has(at)) errors.push(`${s.id} ${p.id}: ${spots.get(at)}와 위치가 겹친다`);
      spots.set(at, p.id);
    }
    for (const r of s.realms) if (!r.name || !races.has(r.raceId) || !integer(r.level, 1) || !(r.pace > 0) || !integer(r.x, 0) || !integer(r.y, 0) || [...s.cities, ...s.sites].some(y => y.id === r.id)) errors.push(`${s.id} ${r.id}: 잘못된 성`);
    for (const m of s.monsters) {
      if (m.water && (m.boss || !s.world?.waters.some(p => p.kind === m.water && p.x === m.x && p.y === m.y))) errors.push(`${s.id} ${m.id}: 물이 아닌 곳에 있다`);
      if (([['level', 1], ['boss', 0], ['count', 1], ['attack', 1], ['hp', 1], ['xp', 1], ['gold', 1], ['spoils', 1], ['drops', 1], ['respawn', 1], ['minHeroes', 1], ['x', 0], ['y', 0]] as const).some(([k, min]) => !integer(m[k], min))
        || m.boss > c.bossTitles.length || m.minHeroes > rules.rallyMax || (m.minHeroes > 1 && !m.boss) || m.odds.length !== c.itemGrades.length || !m.odds.some(n => n > 0)) errors.push(`${s.id} ${m.id}: 잘못된 몬스터`);
    }
    for (const f of s.factions) if (!races.has(f.raceId)) errors.push(`${s.id} ${f.id}: 없는 종족 "${f.raceId}"`);
  }
  return errors.length ? errors : unreachable(c);
}

/** 처음부터 할 수 있는 것을 모두 해 나가며, 끝내 할 수 없는 건물 레벨, 연구, 시대를 찾는다 */
function unreachable(c: Content): string[] {
  const starts = new Map(c.resources.map(r => [r.id, r.start]));
  const built = new Map(c.buildings.map(b => [b.id, b.startLevel]));
  const known = new Set<string>();
  const ages = c.ages.toSorted((a, b) => a.order - b.order);
  let age = 0;
  for (let more = true; more;) {
    more = false;
    // 이전 레벨의 효과는 더하지 않는다
    const totals = new Map<string, number>(c.siteKinds.map(k => [`produce:${k.resourceId}`, 1])); // 숲과 광산은 언제든 차지할 수 있다고 본다
    for (const b of c.buildings)
      for (const { stat, value } of b.levels[built.get(b.id)! - 1]?.effects ?? []) totals.set(stat, (totals.get(stat) ?? 0) + value);
    const store = totals.get('store') ?? 0;
    const population = Math.max(c.rules.startPopulation, totals.get('popCap') ?? 0);
    const inAge = (id: string) => ages.findIndex(a => a.id === id) <= age;
    const can = (step: Step) => step.requires.every(r =>
      r.type === 'building' ? built.get(r.id)! >= r.level : r.type === 'population' ? population >= r.min : r.type === 'age' ? inAge(r.id) : known.has(r.id))
      && Object.entries(step.cost).every(([id, cost]) => cost <= starts.get(id)! || ((cost <= store || !!c.resources.find(r => r.id === id)!.unlimited) && totals.has(`produce:${id}`)));
    // 이번 바퀴의 판단이 섞이지 않게 먼저 다 고른 뒤 반영한다
    const levels = c.buildings.filter(b => { const next = b.levels[built.get(b.id)!]; return next && can(next); });
    const learned = c.techs.filter(x => !known.has(x.id) && inAge(x.ageId) && can(x));
    const next = ages[age + 1];
    const advance = next && can(next.nation!) && can(next.city!);
    for (const b of levels) built.set(b.id, built.get(b.id)! + 1);
    for (const x of learned) known.add(x.id);
    if (advance) age++;
    more = levels.length > 0 || learned.length > 0 || !!advance;
  }
  return [
    ...c.buildings.flatMap(b => b.levels.flatMap((_, i) => i >= built.get(b.id)! ? [`${b.id} Lv.${i + 1}: 도달할 수 없다`] : [])),
    ...c.techs.filter(x => !known.has(x.id)).map(x => `${x.id}: 배울 수 없다`),
    ...ages.slice(age + 1).map(x => `${x.id}: 발전할 수 없다`),
  ];
}

/** 이 종족이 부르는 병종의 이름 */
export const unitName = (c: Content, raceId: string, unitId: string): string => c.races.find(r => r.id === raceId)?.troops[unitId] ?? c.units.find(u => u.id === unitId)!.name;
