/* 게임 자료. 이름과 도시 배치는 모두 임시다(결정 필요 D3, D12, D17). ID는 배포한 뒤에 바꾸거나 지우지 않는다.
   성장 속도는 node tools/pace.ts로 잰다 */
import type { Amounts, BuildingDef, Content, Requirement } from '../core/content.ts';

const LEVELS = 10;
/** base에서 레벨마다 growth배. 읽기 쉽게 앞 두 자리만 남긴다 */
const curve = (base: number, growth: number, n: number) => {
  const v = base * growth ** (n - 1);
  const unit = Math.max(1, 10 ** (Math.floor(Math.log10(v)) - 1));
  return Math.round(v / unit) * unit;
};
const need = (id: string, level: number): Requirement[] => level > 0 ? [{ type: 'building', id, level }] : [];

/** 비용과 시간의 증가율은 모든 건물이 같다. 그래야 한 건물만 앞서거나 뒤처지지 않는다 */
function building(id: string, name: string, icon: string, startLevel: number, about: string,
  cost: Amounts, time: number, effects: (n: number) => Amounts, requires: (n: number) => Requirement[]): BuildingDef {
  return {
    id, name, icon, about, startLevel,
    levels: Array.from({ length: LEVELS }, (_, i) => ({
      cost: Object.fromEntries(Object.entries(cost).map(([r, base]) => [r, curve(base, 1.8, i + 1)])),
      time: curve(time, 2.1, i + 1),
      requires: requires(i + 1),
      effects: Object.entries(effects(i + 1)).map(([stat, value]) => ({ stat, value })),
    })),
  };
}
const people = (n: number) => curve(80, 1.4, n);
const output = (n: number) => curve(500, 1.45, n);
const afterTown = (n: number) => need('town', n - 1);

const buildings: BuildingDef[] = [
  building('town', '중앙성', '🏰', 1, '도시의 중심입니다. 레벨이 오르면 다른 건물을 더 높이 올릴 수 있고 건설이 빨라집니다.',
    { wood: 90, stone: 60, food: 60 }, 45, n => ({ store: 2500, buildSpeed: 5 * n, 'produce:gold': curve(60, 1.4, n) }),
    n => n < 2 ? [] : [...need('house', n - 1), ...need('warehouse', n - 2), ...need('lumber', n - 1), { type: 'population', min: Math.floor(people(n - 1) * 0.8) }]),
  building('house', '민가', '🛖', 1, '주민이 사는 곳입니다. 인구 한도가 늘고 주민이 더 빨리 모입니다.',
    { wood: 60, food: 50 }, 25, n => ({ popCap: people(n), popGrow: people(n) }), afterTown),
  building('farm', '농장', '🌾', 1, '식량을 생산합니다.', { wood: 60, gold: 15 }, 25, n => ({ 'produce:food': output(n) }), afterTown),
  building('lumber', '제재소', '🪵', 1, '목재를 생산합니다.', { food: 50, stone: 30 }, 25, n => ({ 'produce:wood': output(n) }), afterTown),
  building('quarry', '채석장', '🪨', 0, '석재를 생산합니다.', { wood: 60, food: 30 }, 30, n => ({ 'produce:stone': output(n) }), afterTown),
  building('market', '시장', '🪙', 0, '장사로 금화를 벌어들입니다.', { wood: 50, stone: 40 }, 35, n => ({ 'produce:gold': curve(200, 1.45, n) }), n => need('town', Math.max(2, n - 1))),
  building('warehouse', '창고', '📦', 0, '자원을 더 많이 보관합니다. 가득 찬 자원은 더 쌓이지 않습니다.', { wood: 70, stone: 40 }, 30, n => ({ store: curve(1500, 1.6, n) }), afterTown),
  building('mine', '광산', '⛏️', 0, '금속을 캡니다. 청동기 시대부터 지을 수 있습니다.', { wood: 200, stone: 150, gold: 80 }, 75, n => ({ 'produce:metal': curve(250, 1.45, n) }),
    n => [{ type: 'age', id: 'bronze' }, ...need('town', Math.max(4, n - 1))]),
];

export const CONTENT: Content = {
  version: '3',
  rules: {
    buildQueue: 3, refundStarted: 0.5, closedSeconds: 8 * 3600, startPopulation: 80,
    trainQueue: 2, cityDefense: 25, retreat: 0.3, captureKeep: 0.5, heroXp: 20, heroMaxLevel: 30,
  },
  ages: [
    { id: 'primitive', order: 10, name: '원시' },
    { id: 'bronze', order: 20, name: '청동기' },
    { id: 'iron', order: 30, name: '철기' },
  ],
  resources: [
    { id: 'food', name: '식량', icon: '🌾', ageId: 'primitive', start: 1600 },
    { id: 'wood', name: '목재', icon: '🪵', ageId: 'primitive', start: 2000 },
    { id: 'stone', name: '석재', icon: '🪨', ageId: 'primitive', start: 1200 },
    { id: 'gold', name: '금화', icon: '🪙', ageId: 'primitive', start: 400 },
    { id: 'metal', name: '금속', icon: '⛏️', ageId: 'bronze', start: 0 },
  ],
  buildings,
  // 병종과 영웅은 전투 맛보기용 임시 수치다. 균형은 node tools/war.ts로 잰다
  units: [
    { id: 'clubman', name: '곤봉병', icon: '🏏', ageId: 'primitive', row: 'front', attack: 2, defense: 25, hp: 12, speed: 30, cost: { food: 20, wood: 5 }, time: 4, population: 1 },
    { id: 'slinger', name: '투석병', icon: '🪨', ageId: 'primitive', row: 'back', attack: 5, defense: 0, hp: 5, speed: 36, cost: { food: 15, wood: 15 }, time: 5, population: 1 },
  ],
  roles: [
    { id: 'attack', name: '공격형' }, { id: 'defense', name: '방어형' }, { id: 'finance', name: '재정형' }, { id: 'research', name: '연구형' }, { id: 'mobility', name: '기동형' },
  ],
  heroes: [
    { id: 'human-attack', name: '카엘', icon: '⚔️', roleId: 'attack', troopCap: { base: 50, perLevel: 10 }, effects: { attack: { base: 10, perLevel: 4 }, defense: { base: 5, perLevel: 2 } } },
    { id: 'human-finance', name: '미라', icon: '💰', roleId: 'finance', troopCap: { base: 25, perLevel: 4 }, effects: { produce: { base: 10, perLevel: 3 }, defense: { base: 0, perLevel: 1 } } },
  ],
  scenarios: [
    {
      id: 'first',
      name: '첫 대륙',
      playerFactionId: 'player',
      factions: [
        { id: 'player', name: '우리 세력', ageId: 'primitive' },
        { id: 'rival', name: '경쟁 세력', ageId: 'primitive' },
      ],
      cities: [
        { id: 'home', name: '시작의 성', ownerId: 'player', ageId: 'primitive', x: 20, y: 82, troops: { clubman: 18, slinger: 14 } },
        { id: 'middle', name: '가운데 성', ownerId: null, ageId: 'primitive', x: 44, y: 50, troops: { clubman: 18, slinger: 8 } },
        { id: 'far', name: '건너편 성', ownerId: 'rival', ageId: 'primitive', x: 78, y: 16, troops: { clubman: 42, slinger: 20 } },
      ],
      heroes: [{ id: 'human-attack', cityId: 'home' }, { id: 'human-finance', cityId: 'home' }],
    },
  ],
};
