/* 게임 자료. 이름과 도시 배치는 모두 임시다(결정 필요 D17). ID는 배포한 뒤에 바꾸거나 지우지 않는다.
   성장 속도는 node tools/pace.ts로 잰다 */
import { HEROES, NAMES } from './names.ts';
import { BOSS_TITLES, firstLand, START, WORLD } from './world.ts';
import { WATERS } from './waters.ts';
import type { AgeDef, Amounts, BuildingDef, ClassDef, Content, GradeDef, RaceDef, ItemKindDef, Requirement, SiteDef, TechDef } from '../core/content.ts';
import { events } from './events.ts';
import { PLOTS, VILLAGE } from './village.ts';

const LEVELS = 20, MANY = 33, SMITHY = 10; // 대장간은 강화가 20단계에서 끝나 10레벨까지다
/** base에서 레벨마다 growth배. 읽기 쉽게 앞 두 자리만 남긴다 */
const curve = (base: number, growth: number, n: number) => {
  const v = base * growth ** (n - 1);
  const unit = Math.max(1, 10 ** (Math.floor(Math.log10(v)) - 1));
  return Math.round(v / unit) * unit;
};
const need = (id: string, level: number): Requirement[] => level > 0 ? [{ type: 'building', id, level }] : [];

/** 비용과 시간의 증가율은 모든 건물이 같다. 그래야 한 건물만 앞서거나 뒤처지지 않는다.
    여러 채를 짓는 건물은 레벨 33까지 있고 한 레벨의 폭이 좁아서, 중앙성이 20까지 가는 동안 33까지 간다 */
const SMALL = 0.6;
/** 레벨마다 비용과 시간이 몇 배가 되는지. 하루 5시간쯤 하면 철기 시대까지 열흘, 고대 제국까지 4주, 중세까지 9주, 르네상스까지 16주쯤 걸리게 맞췄다. 시장에서 모자란 자원을 바꿀 때의 값이다(tools/pace.ts로 잰다).
    중앙성 9레벨부터는 시간이 LATE배씩만 는다. 그대로 늘리면 한 레벨에 한 달이 넘는다 */
const COST = 1.95, TIME = 2.85, LATE = 1.6, EASE = 7;
function building(id: string, name: string, icon: string, startLevel: number, about: string,
  cost: Amounts, time: number, effects: (n: number) => Amounts, requires: (n: number) => Requirement[], size = 3): BuildingDef {
  const plots = PLOTS[id]!, many = plots.length > 1, pace = many ? SMALL : 1;
  return {
    id, name, icon, about, startLevel, size, plots,
    levels: Array.from({ length: many ? MANY : id === 'smithy' ? SMITHY : LEVELS }, (_, i) => ({
      // 목재는 중기부터 더 가파르게 든다. 도시의 제재소만으로는 모자라 월드맵의 숲이 필요하다
      cost: Object.fromEntries(Object.entries(cost).map(([r, base]) => [r, curve(r === 'wood' ? base * Math.min(2.2, 1 + 0.4 * Math.max(0, i * pace - 3)) : base, COST ** pace, i + 1)])),
      time: curve(time * 2.5 * TIME ** Math.min(EASE, i * pace) * LATE ** Math.max(0, i * pace - EASE), 1, 1),
      requires: requires(i + 1),
      effects: Object.entries(effects(i + 1)).map(([stat, value]) => ({ stat, value })),
    })),
  };
}
const inAge = (id: string): Requirement => ({ type: 'age', id });
const tech = (id: string): Requirement => ({ type: 'tech', id });
const people = (n: number) => curve(80, 1.4, n);
const afterTown = (n: number) => need('town', n - 1);
const manyAfterTown = (n: number) => need('town', Math.ceil((n - 1) * SMALL));

const drill = (id: string) => (n: number): Amounts => n > 1 ? { [`drill:${id}`]: 8 * (n - 1) } : {};
const hall = (town: number) => (n: number) => [inAge('bronze'), ...need('town', Math.max(town, n - 1))];

const buildings: BuildingDef[] = [
  building('town', '중앙성', '🏰', 1, '도시의 중심입니다. 레벨을 올리면 다른 건물을 더 높이 올릴 수 있고 건설이 빨라집니다.',
    { wood: 90, stone: 60, food: 60 }, 45, n => ({ store: 2500, buildSpeed: 5 * n, 'produce:gold': curve(100, 1.4, n) }),
    // 다른 건물은 모두 중앙성을 따라가므로 시대의 벽은 중앙성에만 둔다
    n => n < 2 ? [] : [...(n > 16 ? [inAge('renaissance')] : n > 13 ? [inAge('medieval')] : n > 10 ? [inAge('empire')] : n > 8 ? [inAge('iron')] : n > 5 ? [inAge('bronze')] : []), ...need('house', n - 1), ...need('warehouse', n - 2), ...need('farm', n - 1), { type: 'population', min: Math.floor(people(n - 1) * 0.8) }], 5),
  building('house', '민가', '🛖', 1, '주민이 사는 곳입니다. 인구 한도가 늘고 주민이 더 빨리 모입니다. 여러 채 지을 수 있습니다.',
    { wood: 60, food: 50 }, 25, n => ({ popCap: curve(80, 1.4 ** SMALL, n), popGrow: curve(80, 1.4 ** SMALL, n) }), manyAfterTown, 2),
  building('farm', '농장', '🌾', 1, '식량을 생산합니다. 여러 채 지을 수 있습니다.', { wood: 60, gold: 15 }, 25, n => ({ 'produce:food': curve(500, 1.45 ** SMALL, n) }), manyAfterTown, 2),
  // 식량만 든다. 목재와 석재를 다 쓰고 군대까지 잃어도 여기서부터 다시 일어설 수 있어야 한다
  // 처음에는 이것으로 충분하지만 레벨이 올라도 조금씩만 늘어, 중기부터는 월드맵의 숲을 차지해야 한다(tools/pace.ts로 잰다)
  building('lumber', '제재소', '🪵', 1, '목재를 생산합니다. 다섯 채까지 지을 수 있습니다. 월드맵의 숲을 차지하면 훨씬 많이 얻습니다.', { food: 80 }, 25, n => ({ 'produce:wood': Math.round(240 * 1.03 ** (n - 1)) }), manyAfterTown, 2),
  building('market', '시장', '💰', 0, '장사로 금화를 벌고, 자원을 다른 자원으로 바꿉니다. 바꾸는 비율은 6시간마다 달라집니다.', { wood: 50, stone: 40 }, 35, n => ({ 'produce:gold': curve(320, 1.45, n) }), n => need('town', Math.max(2, n - 1))),
  building('warehouse', '창고', '📦', 0, '자원을 더 많이 보관합니다. 가득 찬 자원은 더 쌓이지 않습니다.', { wood: 70, stone: 40 }, 30, n => ({ store: curve(1500, 1.9, n) }), afterTown),
  building('mine', '광산', '⛏️', 0, '금속을 캐고, 가끔 강화석을 찾습니다. 청동기 시대부터 지을 수 있습니다.', { wood: 200, stone: 150, gold: 80 }, 75, n => ({ 'produce:metal': curve(250, 1.45, n), 'find:ore': n }),
    n => [inAge('bronze'), ...need('town', Math.max(4, n - 1))]),
  building('lab', '연구소', '📜', 0, '새 기술을 배웁니다. 배운 기술은 모든 도시가 함께 쓰고, 다음 시대를 여는 데 필요합니다.', { wood: 70, stone: 50, gold: 20 }, 35, n => ({ researchSpeed: 10 * n }), n => need('town', Math.max(2, n - 1))),
  building('tavern', '선술집', '🍺', 1, '떠돌이 영웅이 찾아옵니다. 능력치를 보고 고용하세요. 레벨이 오르면 높은 등급이 더 자주 옵니다.', { food: 80, wood: 60, gold: 30 }, 40, n => ({ heroLuck: n }), n => need('town', Math.max(2, n - 1))),
  building('shop', '상점', '🏪', 0, '영웅의 장비를 사고팝니다. 찾아갈 때마다 물건이 달라지고, 레벨이 오르면 높은 등급이 더 자주 나옵니다.', { wood: 80, stone: 40, gold: 40 }, 40, n => ({ shopLuck: n }), n => need('town', Math.max(2, n - 1))),
  building('smithy', '대장간', '🔨', 0, '금화와 강화석으로 장비를 강화합니다. 레벨이 오르면 더 높이 강화할 수 있습니다.', { wood: 60, stone: 80, gold: 40 }, 45, n => ({ enhanceMax: n * 2 }), n => need('town', Math.max(2, n - 1))),
  // 청동기부터 병종마다 훈련소가 생긴다. 훈련소마다 따로 훈련한다
  // 석재는 광산을 차지해야 나오므로, 처음 병력을 모으는 이곳에는 석재가 들지 않는다
  building('barracks', '보병 훈련소', '⚔️', 0, '보병을 훈련합니다. 레벨을 올리면 이곳의 훈련이 빨라집니다.', { food: 60, wood: 120 }, 35, drill('barracks'), afterTown),
  building('hospital', '병원', '🏥', 0, '싸움에서 쓰러진 병사의 절반을 부상병으로 데려와 치료합니다. 새로 훈련하는 것보다 싸고 빠릅니다. 자리가 없으면 살리지 못합니다.', { food: 60, wood: 80, stone: 50 }, 40, n => ({ beds: curve(40, 1.4, n), ...drill('hospital')(n) }), n => need('town', Math.max(2, n - 1))),
  building('archery', '궁병 훈련소', '🏹', 0, '활을 쏘는 병사를 훈련합니다. 청동기 시대부터 지을 수 있습니다.', { food: 200, wood: 300, stone: 100 }, 80, drill('archery'), hall(4)),
  building('stable', '기병 훈련소', '🐎', 0, '빠르게 달리는 병사를 훈련합니다. 청동기 시대부터 지을 수 있습니다.', { food: 400, wood: 300, metal: 60 }, 100, drill('stable'), hall(5)),
  building('workshop', '공성 작업장', '🛠️', 0, '성과 큰 적을 무너뜨리는 병기를 만듭니다. 청동기 시대부터 지을 수 있습니다.', { wood: 400, stone: 400, metal: 100 }, 120, drill('workshop'), hall(5)),
  building('mill', '가공소', '⚙️', 0, '빵과 건설 자재, 강철을 만듭니다.', { wood: 240, stone: 180 }, 75, n => ({ ...(n > 1 && { craftSpeed: 8 * (n - 1) }), craftMax: curve(200, 1.4, n) }), n => need('town', Math.max(3, n - 1))),
  building('aerie', '비행장', '🪽', 0, '공군을 훈련하고 정찰 속도를 높입니다.', { wood: 400, stone: 400, metal: 200 }, 240, n => ({ ...drill('aerie')(n), scoutSpeed: n * 15 }), n => [inAge('empire'), ...need('town', Math.max(11, n - 1))]),
];

const MIN = 60, HOUR = 3600;
const ages: AgeDef[] = [
  { id: 'primitive', order: 10, name: '원시' },
  {
    id: 'bronze', order: 20, name: '청동기',
    nation: { cost: { food: 2000, wood: 2000, stone: 1500, gold: 800 }, time: 8 * HOUR, requires: [...need('town', 5), ...need('lab', 4), tech('casting')] },
    city: { cost: { food: 1000, wood: 1500, stone: 1500 }, time: 3 * HOUR, requires: need('town', 5) },
  },
  {
    id: 'iron', order: 30, name: '철기',
    nation: { cost: { food: 9000, wood: 9000, stone: 8000, gold: 5000, metal: 3000 }, time: 16 * HOUR, requires: [...need('town', 8), ...need('lab', 7), tech('smelting')] },
    city: { cost: { food: 4000, wood: 6000, stone: 6000, metal: 2000 }, time: 8 * HOUR, requires: need('town', 8) },
  },
  {
    id: 'empire', order: 40, name: '고대 제국',
    nation: { cost: { food: 60000, wood: 60000, stone: 50000, gold: 40000, metal: 30000 }, time: 30 * HOUR, requires: [...need('town', 10), ...need('lab', 9), tech('imperial-law')] },
    city: { cost: { food: 25000, wood: 35000, stone: 40000, metal: 15000 }, time: 14 * HOUR, requires: need('town', 10) },
  },
  {
    id: 'medieval', order: 50, name: '중세',
    nation: { cost: { food: 400000, wood: 400000, stone: 350000, gold: 250000, metal: 200000 }, time: 48 * HOUR, requires: [...need('town', 12), ...need('lab', 11), tech('feudalism')] },
    city: { cost: { food: 160000, wood: 220000, stone: 260000, metal: 100000 }, time: 22 * HOUR, requires: need('town', 12) },
  },
  {
    id: 'renaissance', order: 60, name: '르네상스',
    nation: { cost: { food: 1500000, wood: 1500000, stone: 1300000, gold: 900000, metal: 750000 }, time: 72 * HOUR, requires: [...need('town', 14), ...need('lab', 13), tech('gunpowder')] },
    city: { cost: { food: 600000, wood: 800000, stone: 950000, metal: 380000 }, time: 34 * HOUR, requires: need('town', 14) },
  },
];

/** lab: 필요한 연구소 레벨. after: 먼저 배워야 하는 연구 */
const study = (ageId: string, id: string, name: string, icon: string, about: string, effects: Amounts, lab: number, after: string[], cost: Amounts, time: number): TechDef =>
  ({ id, name, icon, about, ageId, cost, time, requires: [...need('lab', lab), ...after.map(tech)], effects: Object.entries(effects).map(([stat, value]) => ({ stat, value })) });
/** 병종 강화: 시대마다 두 단계씩, 단계마다 +10% */
const drills = (id: string, series: string, icon: string, about: string, stat: string, resource: string): TechDef[] =>
  ([['primitive', 1, 300, 6 * MIN], ['primitive', 3, 900, 25 * MIN], ['bronze', 4, 3000, 1.5 * HOUR], ['bronze', 6, 7000, 3 * HOUR], ['iron', 7, 16000, 5 * HOUR], ['iron', 9, 32000, 9 * HOUR], ['empire', 10, 64000, 14 * HOUR], ['empire', 12, 120000, 22 * HOUR], ['medieval', 13, 240000, 32 * HOUR], ['medieval', 15, 450000, 46 * HOUR], ['renaissance', 16, 850000, 60 * HOUR], ['renaissance', 18, 1500000, 76 * HOUR]] as const)
    .map(([ageId, lab, cost, time], i) => ({
      ...study(ageId, `${id}-${i + 1}`, `${series} ${i + 1}단계`, icon, about, { [stat]: 10 }, lab, i ? [`${id}-${i}`] : [], { [resource]: cost, gold: Math.round(cost * 0.4), ...(ageId === 'primitive' ? {} : { metal: Math.round(cost * 0.3) }) }, time), series,
    }));
const techs: TechDef[] = [
  study('primitive', 'farming', '농경', '🌱', '씨앗을 골라 심어 더 많이 거둡니다.', { 'boost:food': 10 }, 1, [], { food: 200, wood: 200 }, 3 * MIN),
  study('primitive', 'axes', '돌도끼', '🪓', '날을 갈아 나무를 빨리 벱니다.', { 'boost:wood': 10 }, 1, [], { wood: 200, stone: 200 }, 3 * MIN),
  study('primitive', 'casting', '청동 주조', '🔥', '구리와 주석을 녹입니다. 청동기 시대를 여는 기술입니다.', { buildSpeed: 5 }, 3, [], { wood: 900, stone: 800, gold: 400 }, 2 * HOUR),
  study('bronze', 'irrigation', '물길', '💧', '강물을 밭까지 끌어옵니다.', { 'boost:food': 15 }, 4, ['farming'], { food: 2500, stone: 3000 }, 1.5 * HOUR),
  study('bronze', 'coins', '화폐', '💰', '같은 무게의 동전으로 장사가 쉬워집니다.', { 'boost:gold': 20 }, 4, [], { gold: 1500, metal: 600 }, 1.5 * HOUR),
  study('bronze', 'writing', '문자', '✍️', '배운 것을 적어 다음 사람에게 넘깁니다.', { researchSpeed: 20 }, 5, [], { wood: 4000, gold: 2000 }, 2 * HOUR),
  study('bronze', 'smelting', '제철', '⚒️', '더 뜨거운 불로 철을 뽑습니다. 철기 시대를 여는 기술입니다.', { 'boost:metal': 10 }, 6, ['casting'], { wood: 5000, stone: 4000, gold: 2500, metal: 1500 }, 10 * HOUR),
  study('iron', 'deep-mines', '깊은 갱도', '⛏️', '버팀목을 세워 더 깊이 파 내려갑니다.', { 'boost:metal': 25, 'boost:stone': 15 }, 7, [], { wood: 18000, stone: 14000, gold: 6000 }, 5 * HOUR),
  study('iron', 'roads', '돌길과 수레', '🛞', '무거운 자재를 쉽게 나릅니다.', { buildSpeed: 20 }, 7, [], { wood: 15000, stone: 20000, gold: 7000 }, 6 * HOUR),
  study('iron', 'drill', '상비군', '🎖️', '농사철에도 쉬지 않고 훈련합니다.', { trainSpeed: 30 }, 7, [], { food: 22000, gold: 8000 }, 6 * HOUR),
  study('iron', 'imperial-law', '제국의 법', '⚖️', '여러 민족을 하나의 법으로 다스립니다. 고대 제국 시대를 여는 기술입니다.', { 'boost:gold': 10 }, 9, ['writing', 'smelting'], { food: 30000, wood: 30000, gold: 20000, metal: 10000 }, 16 * HOUR),
  study('empire', 'aqueduct', '수도교', '🌉', '먼 산의 물을 도시와 밭까지 끌어옵니다.', { 'boost:food': 25 }, 10, ['irrigation'], { stone: 70000, gold: 25000 }, 10 * HOUR),
  study('empire', 'concrete', '콘크리트', '🏛️', '돌처럼 굳는 반죽으로 돔과 아치를 올립니다.', { buildSpeed: 25 }, 10, ['roads'], { wood: 50000, stone: 80000, gold: 30000 }, 12 * HOUR),
  study('empire', 'census', '인구 조사', '📋', '집집마다 세어 세금을 고르게 걷습니다.', { 'boost:gold': 30 }, 10, ['coins'], { food: 60000, gold: 35000 }, 10 * HOUR),
  study('empire', 'academy', '학술원', '🎓', '제국의 학자들이 한곳에 모입니다.', { researchSpeed: 25 }, 10, ['writing'], { wood: 35000, gold: 20000 }, 5 * HOUR),
  study('empire', 'legions', '군단 편제', '🦅', '백 명씩 묶어 한 몸처럼 훈련합니다.', { trainSpeed: 30 }, 11, ['drill'], { food: 90000, gold: 40000, metal: 40000 }, 14 * HOUR),
  study('empire', 'feudalism', '봉건제', '🏰', '땅을 나누어 맡기고 충성을 약속받습니다. 중세를 여는 기술입니다.', { 'boost:food': 10 }, 11, ['imperial-law', 'census'], { food: 200000, wood: 150000, gold: 120000, metal: 80000 }, 26 * HOUR),
  study('medieval', 'windmills', '풍차', '🌬️', '바람으로 곡식을 빻고 물을 퍼 올립니다.', { 'boost:food': 35 }, 13, ['aqueduct'], { wood: 300000, stone: 200000, gold: 90000 }, 18 * HOUR),
  study('medieval', 'guilds', '상인 조합', '🤝', '상인과 장인이 뭉쳐 값을 지킵니다.', { 'boost:gold': 40 }, 13, ['census'], { food: 250000, gold: 130000 }, 18 * HOUR),
  study('medieval', 'gothic', '고딕 건축', '⛪', '뾰족한 아치와 버팀벽으로 더 높이 올립니다.', { buildSpeed: 30 }, 13, ['concrete'], { wood: 200000, stone: 320000, gold: 110000 }, 22 * HOUR),
  study('medieval', 'university', '대학', '🎓', '여러 나라의 학생이 모여 배우고 다툽니다.', { researchSpeed: 30 }, 13, ['academy'], { wood: 150000, gold: 80000 }, 10 * HOUR),
  study('medieval', 'blast-furnace', '용광로', '🔥', '풀무질한 불로 쇳물을 쏟아 냅니다.', { 'boost:metal': 35, 'boost:stone': 20 }, 14, ['deep-mines'], { wood: 260000, stone: 260000, gold: 110000 }, 24 * HOUR),
  study('medieval', 'chivalry', '기사도', '🐴', '어릴 때부터 말과 창을 가르칩니다.', { trainSpeed: 35 }, 14, ['legions'], { food: 350000, gold: 160000, metal: 160000 }, 26 * HOUR),
  study('medieval', 'gunpowder', '화약', '💥', '초석과 유황과 숯을 섞어 불을 뿜게 합니다. 르네상스를 여는 기술입니다.', { attack: 3 }, 13, ['feudalism', 'university'], { food: 600000, wood: 500000, gold: 400000, metal: 300000 }, 40 * HOUR),
  study('renaissance', 'crop-rotation', '돌려짓기', '🌾', '밭을 쉬지 않게 번갈아 심습니다.', { 'boost:food': 45 }, 16, ['windmills'], { wood: 1000000, stone: 700000, gold: 320000 }, 30 * HOUR),
  study('renaissance', 'banking', '은행', '🏦', '돈을 맡아 불리고 먼 도시까지 어음으로 보냅니다.', { 'boost:gold': 50 }, 16, ['guilds'], { food: 850000, gold: 450000 }, 30 * HOUR),
  study('renaissance', 'perspective', '원근법과 돔', '🎨', '그림과 계산으로 먼저 짓고 나서 쌓아 올립니다.', { buildSpeed: 35 }, 16, ['gothic'], { wood: 700000, stone: 1100000, gold: 380000 }, 36 * HOUR),
  study('renaissance', 'printing', '인쇄술', '📖', '같은 책을 하루에 수백 권씩 찍습니다.', { researchSpeed: 35 }, 16, ['university'], { wood: 550000, gold: 280000 }, 18 * HOUR),
  study('renaissance', 'pumps', '갱도 배수', '⛲', '톱니바퀴 펌프로 깊은 갱도의 물을 퍼냅니다.', { 'boost:metal': 45, 'boost:stone': 25 }, 17, ['blast-furnace'], { wood: 900000, stone: 900000, gold: 380000 }, 40 * HOUR),
  study('renaissance', 'standing-drill', '제식 훈련', '🥁', '북소리에 맞춰 장전하고 쏘고 물러섭니다.', { trainSpeed: 40 }, 17, ['chivalry'], { food: 1200000, gold: 550000, metal: 550000 }, 42 * HOUR),
  ...drills('front-attack', '보병 무기', '⚔️', '앞줄 병종의 무기를 벼립니다.', 'front:attack', 'food'),
  ...drills('front-defense', '보병 갑옷', '🛡️', '앞줄 병종의 방패와 갑옷을 두껍게 합니다.', 'front:defense', 'wood'),
  ...drills('back-attack', '원거리 무기', '🏹', '뒷줄 병종의 활과 돌을 다듬습니다.', 'back:attack', 'wood'),
  ...drills('back-defense', '원거리 보호구', '🧥', '뒷줄 병종에게 가벼운 갑옷을 입힙니다.', 'back:defense', 'food'),
];

/** 종족마다 두 단계씩 있는 연구. 다른 종족의 것은 연구가 빠른 성에서 배운다. 열 종족의 것을 다 배워도 넘치지 않게 작게 둔다 */
const lore = (raceId: string, name: string, icon: string, about: string, first: Amounts, second: Amounts): TechDef[] => [
  { ...study('primitive', `lore-${raceId}-1`, `${name} 1단계`, icon, about, first, 3, [], { food: 800, wood: 800, gold: 400 }, 30 * MIN), raceId },
  { ...study('bronze', `lore-${raceId}-2`, `${name} 2단계`, icon, about, second, 6, [`lore-${raceId}-1`], { food: 6000, wood: 6000, gold: 3000, metal: 1500 }, 3 * HOUR), raceId },
];
techs.push(
  ...lore('human', '인간의 규율', '📐', '일을 나누고 순서를 지킵니다.', { buildSpeed: 8 }, { researchSpeed: 10 }),
  ...lore('elf', '엘프의 활', '🏹', '바람을 읽고 활을 당깁니다.', { 'back:attack': 5 }, { 'back:attack': 5, 'boost:wood': 10 }),
  ...lore('darkelf', '다크 엘프의 밤길', '🌘', '어둠 속에서도 길을 잃지 않습니다.', { marchSpeed: 8 }, { attack: 4 }),
  ...lore('dwarf', '드워프의 갱도', '⛏️', '바위의 결을 따라 팝니다.', { 'boost:stone': 10 }, { 'boost:metal': 10, cityDefense: 5 }),
  ...lore('orc', '오크의 함성', '👹', '함성으로 겁을 몰아냅니다.', { trainSpeed: 10 }, { 'front:attack': 8 }),
  ...lore('beast', '수인족의 발걸음', '🐾', '지치지 않고 달리는 법입니다.', { 'boost:food': 10 }, { marchSpeed: 12 }),
  ...lore('dragon', '드래곤족의 숨결', '🐉', '힘을 한 점에 모읍니다.', { 'front:defense': 5 }, { attack: 5 }),
  ...lore('angel', '천족의 축복', '🕊️', '성벽에 빛을 두릅니다.', { cityDefense: 10 }, { 'boost:gold': 10 }),
  ...lore('demon', '마족의 계약', '😈', '더 많은 병사가 영웅을 따릅니다.', { troopCap: 4 }, { troopCap: 6 }),
  ...lore('undead', '언데드의 의식', '💀', '쓰러진 병사를 다시 부릅니다.', { revive: 4 }, { revive: 6 }),
);

/** 종족마다의 병종 이름(UNIT_IDS의 순서)과, 시대마다 하나씩 있는 대표 병종. 병종의 능력치는 모든 종족이 같고 대표 병종만 STAR%만큼 세다 */
const STAR = 10;
const TROOPS: Record<string, [names: string, stars: string]> = {
  human: ['곤봉 민병, 투석 민병, 왕국 창병, 왕국 궁병, 왕국 전차, 공성추, 왕국 검사, 장궁병, 왕국 기사, 투석기, 제국 군단병, 제국 궁병, 철갑 기사, 제국 발리스타, 그리폰 기사, 태엽 매, 왕국 도끼창병, 왕국 석궁병, 사자 문장 기사, 왕국 트레뷰셋, 왕실 그리폰 기사, 강철 송골매, 왕국 장창병, 왕국 화승총병, 사자 총기병, 왕국 대포, 그리폰 총기병, 화약 송골매', 'clubman bronze-spearman light-cavalry heavy-cavalry knight reiter'],
  elf: ['숲 파수병, 숲 투석꾼, 잎새 창병, 숲 궁수, 사슴 전차, 고목 공성추, 달빛 검사, 은빛 명궁, 사슴 기병, 뿌리 투석기, 은엽 수호병, 은빛 정예 궁수, 은뿔 사슴 기병, 달빛 발리스타, 페가수스 기사, 수정 나비, 은엽 도끼창병, 은빛 석궁수, 은뿔 성기사, 달빛 트레뷰셋, 은빛 페가수스 성기사, 달빛 잠자리, 은엽 장창병, 달빛 화승총병, 은뿔 총기병, 달빛 대포, 페가수스 총기병, 화약 잠자리', 'slinger bronze-archer longbowman elite-archer crossbowman arquebusier'],
  darkelf: ['동굴 파수병, 독돌 투척병, 그림자 창병, 밤의 궁수, 거미 전차, 흑요석 공성추, 그림자 검객, 독화살 저격수, 밤그늘 기병, 독안개 투석기, 흑요석 군단병, 그림자 정예 사수, 흑표 중기병, 맹독 발리스타, 박쥐 기사, 흑요석 나방, 흑요석 도끼창병, 독침 석궁수, 흑표 기사, 거미줄 트레뷰셋, 심야 박쥐 기사, 맹독 나방, 흑요석 장창병, 맹독 화승총병, 흑표 총기병, 거미 대포, 박쥐 총기병, 화약 나방', 'slinger bronze-archer light-cavalry heavy-cavalry knight reiter'],
  dwarf: ['망치 광부, 돌팔매 광부, 방패 창병, 산악 사수, 산양 전차, 굴착 공성추, 강철 방패병, 강철 쇠뇌병, 산양 기병, 룬 투석기, 화강암 군단병, 룬 정예 사수, 철갑 산양 기병, 룬 발리스타, 증기 비행병, 룬 벌새, 룬 도끼창병, 룬 석궁수, 산양 기사, 바위 트레뷰셋, 룬 수리 기사, 룬 부엉이, 룬 장창병, 룬 화승총병, 산양 총기병, 용광로 대포, 수리 총기병, 화약 부엉이', 'clubman ram catapult ballista trebuchet cannon'],
  orc: ['뼈몽둥이 전사, 바위 투척꾼, 붉은 창 전사, 큰활 사냥꾼, 멧돼지 전차, 해골 공성추, 대도 광전사, 거궁 전사, 멧돼지 기병, 바위 투석기, 철가죽 군단병, 피의 정예 궁병, 철갑 멧돼지 기병, 엄니 발리스타, 와이번 약탈자, 톱날 독수리, 피의 도끼창 전사, 엄니 석궁수, 철갑 멧돼지 기사, 해골 트레뷰셋, 철갑 와이번 기사, 강철 독수리, 피의 장창 전사, 엄니 화승총병, 멧돼지 총기병, 해골 대포, 와이번 총기병, 화약 독수리', 'clubman chariot iron-swordsman legionary halberdier pikeman'],
  beast: ['발톱 전사, 돌팔매 사냥꾼, 송곳니 창병, 매눈 사냥꾼, 늑대 전차, 코뿔소 공성추, 사자 검사, 매깃 명궁, 늑대 기병, 코끼리 투석기, 황금갈기 군단병, 독수리눈 정예 궁병, 철갑 늑대 기병, 상아 발리스타, 큰수리 기수, 상아 솔개, 황금갈기 도끼창병, 독수리눈 석궁수, 은빛 늑대 기사, 상아 트레뷰셋, 은빛 큰수리 기사, 황금 솔개, 황금갈기 장창병, 독수리눈 화승총병, 은빛 늑대 총기병, 코끼리 대포, 큰수리 총기병, 화약 솔개', 'clubman chariot light-cavalry heavy-cavalry knight reiter'],
  dragon: ['비늘 전사, 불돌 투척병, 용아 창병, 화염 궁수, 도마뱀 전차, 용머리 공성추, 용비늘 검사, 용염 명궁, 비룡 기병, 용암 투석기, 용린 군단병, 화염 정예 궁수, 철갑 비룡 기병, 용염 발리스타, 폭룡 기사, 용염 잠자리, 용린 도끼창병, 화염 석궁수, 비룡 기사, 용암 트레뷰셋, 폭룡 근위 기사, 용암 비룡, 용린 장창병, 화염 화승총병, 비룡 총기병, 용머리 대포, 폭룡 총기병, 화약 비룡', 'slinger bronze-spearman catapult ballista trebuchet cannon'],
  angel: ['빛의 수호병, 빛돌 투척병, 은총의 창병, 깃털 궁수, 천마 전차, 빛의 공성추, 성광 검사, 심판의 명궁, 천마 기병, 별빛 투석기, 성전 군단병, 빛날개 정예 궁수, 성광 천마 기병, 심판의 발리스타, 천공 성기사, 별빛 비둘기, 성전 도끼창병, 빛날개 석궁수, 성광 천마 기사, 성당 트레뷰셋, 성광 날개 기사, 성광 비둘기, 성전 장창병, 빛날개 화승총병, 천마 총기병, 성당 대포, 성광 날개 총사, 화약 비둘기', 'clubman bronze-spearman longbowman elite-archer crossbowman arquebusier'],
  demon: ['뿔몽둥이 전사, 불씨 투척병, 지옥 창병, 저주 궁수, 지옥마 전차, 지옥문 공성추, 마검사, 업화 명궁, 악몽 기병, 업화 투석기, 지옥 군단병, 업화 정예 궁수, 철갑 악몽 기병, 심연 발리스타, 지옥 날개병, 불꽃 말벌, 지옥 도끼창병, 업화 석궁수, 악몽 기사, 지옥문 트레뷰셋, 업화 날개 기사, 업화 박쥐, 지옥 장창병, 업화 화승총병, 악몽 총기병, 지옥문 대포, 업화 날개 총사, 화약 박쥐', 'slinger ram iron-swordsman legionary halberdier pikeman'],
  undead: ['해골 몽둥이병, 해골 투척병, 해골 창병, 망령 궁수, 해골마 전차, 관짝 공성추, 죽음의 기사, 망자 명궁, 유령 기병, 역병 투석기, 망자 군단병, 원혼 정예 궁수, 철갑 유령 기병, 저주 발리스타, 해골룡 기사, 망령 까마귀, 망자 도끼창병, 원혼 석궁수, 유령 기사, 묘지 트레뷰셋, 해골룡 근위 기사, 원혼 까마귀, 망자 장창병, 원혼 화승총병, 유령 총기병, 묘지 대포, 해골룡 총기병, 화약 까마귀', 'clubman bronze-archer iron-swordsman legionary halberdier pikeman'],
};
const UNIT_IDS = ['clubman', 'slinger', 'bronze-spearman', 'bronze-archer', 'chariot', 'ram', 'iron-swordsman', 'longbowman', 'light-cavalry', 'catapult', 'legionary', 'elite-archer', 'heavy-cavalry', 'ballista', 'sky-knight', 'gear-hawk', 'halberdier', 'crossbowman', 'knight', 'trebuchet', 'storm-knight', 'war-hawk', 'pikeman', 'arquebusier', 'reiter', 'cannon', 'sky-dragoon', 'powder-hawk'];
// 이름과 수치는 임시다. 자기 종족의 병종과 영웅을 함께 쓸 때의 전투력이 평균의 ±7%를 넘지 않게 맞췄다. 바꾸면 node tools/balance.ts로 잰다
const effects = (list: Amounts) => Object.entries(list).map(([stat, value]) => ({ stat, value }));
const race = (id: string, name: string, icon: string, about: string, more: Amounts, classes: string[]): RaceDef => ({ sun: ['human', 'elf', 'dwarf', 'dragon', 'angel'].includes(id) ? 'day' : 'night', id, name, icon, about, effects: [...effects(more), ...TROOPS[id]![1].split(' ').map(u => ({ stat: `unit:${u}`, value: STAR }))], troops: Object.fromEntries(TROOPS[id]![0].split(', ').map((n, i) => [UNIT_IDS[i]!, n])), classes, names: { m: HEROES[id]![0].split(' '), f: HEROES[id]![1].split(' ') } });
const races: RaceDef[] = [
  race('human', '인간', '🧑', '빨리 짓고 빨리 배웁니다. 약점이 없습니다.', { buildSpeed: 20, researchSpeed: 20, attack: 4, defense: 4 }, ['sword', 'spear', 'crossbow', 'mage']),
  race('elf', '엘프', '🧝', '숲을 다루고 활을 잘 쏩니다.', { 'back:attack': 19, 'boost:wood': 25, 'front:defense': -11 }, ['bow', 'blade', 'spear', 'mage']),
  race('darkelf', '다크 엘프', '🌘', '빠르게 다가가 먼저 칩니다.', { marchSpeed: 20, attack: 6, cityDefense: -3 }, ['blade', 'bow', 'crossbow', 'warlock']),
  race('dwarf', '드워프', '⛏️', '돌과 쇠를 잘 캐고 성을 단단히 지킵니다.', { 'boost:stone': 30, 'boost:metal': 25, attack: 5, defense: 5, cityDefense: 9, marchSpeed: -15 }, ['mace', 'axe', 'sword', 'crossbow']),
  race('orc', '오크', '👹', '앞줄이 거세고 병사를 빨리 모읍니다.', { 'front:attack': 32, 'front:defense': 8, trainSpeed: 25, researchSpeed: -15 }, ['axe', 'mace', 'blade', 'warlock']),
  race('beast', '수인족', '🐺', '누구보다 빨리 움직이고 식량을 많이 거둡니다.', { marchSpeed: 40, 'boost:food': 20, attack: 6, cityDefense: -5 }, ['spear', 'axe', 'bow', 'warlock']),
  race('dragon', '드래곤족', '🐉', '강한 힘으로 무너뜨리지만 병사를 모으는 데 오래 걸립니다.', { attack: 8, trainSpeed: -25 }, ['blade', 'mace', 'spear', 'mage']),
  race('angel', '천족', '🕊️', '성을 지키는 데 가장 강하고 순례자가 금화를 가져옵니다.', { cityDefense: 19, defense: 5, 'boost:gold': 15 }, ['sword', 'spear', 'bow', 'mage']),
  race('demon', '마족', '😈', '영웅이 더 많은 병력을 이끌지만 한 명씩은 조금 약합니다.', { troopCap: 15, attack: -6, defense: -5, 'boost:food': -10 }, ['axe', 'sword', 'mage', 'warlock']),
  race('undead', '언데드', '💀', '쓰러진 병사 일부가 다시 일어납니다.', { revive: 25, attack: 4, defense: 4, 'boost:gold': -10 }, ['sword', 'axe', 'crossbow', 'warlock']),
];
/** 능력치 비율은 힘, 민첩, 체력, 마력 순서 */
const job = (id: string, name: string, kind: string, weapon: string, about: string, [str, dex, vit, ene]: [number, number, number, number], attack: ClassDef['attack'], more: Amounts): ClassDef =>
  ({ id, name, kind, weapon, about, stats: { str, dex, vit, ene }, attack, effects: effects(more) });
const classes: ClassDef[] = [
  job('sword', '검사', '근거리', '검', '공격과 방어가 고르고 앞줄을 두루 이끕니다.', [34, 22, 32, 12], { str: 1.15, dex: 0.5 }, { 'front:attack': 6, 'front:defense': 6 }),
  job('spear', '창술사', '근거리', '창', '긴 창으로 앞줄을 버티게 합니다.', [28, 24, 38, 10], { str: 1.05, dex: 0.6 }, { 'front:defense': 14 }),
  job('blade', '도객', '근거리', '도', '빠른 베기로 앞줄의 공격을 끌어올립니다.', [28, 38, 24, 10], { dex: 0.95, str: 0.7 }, { 'front:attack': 14 }),
  job('axe', '광전사', '근거리', '도끼', '방어를 버리고 모두를 거칠게 몰아붙입니다.', [46, 18, 28, 8], { str: 1.2, dex: 0.2 }, { attack: 14, defense: -10 }),
  job('mace', '파쇄자', '근거리', '철퇴', '한 방이 무겁습니다. 앞줄이 강해지지만 몸을 사리지 않습니다.', [44, 10, 38, 8], { str: 1.05 }, { 'front:attack': 18, 'front:defense': -6 }),
  job('bow', '궁수', '원거리', '활', '뒷줄의 화살을 날카롭게 합니다.', [16, 50, 22, 12], { dex: 1.1, str: 0.2 }, { 'back:attack': 7 }),
  job('crossbow', '석궁수', '원거리', '석궁', '뒷줄을 단단하게 지키며 쏩니다.', [24, 40, 26, 10], { dex: 1, str: 0.3 }, { 'back:attack': 6, 'back:defense': 14 }),
  job('mage', '마법사', '마법', '지팡이', '혼자서 큰 피해를 주지만 몸이 약합니다.', [8, 16, 20, 56], { ene: 1.35 }, { attack: 3 }),
  job('warlock', '주술사', '마법', '보주', '쓰러진 병사 일부를 다시 일으킵니다.', [10, 14, 28, 48], { ene: 1.25 }, { revive: 8 }),
];
const grades: GradeDef[] = [
  { name: '일반', points: 40, perLevel: 4, cost: { gold: 150 }, odds: { base: 58, perLevel: -4 } },
  { name: '고급', points: 50, perLevel: 5, cost: { gold: 500 }, odds: { base: 28, perLevel: 0 } },
  { name: '희귀', points: 62, perLevel: 7, cost: { gold: 1800 }, odds: { base: 10, perLevel: 2 } },
  { name: '영웅', points: 76, perLevel: 9, cost: { gold: 6000 }, odds: { base: 3, perLevel: 1 } },
  { name: '전설', points: 92, perLevel: 12, cost: { gold: 18000 }, odds: { base: 0.5, perLevel: 0.2 } },
];

// 옵션의 상한을 먼저 정하고 장비를 만든다. max는 유물 하나, cap은 여섯 부위를 모두 더한 영웅 한 명의 상한이다. 높은 등급일수록 max에 가까워진다
const option = (id: string, name: string, unit: string, max: number, cap: number) => ({ id, name, unit, max, cap });
const options = [
  option('str', '힘', '', 12, 40), option('dex', '민첩', '', 12, 40), option('vit', '체력', '', 12, 40), option('ene', '마력', '', 12, 40),
  option('attack', '부대 공격', '%', 6, 20), option('defense', '부대 방어', '%', 6, 20),
  option('marchSpeed', '행군 속도', '%', 10, 35), option('troopCap', '병력 한도', '%', 4, 12),
  option('xp', '사냥 경험치', '%', 10, 40), option('gold', '사냥 금화', '%', 12, 40),
];
const itemKinds: ItemKindDef[] = [
  ...classes.map(c => ({ id: c.id, name: c.weapon, slot: 'weapon', classId: c.id, attack: 30, defense: 0 })),
  { id: 'helm', name: '투구', slot: 'helm', attack: 0, defense: 14 }, { id: 'armor', name: '갑옷', slot: 'armor', attack: 0, defense: 24 }, { id: 'boots', name: '장화', slot: 'boots', attack: 0, defense: 10 },
  { id: 'ring', name: '반지', slot: 'ring', attack: 12, defense: 0 }, { id: 'amulet', name: '목걸이', slot: 'amulet', attack: 6, defense: 8 },
];
/** 유물은 상점에 나오지 않는다. 상점을 열 때마다 물건이 바뀌므로, 나오면 흔해진다 */
const itemGrades = [
  { name: '일반', power: 25, option: 30, options: 1, price: 100, enhance: 20, shop: { base: 60, perLevel: -4 } },
  { name: '고급', power: 40, option: 45, options: 2, price: 400, enhance: 50, shop: { base: 28, perLevel: 0 } },
  { name: '희귀', power: 55, option: 60, options: 3, price: 1500, enhance: 120, shop: { base: 8, perLevel: 1.5 } },
  { name: '영웅', power: 70, option: 75, options: 4, price: 6000, enhance: 300, shop: { base: 1, perLevel: 0.4 } },
  { name: '전설', power: 85, option: 90, options: 5, price: 25000, enhance: 700, shop: { base: 0.1, perLevel: 0.04 } },
  { name: '유물', power: 100, option: 100, options: 6, price: 100000, enhance: 1500, shop: { base: 0, perLevel: 0 } },
];

const world = firstLand(races.map(r => r.id));
const site = (id: string, name: string, kindId: string, level: number, x: number, y: number): SiteDef => ({ id, name, kindId, level, x: WORLD.x + x, y: WORLD.y + y });
/** 숲과 광산의 레벨 1~20. base: 레벨 1의 분당 생산량. 매장량은 레벨 1이 8시간 반, 20이 18시간 동안 캘 양이다 */
const reserves = (base: number) => Array.from({ length: 20 }, (_, i) => { const perMinute = curve(base, 1.2, i + 1); return { perMinute, reserve: perMinute * 60 * (8 + (i + 1) / 2) }; });

export const CONTENT: Content = {
  version: '20',
  jobs: [
    { id: 'farm', name: '농사', icon: '🌾', about: '식량 생산 +3%', effects: effects({ 'boost:food': 3 }) },
    { id: 'wood', name: '벌목', icon: '🪓', about: '목재 생산 +3%', effects: effects({ 'boost:wood': 3 }) },
    { id: 'dig', name: '채굴', icon: '⛏️', about: '석재와 금속 생산 +3%', effects: effects({ 'boost:stone': 3, 'boost:metal': 3 }) },
    { id: 'trade', name: '장사', icon: '🪙', about: '금화 생산 +3%', effects: effects({ 'boost:gold': 3 }) },
    { id: 'build', name: '공사', icon: '🔨', about: '건설 속도 +2%', effects: effects({ buildSpeed: 2 }) },
    { id: 'study', name: '연구', icon: '📚', about: '연구 속도 +2%', effects: effects({ researchSpeed: 2 }) },
    { id: 'rest', name: '휴식', icon: '💤', about: '행복도 +3', effects: effects({ happy: 3 }) },
  ],
  weathers: [
    { id: 'clear', name: '맑음', icon: '☀️', about: '평온한 날입니다.', weight: 50, effects: [] },
    { id: 'rain', name: '비', icon: '🌧️', about: '곡식이 자라고 활시위가 젖습니다.', weight: 20, effects: effects({ 'boost:food': 10, marchSpeed: -5 }), battle: { back: -5 } },
    { id: 'storm', name: '폭풍', icon: '⛈️', about: '행군과 비행이 어렵습니다.', weight: 8, effects: effects({ 'boost:food': -5, marchSpeed: -15, happy: -4 }), battle: { back: -8, fly: -8 } },
    { id: 'fog', name: '안개', icon: '🌫️', about: '멀리 보이지 않습니다.', weight: 12, effects: effects({ marchSpeed: -10 }), battle: { back: -5 } },
    { id: 'snow', name: '눈', icon: '❄️', about: '길과 밭이 얼어붙습니다.', lands: ['ice', 'snow', 'meadow', 'forest'], weight: 15, effects: effects({ 'boost:food': -10, marchSpeed: -10, happy: -2 }) },
    { id: 'sand', name: '모래바람', icon: '🌪️', about: '모래가 시야를 가립니다.', lands: ['desert', 'canyon'], weight: 15, effects: effects({ marchSpeed: -10 }), battle: { back: -5 } },
    { id: 'rainbow', name: '무지개', icon: '🌈', about: '주민들이 기뻐합니다.', weight: 3, effects: effects({ happy: 6 }) },
  ],
  // 시간은 높은 레벨의 자재 투입과 공군 훈련을 댈 수 있는 빠르기다
  recipes: [
    { id: 'bread', cost: { food: 5 }, time: 1, level: 1, requires: [] },
    { id: 'plank', cost: { wood: 4 }, time: 1, level: 2, requires: [inAge('bronze')] },
    { id: 'brick', cost: { stone: 4 }, time: 1, level: 2, requires: [inAge('bronze')] },
    { id: 'steel', cost: { metal: 4, wood: 1 }, time: 3, level: 3, requires: [inAge('iron')] },
  ],
  rules: {
    weatherSeconds: 3 * 3600, governorKeep: 20, feast: { cost: { bread: 200, gold: 500 }, seconds: 8 * 3600 },
    bandChance: 40, bandMax: 3, bandTown: 6, bandShare: 0.7,
    buildQueue: 3, buildPerAge: 2, refundStarted: 0.5, startPopulation: 80,
    village: VILLAGE,
    researchQueue: 3, trainQueue: 2, slotPrices: { build: [3000, 15000].map(gold => ({ gold })), research: [1000, 3000, 8000, 20000, 45000, 90000, 180000].map(gold => ({ gold })) }, castleLevel: 1, castleAge: 10, retreat: 0.3, captureKeep: 0.5, heroXp: 20, heroMaxLevel: 30, heroRatio: 1.5, faces: 9, heroesPerCity: 5, tavernOffers: 5, tavernSeconds: 4 * 3600, rerollFree: 3, rerollGold: 300, marketSeconds: 6 * 3600, marketSwing: 20, marketFee: 20,
    foreignSpeed: 60, pleaChance: 20, pleaMax: 3, pleaWait: 12 * 3600, pleaSeconds: { hunt: 2 * 3600, avenge: 6 * 3600 }, pleaFavor: { trade: 15, hunt: 20, avenge: 25, ransom: 30 }, pleaRefuse: 5, pleaFail: 10, tradeFavor: 10, tradeSeconds: 1800, proposeFavor: 30, offerFavor: 50, refuseFavor: 30, offerChance: 10, breakFavor: 30, breakChance: 3, fadeSeconds: 4 * 3600, allyMax: 20, leagueMin: 5, leagueShare: 15, leagueAid: 0.3, leagueAidMax: 5, vassalShare: 25, vassalAid: 0.3, vassalAidMax: 3, vassalFavor: 30, siteBack: 3600, siteCells: 40, upkeepCity: 2, upkeepFar: 50, upkeepMax: 30, eventChance: 15, realmHeal: 2 * 3600,
    foeChance: 30, foeMax: 4, foeSeconds: 2 * 3600, foeRaid: 30, foeSite: 30, hunterMax: 8, hunterSend: 4, wildCells: 20, wildLevels: 6, foeTown: 4, foeShare: 0.5, raidLoss: 15, wallBase: 100, wallLevel: 10, wallHit: 40, wallHeal: 5, shieldSeconds: 15 * 60, lossShare: 0.5, captiveChance: 50, woundShare: 0.5, healCost: 0.3, healTime: 0.5, scoutGold: 10, scoutSpeed: 90, scoutSeconds: 2 * 3600, scoutMax: 3,
    realmWars: 2, realmWarChance: 25, realmPactChance: 40, realmPactMax: 60, realmRise: 3, daySeconds: 30 * 60, sunBonus: 16, restFrom: 23, restTo: 7,
    rallyMax: 10, bagMax: 100, shopOffers: 6, sellRate: 0.2, enhanceBonus: 5, enhanceSure: 10, enhanceOdds: [80, 70, 60, 50, 45, 40, 35, 30, 25, 20],
  },
  ages,
  resources: [
    { id: 'food', name: '식량', icon: '🌾', ageId: 'primitive', start: 1600, realm: 600 },
    { id: 'wood', name: '목재', icon: '🪵', ageId: 'primitive', start: 2000, realm: 450 },
    { id: 'stone', name: '석재', icon: '🪨', ageId: 'primitive', start: 1200, realm: 400 },
    { id: 'gold', name: '금화', icon: '🟡', ageId: 'primitive', start: 400, unlimited: true, realm: 200 },
    { id: 'metal', name: '금속', icon: '⛏️', ageId: 'bronze', start: 0, realm: 250 },
    { id: 'ore', name: '강화석', icon: '💎', ageId: 'primitive', start: 0, unlimited: true },
    { id: 'bread', name: '빵', icon: '🍞', ageId: 'primitive', start: 0 },
    { id: 'plank', name: '판자', icon: '🪚', ageId: 'bronze', start: 0 },
    { id: 'brick', name: '벽돌', icon: '🧱', ageId: 'bronze', start: 0 },
    { id: 'steel', name: '강철', icon: '🔩', ageId: 'iron', start: 0 },
  ],
  buildings,
  siteKinds: [
    { id: 'forest', name: '숲', icon: '🌲', resourceId: 'wood', levels: reserves(15) },
    { id: 'quarry', name: '광산', icon: '🪨', resourceId: 'stone', levels: reserves(18), find: { resourceId: 'ore', base: 1, perLevel: 0.5 } },
    { id: 'vein', name: '금속 광산', icon: '⛏️', resourceId: 'metal', levels: reserves(9) },
  ],
  techs,
  // 병종의 수치는 임시다. 센 병종일수록 비싸고 오래 걸린다. 기병은 빠르고, 공성병기는 느리지만 공격이 가장 강하다. 균형은 node tools/war.ts와 tools/hunt.ts로 잰다
  units: [
    { id: 'clubman', name: '곤봉병', icon: '🏏', ageId: 'primitive', buildingId: 'barracks', row: 'front', attack: 2, defense: 25, hp: 12, speed: 30, cost: { food: 20, wood: 5 }, time: 4, population: 1, next: 'bronze-spearman' },
    { id: 'slinger', name: '투석병', icon: '🪨', ageId: 'primitive', buildingId: 'barracks', row: 'back', attack: 5, defense: 0, hp: 5, speed: 36, cost: { food: 15, wood: 5, stone: 10 }, time: 5, population: 1, next: 'bronze-archer' },
    { id: 'bronze-spearman', name: '청동 창병', icon: '🔱', ageId: 'bronze', buildingId: 'barracks', row: 'front', attack: 3, defense: 35, hp: 18, speed: 30, cost: { food: 35, wood: 10, metal: 12 }, time: 7, population: 1, next: 'iron-swordsman' },
    { id: 'bronze-archer', name: '원시 궁병', icon: '🏹', ageId: 'bronze', buildingId: 'archery', row: 'back', attack: 8, defense: 0, hp: 7, speed: 36, cost: { food: 25, wood: 30, metal: 6 }, time: 8, population: 1, next: 'longbowman' },
    { id: 'chariot', name: '전차병', icon: '🛞', ageId: 'bronze', buildingId: 'stable', row: 'front', attack: 5, defense: 20, hp: 17, speed: 60, cost: { food: 50, wood: 40, metal: 15 }, time: 12, population: 1, next: 'light-cavalry' },
    { id: 'ram', name: '공성추', icon: '🪵', ageId: 'bronze', buildingId: 'workshop', row: 'back', attack: 10, defense: 0, hp: 7, speed: 18, cost: { wood: 80, stone: 40, metal: 20 }, time: 18, population: 1, next: 'catapult' },
    { id: 'iron-swordsman', name: '철제 검병', icon: '🗡️', ageId: 'iron', buildingId: 'barracks', row: 'front', attack: 5, defense: 45, hp: 26, speed: 30, cost: { food: 60, wood: 15, metal: 35 }, time: 12, population: 1, next: 'legionary' },
    { id: 'longbowman', name: '장궁병', icon: '🎯', ageId: 'iron', buildingId: 'archery', row: 'back', attack: 13, defense: 0, hp: 10, speed: 36, cost: { food: 45, wood: 60, metal: 18 }, time: 13, population: 1, next: 'elite-archer' },
    { id: 'light-cavalry', name: '경기병', icon: '🐎', ageId: 'iron', buildingId: 'stable', row: 'front', attack: 8, defense: 30, hp: 25, speed: 60, cost: { food: 90, wood: 20, metal: 50 }, time: 20, population: 1, next: 'heavy-cavalry' },
    { id: 'catapult', name: '투석기', icon: '☄️', ageId: 'iron', buildingId: 'workshop', row: 'back', attack: 16, defense: 0, hp: 9, speed: 18, cost: { wood: 120, stone: 90, metal: 45 }, time: 28, population: 1, next: 'ballista' },
    { id: 'legionary', name: '군단병', icon: '🛡️', ageId: 'empire', buildingId: 'barracks', row: 'front', attack: 7, defense: 58, hp: 36, speed: 30, cost: { food: 100, wood: 25, metal: 75 }, time: 20, population: 1, next: 'halberdier' },
    { id: 'elite-archer', name: '정예 궁병', icon: '🏹', ageId: 'empire', buildingId: 'archery', row: 'back', attack: 20, defense: 0, hp: 14, speed: 36, cost: { food: 80, wood: 110, metal: 40 }, time: 21, population: 1, next: 'crossbowman' },
    { id: 'heavy-cavalry', name: '중기병', icon: '🏇', ageId: 'empire', buildingId: 'stable', row: 'front', attack: 12, defense: 40, hp: 35, speed: 54, cost: { food: 150, wood: 35, metal: 110 }, time: 32, population: 1, next: 'knight' },
    { id: 'ballista', name: '발리스타', icon: '🎯', ageId: 'empire', buildingId: 'workshop', row: 'back', attack: 25, defense: 0, hp: 13, speed: 18, cost: { wood: 220, stone: 150, metal: 95 }, time: 45, population: 1, next: 'trebuchet' },
    { id: 'sky-knight', name: '하늘 기사', icon: '🦅', ageId: 'empire', buildingId: 'aerie', row: 'front', fly: true, attack: 12, defense: 40, hp: 35, speed: 90, cost: { food: 150, wood: 35, steel: 28 }, time: 32, population: 1, next: 'storm-knight' },
    { id: 'gear-hawk', name: '태엽 매', icon: '🛸', ageId: 'empire', buildingId: 'aerie', row: 'back', fly: true, attack: 25, defense: 0, hp: 13, speed: 75, cost: { wood: 220, stone: 150, steel: 24 }, time: 45, population: 1, next: 'war-hawk' },
    // 강철이 드는 병종이 많아지므로 석궁병만은 강철 없이 훈련한다
    { id: 'halberdier', name: '도끼창병', icon: '🪓', ageId: 'medieval', buildingId: 'barracks', row: 'front', attack: 10, defense: 66, hp: 50, speed: 30, cost: { food: 165, wood: 40, metal: 85, steel: 10 }, time: 32, population: 1, next: 'pikeman' },
    { id: 'crossbowman', name: '석궁병', icon: '🏹', ageId: 'medieval', buildingId: 'archery', row: 'back', attack: 30, defense: 0, hp: 20, speed: 36, cost: { food: 130, wood: 180, metal: 70 }, time: 33, population: 1, next: 'arquebusier' },
    { id: 'knight', name: '기사', icon: '🏇', ageId: 'medieval', buildingId: 'stable', row: 'front', attack: 17, defense: 50, hp: 49, speed: 54, cost: { food: 250, wood: 60, metal: 115, steel: 16 }, time: 50, population: 1, next: 'reiter' },
    { id: 'trebuchet', name: '트레뷰셋', icon: '☄️', ageId: 'medieval', buildingId: 'workshop', row: 'back', attack: 38, defense: 0, hp: 18, speed: 18, cost: { wood: 360, stone: 250, metal: 100, steel: 14 }, time: 70, population: 1, next: 'cannon' },
    { id: 'storm-knight', name: '천공 기사', icon: '🦅', ageId: 'medieval', buildingId: 'aerie', row: 'front', fly: true, attack: 17, defense: 50, hp: 49, speed: 90, cost: { food: 250, wood: 60, steel: 44 }, time: 50, population: 1, next: 'sky-dragoon' },
    { id: 'war-hawk', name: '강철 매', icon: '🛸', ageId: 'medieval', buildingId: 'aerie', row: 'back', fly: true, attack: 38, defense: 0, hp: 18, speed: 75, cost: { wood: 360, stone: 250, steel: 38 }, time: 70, population: 1, next: 'powder-hawk' },
    { id: 'pikeman', name: '장창병', icon: '🔱', ageId: 'renaissance', buildingId: 'barracks', row: 'front', attack: 14, defense: 71, hp: 68, speed: 30, cost: { food: 270, wood: 85, metal: 120, steel: 18 }, time: 50, population: 1 },
    { id: 'arquebusier', name: '화승총병', icon: '💥', ageId: 'renaissance', buildingId: 'archery', row: 'back', attack: 44, defense: 0, hp: 28, speed: 36, cost: { food: 210, wood: 260, metal: 125 }, time: 52, population: 1 },
    { id: 'reiter', name: '총기병', icon: '🏇', ageId: 'renaissance', buildingId: 'stable', row: 'front', attack: 24, defense: 57, hp: 68, speed: 54, cost: { food: 410, wood: 100, metal: 170, steel: 28 }, time: 78, population: 1 },
    { id: 'cannon', name: '대포', icon: '💣', ageId: 'renaissance', buildingId: 'workshop', row: 'back', attack: 56, defense: 0, hp: 25, speed: 18, cost: { wood: 560, stone: 400, metal: 190, steel: 26 }, time: 108, population: 1 },
    { id: 'sky-dragoon', name: '천공 총기병', icon: '🦅', ageId: 'renaissance', buildingId: 'aerie', row: 'front', fly: true, attack: 24, defense: 57, hp: 68, speed: 90, cost: { food: 410, wood: 100, steel: 72 }, time: 78, population: 1 },
    { id: 'powder-hawk', name: '화약 매', icon: '🛸', ageId: 'renaissance', buildingId: 'aerie', row: 'back', fly: true, attack: 56, defense: 0, hp: 25, speed: 75, cost: { wood: 560, stone: 400, steel: 64 }, time: 108, population: 1 },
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
  itemKinds,
  itemGrades,
  options,
  bossTitles: BOSS_TITLES,
  events,
  scenarios: [
    {
      id: 'first',
      name: '첫 대륙',
      playerFactionId: 'player',
      factions: [
        { id: 'player', name: '우리 세력', raceId: 'human', ageId: 'primitive' },
      ],
      cities: [
        { id: 'home', name: NAMES[0]!, ownerId: 'player', ageId: 'primitive', ...START, troops: { clubman: 18, slinger: 14 } },
      ],
      sites: [
        site('home-forest', '시냇가 숲', 'forest', 1, 62, 91),
        site('home-quarry', '들판 광산', 'quarry', 1, 16, 59),
        site('middle-forest', '안개 숲', 'forest', 2, 80, 66),
        site('middle-quarry', '언덕 광산', 'quarry', 2, 15, 38),
        site('far-forest', '검은 숲', 'forest', 4, 42, 12),
        site('far-quarry', '절벽 광산', 'quarry', 4, 82, 38),
        site('home-vein', '붉은 금속 광산', 'vein', 1, 36, 64),
        site('far-vein', '검은 금속 광산', 'vein', 3, 60, 14),
        ...world.sites,
      ],
      monsters: world.monsters,
      realms: world.realms,
      world: { ...WORLD, cells: world.cells, waters: WATERS },
    },
  ],
};
