/* 게임 자료. 이름과 도시 배치는 모두 임시다(결정 필요 D17). ID는 배포한 뒤에 바꾸거나 지우지 않는다.
   성장 속도는 node tools/pace.ts로 잰다 */
import type { AgeDef, Amounts, BuildingDef, ClassDef, Content, GradeDef, RaceDef, Requirement, SiteDef, TechDef } from '../core/content.ts';

const LEVELS = 12;
/** base에서 레벨마다 growth배. 읽기 쉽게 앞 두 자리만 남긴다 */
const curve = (base: number, growth: number, n: number) => {
  const v = base * growth ** (n - 1);
  const unit = Math.max(1, 10 ** (Math.floor(Math.log10(v)) - 1));
  return Math.round(v / unit) * unit;
};
const need = (id: string, level: number): Requirement[] => level > 0 ? [{ type: 'building', id, level }] : [];

/** 비용과 시간의 증가율은 모든 건물이 같다. 그래야 한 건물만 앞서거나 뒤처지지 않는다.
    여러 채를 짓는 건물(many)은 레벨 20까지 있고 한 레벨의 폭이 좁아서, 중앙성이 12까지 가는 동안 20까지 간다 */
const SMALL = 0.6;
function building(id: string, name: string, icon: string, startLevel: number, about: string,
  cost: Amounts, time: number, effects: (n: number) => Amounts, requires: (n: number) => Requirement[], { size = 1, many = false } = {}): BuildingDef {
  const pace = many ? SMALL : 1;
  return {
    id, name, icon, about, startLevel, size, many,
    levels: Array.from({ length: many ? 20 : LEVELS }, (_, i) => ({
      cost: Object.fromEntries(Object.entries(cost).map(([r, base]) => [r, curve(base, 1.8 ** pace, i + 1)])),
      time: curve(time, 2.1 ** pace, i + 1),
      requires: requires(i + 1),
      effects: Object.entries(effects(i + 1)).map(([stat, value]) => ({ stat, value })),
    })),
  };
}
const inAge = (id: string): Requirement => ({ type: 'age', id });
const tech = (id: string): Requirement => ({ type: 'tech', id });
const people = (n: number) => curve(80, 1.4, n);
const output = (n: number) => curve(500, 1.45, n);
const afterTown = (n: number) => need('town', n - 1);
const manyAfterTown = (n: number) => need('town', Math.ceil((n - 1) * SMALL));

const buildings: BuildingDef[] = [
  building('town', '중앙성', '🏰', 1, '도시의 중심입니다. 레벨을 올리면 다른 건물을 더 높이 올릴 수 있고 건설이 빨라집니다.',
    { wood: 90, stone: 60, food: 60 }, 45, n => ({ store: 2500, buildSpeed: 5 * n, 'produce:gold': curve(60, 1.4, n) }),
    // 다른 건물은 모두 중앙성을 따라가므로 시대의 벽은 중앙성에만 둔다
    n => n < 2 ? [] : [...(n > 8 ? [inAge('iron')] : n > 5 ? [inAge('bronze')] : []), ...need('house', n - 1), ...need('warehouse', n - 2), ...need('farm', n - 1), { type: 'population', min: Math.floor(people(n - 1) * 0.8) }], { size: 2 }),
  building('house', '민가', '🛖', 1, '주민이 사는 곳입니다. 인구 한도가 늘고 주민이 더 빨리 모입니다. 여러 채 지을 수 있습니다.',
    { wood: 60, food: 50 }, 25, n => ({ popCap: curve(80, 1.4 ** SMALL, n), popGrow: curve(80, 1.4 ** SMALL, n) }), manyAfterTown, { many: true }),
  building('farm', '농장', '🌾', 1, '식량을 생산합니다. 여러 채 지을 수 있습니다.', { wood: 60, gold: 15 }, 25, n => ({ 'produce:food': curve(500, 1.45 ** SMALL, n) }), manyAfterTown, { many: true }),
  // 식량만 든다. 목재와 석재를 다 쓰고 군대까지 잃어도 여기서부터 다시 일어설 수 있어야 한다
  building('lumber', '제재소', '🪵', 0, '목재를 생산합니다. 월드맵의 숲 옆에만 지을 수 있습니다.', { food: 80 }, 25, n => ({ 'produce:wood': output(n) }), afterTown),
  building('market', '시장', '🪙', 0, '장사로 금화를 벌어들입니다.', { wood: 50, stone: 40 }, 35, n => ({ 'produce:gold': curve(200, 1.45, n) }), n => need('town', Math.max(2, n - 1))),
  building('warehouse', '창고', '📦', 0, '자원을 더 많이 보관합니다. 가득 찬 자원은 더 쌓이지 않습니다.', { wood: 70, stone: 40 }, 30, n => ({ store: curve(1500, 1.6, n) }), afterTown),
  building('mine', '광산', '⛏️', 0, '금속을 캡니다. 청동기 시대부터 지을 수 있습니다.', { wood: 200, stone: 150, gold: 80 }, 75, n => ({ 'produce:metal': curve(250, 1.45, n) }),
    n => [inAge('bronze'), ...need('town', Math.max(4, n - 1))]),
  building('lab', '연구소', '📜', 0, '새 기술을 배웁니다. 배운 기술은 모든 도시가 함께 쓰고, 다음 시대를 여는 데 필요합니다.', { wood: 70, stone: 50, gold: 20 }, 35, n => ({ researchSpeed: 10 * n }), n => need('town', Math.max(2, n - 1))),
  building('tavern', '선술집', '🍺', 0, '떠돌이 영웅이 찾아옵니다. 능력치를 보고 고용하세요. 레벨이 오르면 높은 등급이 더 자주 옵니다.', { food: 80, wood: 60, gold: 30 }, 40, n => ({ heroLuck: n }), n => need('town', Math.max(2, n - 1))),
];

const MIN = 60, HOUR = 3600;
const ages: AgeDef[] = [
  { id: 'primitive', order: 10, name: '원시' },
  {
    id: 'bronze', order: 20, name: '청동기',
    nation: { cost: { food: 2000, wood: 2000, stone: 1500, gold: 800 }, time: 40 * MIN, requires: [...need('town', 4), ...need('lab', 3), tech('casting')] },
    city: { cost: { food: 1000, wood: 1500, stone: 1500 }, time: 20 * MIN, requires: need('town', 4) },
  },
  {
    id: 'iron', order: 30, name: '철기',
    nation: { cost: { food: 9000, wood: 9000, stone: 8000, gold: 5000, metal: 3000 }, time: 3 * HOUR, requires: [...need('town', 6), ...need('lab', 5), tech('smelting')] },
    city: { cost: { food: 4000, wood: 6000, stone: 6000, metal: 2000 }, time: 1.5 * HOUR, requires: need('town', 6) },
  },
];

/** lab: 필요한 연구소 레벨. after: 먼저 배워야 하는 연구 */
const study = (ageId: string, id: string, name: string, icon: string, about: string, effects: Amounts, lab: number, after: string[], cost: Amounts, time: number): TechDef =>
  ({ id, name, icon, about, ageId, cost, time, requires: [...need('lab', lab), ...after.map(tech)], effects: Object.entries(effects).map(([stat, value]) => ({ stat, value })) });
/** 병종 강화: 시대마다 두 단계씩, 단계마다 +10% */
const drills = (id: string, series: string, icon: string, about: string, stat: string, resource: string): TechDef[] =>
  ([['primitive', 1, 300, 6 * MIN], ['primitive', 3, 900, 25 * MIN], ['bronze', 4, 3000, 1.5 * HOUR], ['bronze', 6, 7000, 3 * HOUR], ['iron', 7, 16000, 5 * HOUR], ['iron', 9, 32000, 9 * HOUR]] as const)
    .map(([ageId, lab, cost, time], i) => ({
      ...study(ageId, `${id}-${i + 1}`, `${series} ${i + 1}단계`, icon, about, { [stat]: 10 }, lab, i ? [`${id}-${i}`] : [], { [resource]: cost, gold: Math.round(cost * 0.4), ...(ageId === 'primitive' ? {} : { metal: Math.round(cost * 0.3) }) }, time), series,
    }));
const techs: TechDef[] = [
  study('primitive', 'farming', '농경', '🌱', '씨앗을 골라 심어 더 많이 거둡니다.', { 'boost:food': 10 }, 1, [], { food: 200, wood: 200 }, 3 * MIN),
  study('primitive', 'axes', '돌도끼', '🪓', '날을 갈아 나무를 빨리 벱니다.', { 'boost:wood': 10 }, 1, [], { wood: 200, stone: 200 }, 3 * MIN),
  study('primitive', 'casting', '청동 주조', '🔥', '구리와 주석을 녹입니다. 청동기 시대를 여는 기술입니다.', { buildSpeed: 5 }, 2, [], { wood: 900, stone: 800, gold: 400 }, 40 * MIN),
  study('bronze', 'irrigation', '물길', '💧', '강물을 밭까지 끌어옵니다.', { 'boost:food': 15 }, 4, ['farming'], { food: 2500, stone: 3000 }, 1.5 * HOUR),
  study('bronze', 'coins', '화폐', '🪙', '같은 무게의 동전으로 장사가 쉬워집니다.', { 'boost:gold': 20 }, 4, [], { gold: 1500, metal: 600 }, 1.5 * HOUR),
  study('bronze', 'writing', '문자', '✍️', '배운 것을 적어 다음 사람에게 넘깁니다.', { researchSpeed: 20 }, 5, [], { wood: 4000, gold: 2000 }, 2 * HOUR),
  study('bronze', 'smelting', '제철', '⚒️', '더 뜨거운 불로 철을 뽑습니다. 철기 시대를 여는 기술입니다.', { 'boost:metal': 10 }, 4, ['casting'], { wood: 5000, stone: 4000, gold: 2500, metal: 1500 }, 3 * HOUR),
  study('iron', 'deep-mines', '깊은 갱도', '⛏️', '버팀목을 세워 더 깊이 파 내려갑니다.', { 'boost:metal': 25, 'boost:stone': 15 }, 7, [], { wood: 18000, stone: 14000, gold: 6000 }, 5 * HOUR),
  study('iron', 'roads', '돌길과 수레', '🛞', '무거운 자재를 쉽게 나릅니다.', { buildSpeed: 20 }, 7, [], { wood: 15000, stone: 20000, gold: 7000 }, 6 * HOUR),
  study('iron', 'drill', '상비군', '🎖️', '농사철에도 쉬지 않고 훈련합니다.', { trainSpeed: 30 }, 7, [], { food: 22000, gold: 8000 }, 6 * HOUR),
  ...drills('front-attack', '보병 무기', '⚔️', '앞줄 병종의 무기를 벼립니다.', 'front:attack', 'food'),
  ...drills('front-defense', '보병 갑옷', '🛡️', '앞줄 병종의 방패와 갑옷을 두껍게 합니다.', 'front:defense', 'wood'),
  ...drills('back-attack', '원거리 무기', '🏹', '뒷줄 병종의 활과 돌을 다듬습니다.', 'back:attack', 'wood'),
  ...drills('back-defense', '원거리 보호구', '🧥', '뒷줄 병종에게 가벼운 갑옷을 입힙니다.', 'back:defense', 'food'),
];

// 이름과 수치는 임시다. 장점의 크기를 비슷하게 하고, 센 장점에는 약점을 붙인다
const effects = (list: Amounts) => Object.entries(list).map(([stat, value]) => ({ stat, value }));
const race = (id: string, name: string, icon: string, about: string, more: Amounts, classes: string[], m: string, f: string): RaceDef => ({ id, name, icon, about, effects: effects(more), classes, names: { m: m.split(' '), f: f.split(' ') } });
const races: RaceDef[] = [
  race('human', '인간', '🧑', '빨리 짓고 빨리 배웁니다. 약점이 없습니다.', { buildSpeed: 20, researchSpeed: 20 }, ['sword', 'spear', 'crossbow', 'mage'], '카엘 로웬 다리안 에드릭 토빈 가레스', '미라 엘렌 로잘린 이소벨 케이트 브리엔'),
  race('elf', '엘프', '🧝', '숲을 다루고 활을 잘 쏩니다.', { 'back:attack': 20, 'boost:wood': 25, 'front:defense': -10 }, ['bow', 'blade', 'spear', 'mage'], '실린 타엘론 에란디르 파엘 루시온 아르웰', '페어나 네리엘 실비아 이스라 엘라린 미리엔'),
  race('darkelf', '다크 엘프', '🌘', '빠르게 다가가 먼저 칩니다.', { marchSpeed: 20, attack: 12, cityDefense: -15 }, ['blade', 'bow', 'crossbow', 'warlock'], '바르카 드라이젠 말락 제르온 녹티스 벨로스', '네리사 샤이라 드리나 모르웬 세실라 자이라'),
  race('dwarf', '드워프', '⛏️', '돌과 쇠를 잘 캐고 성을 단단히 지킵니다.', { 'boost:stone': 30, 'boost:metal': 25, cityDefense: 20, marchSpeed: -15 }, ['mace', 'axe', 'sword', 'crossbow'], '토르간 두린다 발가르 그림볼트 오릭 하르덴', '브리나 헬가 잉그라 토라 군나 마그다'),
  race('orc', '오크', '👹', '앞줄이 거세고 병사를 빨리 모읍니다.', { 'front:attack': 25, trainSpeed: 25, researchSpeed: -15 }, ['axe', 'mace', 'blade', 'warlock'], '부르칸 그롬바 자그라 우르독 카르낙 모르가쉬', '우즈카 가르샤 나즈라 로크타 샤그나 드루가'),
  race('beast', '수인족', '🐺', '누구보다 빨리 움직이고 식량을 많이 거둡니다.', { marchSpeed: 40, 'boost:food': 20, attack: 5, cityDefense: -15 }, ['spear', 'axe', 'bow', 'warlock'], '라칸 울가르 펜릭 카이오 시로 바루크', '니아 루파 타마라 시라 라이카 유나'),
  race('dragon', '드래곤족', '🐉', '강한 힘으로 무너뜨리지만 병사를 모으는 데 오래 걸립니다.', { attack: 18, cityDefense: -10, trainSpeed: -25 }, ['blade', 'mace', 'spear', 'mage'], '이그나스 드라코스 아즈란 바하룬 케르온 솔락', '벨리아 이르마 스카디아 아즈라 루비나 티아마'),
  race('angel', '천족', '🕊️', '성을 지키는 데 가장 강하고 순례자가 금화를 가져옵니다.', { cityDefense: 60, 'boost:gold': 15, attack: -8 }, ['sword', 'spear', 'bow', 'mage'], '세라딘 우리온 카시엘 라미온 아리엔 테오른', '오리엘 세라피나 루미엘 아델라 셀레스 이리나'),
  race('demon', '마족', '😈', '영웅이 더 많은 병력을 이끕니다.', { troopCap: 20, attack: 5, 'boost:food': -10 }, ['axe', 'sword', 'mage', 'warlock'], '제르반 아자젤론 모락스 벨제온 카르둔 라그노스', '리테아 릴리안 모르가나 바네사 이자벨라 나마'),
  race('undead', '언데드', '💀', '쓰러진 병사 일부가 다시 일어납니다.', { revive: 25, 'boost:gold': -10 }, ['sword', 'axe', 'crossbow', 'warlock'], '모르단 바르겐 네크론 볼테르 그레이브 오스릭', '엘제 카밀라 빅토리아 로즈나 이레나 모르티아'),
];
/** 능력치 비율은 힘, 민첩, 체력, 마력 순서 */
const job = (id: string, name: string, kind: string, weapon: string, about: string, [str, dex, vit, ene]: [number, number, number, number], attack: ClassDef['attack'], more: Amounts): ClassDef =>
  ({ id, name, kind, weapon, about, stats: { str, dex, vit, ene }, attack, effects: effects(more) });
const classes: ClassDef[] = [
  job('sword', '검사', '전사', '검', '공격과 방어가 고르고 앞줄을 두루 이끕니다.', [34, 22, 32, 12], { str: 1.15, dex: 0.5 }, { 'front:attack': 6, 'front:defense': 6 }),
  job('spear', '창술사', '전사', '창', '긴 창으로 앞줄을 버티게 합니다.', [28, 24, 38, 10], { str: 1.05, dex: 0.6 }, { 'front:defense': 14 }),
  job('blade', '도객', '전사', '도', '빠른 베기로 앞줄의 공격을 끌어올립니다.', [28, 38, 24, 10], { dex: 0.95, str: 0.7 }, { 'front:attack': 14 }),
  job('axe', '광전사', '광전사', '도끼', '방어를 버리고 모두를 거칠게 몰아붙입니다.', [46, 18, 28, 8], { str: 1.2, dex: 0.2 }, { attack: 14, defense: -10 }),
  job('mace', '파쇄자', '광전사', '철퇴', '한 방이 무겁습니다. 앞줄이 강해지지만 몸을 사리지 않습니다.', [44, 10, 38, 8], { str: 1.05 }, { 'front:attack': 18, 'front:defense': -6 }),
  job('bow', '궁수', '원거리', '활', '뒷줄의 화살을 날카롭게 합니다.', [16, 50, 22, 12], { dex: 1.1, str: 0.2 }, { 'back:attack': 14 }),
  job('crossbow', '석궁수', '원거리', '석궁', '뒷줄을 단단하게 지키며 쏩니다.', [24, 40, 26, 10], { dex: 1, str: 0.3 }, { 'back:attack': 6, 'back:defense': 14 }),
  job('mage', '마법사', '마법', '지팡이', '혼자서 큰 피해를 주지만 몸이 약합니다.', [8, 16, 20, 56], { ene: 1.4 }, { attack: 4 }),
  job('warlock', '주술사', '마법', '보주', '쓰러진 병사 일부를 다시 일으킵니다.', [10, 14, 28, 48], { ene: 1.15 }, { revive: 8 }),
];
const grades: GradeDef[] = [
  { name: '일반', points: 40, perLevel: 4, cost: { gold: 150 }, odds: { base: 58, perLevel: -4 } },
  { name: '고급', points: 50, perLevel: 5, cost: { gold: 500 }, odds: { base: 28, perLevel: 0 } },
  { name: '희귀', points: 62, perLevel: 7, cost: { gold: 1800 }, odds: { base: 10, perLevel: 2 } },
  { name: '영웅', points: 76, perLevel: 9, cost: { gold: 6000 }, odds: { base: 3, perLevel: 1 } },
  { name: '전설', points: 92, perLevel: 12, cost: { gold: 18000 }, odds: { base: 0.5, perLevel: 0.2 } },
];

const site = (id: string, name: string, kindId: string, x: number, y: number, cityId: string | null, troops: Amounts, more: Partial<SiteDef> = {}): SiteDef =>
  ({ id, name, kindId, x, y, cityId, level: 0, workers: 0, maxWorkers: 0, troops, ...more });

export const CONTENT: Content = {
  version: '5',
  rules: {
    buildQueue: 3, refundStarted: 0.5, closedSeconds: 8 * 3600, startPopulation: 80,
    land: 4, landPrices: [500, 1500, 5000, 15000, 45000, 130000].map(gold => ({ gold })),
    researchQueue: 2, trainQueue: 2, cityDefense: 25, retreat: 0.3, captureKeep: 0.5, heroXp: 20, heroMaxLevel: 30, heroRatio: 0.5, heroesPerCity: 5, tavernOffers: 3, tavernSeconds: 4 * 3600,
  },
  ages,
  resources: [
    { id: 'food', name: '식량', icon: '🌾', ageId: 'primitive', start: 1600 },
    { id: 'wood', name: '목재', icon: '🪵', ageId: 'primitive', start: 2000 },
    { id: 'stone', name: '석재', icon: '🪨', ageId: 'primitive', start: 1200 },
    { id: 'gold', name: '금화', icon: '🪙', ageId: 'primitive', start: 400 },
    { id: 'metal', name: '금속', icon: '⛏️', ageId: 'bronze', start: 0 },
  ],
  buildings,
  siteKinds: [
    { id: 'forest', name: '숲', icon: '🌲', resourceId: 'wood', buildingId: 'lumber' },
    { id: 'quarry', name: '채석장', icon: '🪨', resourceId: 'stone', perWorker: 30 },
  ],
  techs,
  // 병종과 영웅은 전투 맛보기용 임시 수치다. 균형은 node tools/war.ts로 잰다
  units: [
    { id: 'clubman', name: '곤봉병', icon: '🏏', ageId: 'primitive', row: 'front', attack: 2, defense: 25, hp: 12, speed: 30, cost: { food: 20, wood: 5 }, time: 4, population: 1 },
    { id: 'slinger', name: '투석병', icon: '🪨', ageId: 'primitive', row: 'back', attack: 5, defense: 0, hp: 5, speed: 36, cost: { food: 15, wood: 15 }, time: 5, population: 1 },
    { id: 'bronze-spearman', name: '청동 창병', icon: '🔱', ageId: 'bronze', row: 'front', attack: 3, defense: 35, hp: 18, speed: 30, cost: { food: 35, wood: 10, metal: 12 }, time: 7, population: 1 },
    { id: 'bronze-archer', name: '원시 궁병', icon: '🏹', ageId: 'bronze', row: 'back', attack: 8, defense: 0, hp: 7, speed: 36, cost: { food: 25, wood: 30, metal: 6 }, time: 8, population: 1 },
    { id: 'iron-swordsman', name: '철제 검병', icon: '🗡️', ageId: 'iron', row: 'front', attack: 5, defense: 45, hp: 26, speed: 30, cost: { food: 60, wood: 15, metal: 35 }, time: 12, population: 1 },
    { id: 'longbowman', name: '장궁병', icon: '🎯', ageId: 'iron', row: 'back', attack: 13, defense: 0, hp: 10, speed: 36, cost: { food: 45, wood: 60, metal: 18 }, time: 13, population: 1 },
  ],
  races,
  roles: [
    { id: 'attack', name: '공격형', about: '원정과 공성', troopCap: { base: 50, perLevel: 10 }, effects: { attack: { base: 15, perLevel: 1 } } },
    { id: 'defense', name: '방어형', about: '성을 지키는 일', troopCap: { base: 45, perLevel: 8 }, effects: { defense: { base: 25, perLevel: 1 } } },
    { id: 'mobility', name: '기동형', about: '빠른 행군', troopCap: { base: 40, perLevel: 7 }, effects: { march: { base: 20, perLevel: 1 } } },
    { id: 'research', name: '연구형', about: '머무는 성의 연구', troopCap: { base: 25, perLevel: 4 }, effects: { research: { base: 15, perLevel: 2 } } },
    { id: 'finance', name: '재정형', about: '머무는 성의 자원 생산', troopCap: { base: 25, perLevel: 4 }, effects: { produce: { base: 10, perLevel: 2 } } },
  ],
  classes,
  grades,
  scenarios: [
    {
      id: 'first',
      name: '첫 대륙',
      playerFactionId: 'player',
      factions: [
        { id: 'player', name: '우리 세력', raceId: 'human', ageId: 'primitive' },
        { id: 'rival', name: '경쟁 세력', raceId: 'orc', ageId: 'primitive' },
      ],
      cities: [
        { id: 'home', name: '시작의 성', ownerId: 'player', ageId: 'primitive', x: 20, y: 82, troops: { clubman: 18, slinger: 14 } },
        { id: 'middle', name: '가운데 성', ownerId: null, ageId: 'primitive', x: 44, y: 50, troops: { clubman: 18, slinger: 8 } },
        { id: 'far', name: '건너편 성', ownerId: 'rival', ageId: 'primitive', x: 78, y: 16, troops: { clubman: 42, slinger: 20 } },
      ],
      sites: [
        site('home-forest', '시냇가 숲', 'forest', 62, 91, 'home', {}),
        site('home-quarry', '들판 채석장', 'quarry', 16, 59, null, { clubman: 6, slinger: 2 }, { maxWorkers: 50 }),
        site('middle-forest', '안개 숲', 'forest', 80, 66, null, { clubman: 12, slinger: 6 }),
        site('middle-quarry', '언덕 채석장', 'quarry', 15, 38, null, { clubman: 16, slinger: 8 }, { maxWorkers: 150 }),
        site('far-forest', '검은 숲', 'forest', 42, 12, 'far', { clubman: 18, slinger: 8 }, { level: 3 }),
        site('far-quarry', '절벽 채석장', 'quarry', 82, 38, 'far', { clubman: 24, slinger: 12 }, { workers: 40, maxWorkers: 300 }),
      ],
    },
  ],
};
