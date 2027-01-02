/* 월드맵: 다른 성, 몬스터, 넓은 땅의 자원지. 정해진 씨앗으로 만들어 언제나 같은 세계가 나온다.
   배포한 뒤에는 이미 있는 대륙의 씨앗, 수, 순서를 바꾸지 않는다. 월드맵을 넓힐 때는 새 대륙을 더한다. 진행 중인 저장에는 저절로 이어진다 */
import { nextRandom } from '../core/battle.ts';
import type { MonsterDef, RealmDef, ScenarioDef, SiteDef, WaterDef } from '../core/content.ts';
import { NAMES } from './names.ts';
import { WATERS } from './waters.ts';

/** 월드맵의 크기와, 시작하는 땅(100 x 100)의 왼쪽 위 */
export const WORLD = { width: 900, height: 700, x: 400, y: 300, size: 100, margin: 10, shore: 40 };

const SPECIES: [art: string, name: string][] = [['slime', '슬라임'], ['wolf', '늑대'], ['boar', '멧돼지'], ['goblin', '고블린'], ['spider', '거미'], ['skeleton', '해골 병사'], ['troll', '서리 트롤'], ['golem', '바위 골렘'], ['salamander', '불도마뱀'], ['minotaur', '미노타우로스'],
  ['shark', '흉터 백상어'], ['kraken', '어린 크라켄'], ['serpent', '호수 물뱀'], ['turtle', '바위등 거북'], ['croc', '갑옷 악어'], ['pike', '송곳니 물고기']];
/** 물에 사는 몬스터: [사는 곳, 수, 종류들] */
const AQUA: [WaterDef['kind'], number, [number, number]][] = [['sea', 50, [10, 11]], ['lake', 80, [12, 13]], ['river', 22, [14, 15]]];
/** 단계마다 [이름, 월드맵에 있는 수, 유물이 나올 확률(%), 다시 나타나는 시간(시간)]. 마지막 하나는 최종 보스 */
const BOSSES: [name: string, count: number, relic: number, hours: number][] = [
  ['산적 두목', 20, 0, 1], ['뼈독수리 여왕', 16, 0, 2], ['늪의 히드라', 12, 1, 3], ['고대 나무 정령', 10, 2, 6], ['황금 전갈왕', 8, 3, 8],
  ['서리 거인', 6, 5, 12], ['흡혈 군주', 4, 7, 24], ['용암 거신', 3, 10, 36], ['폭풍룡', 2, 15, 72], ['종말의 공허룡', 1, 100, 168]];
export const BOSS_TITLES = ['중간 보스', '상급 중간 보스', '정예 중간 보스', '지역 보스', '상급 지역 보스', '정예 지역 보스', '국가 보스', '상급 국가 보스', '월드 보스', '최종 보스'];

const round = (n: number) => { const unit = Math.max(1, 10 ** (Math.floor(Math.log10(n)) - 1)); return Math.round(n / unit) * unit; };
/** 일반 몬스터의 무리 전체의 공격과 체력. 같은 레벨의 영웅이 한도까지 이끌면 병력을 조금 잃고 이긴다(tools/hunt.ts로 잰다) */
const pack = (level: number) => ({ attack: 72 * 1.137 ** (level - 1), hp: 800 * 1.14 ** (level - 1) });
/** 보스의 [공격, 체력]. 단계가 n이면 그 단계에 어울리는 영웅 n명의 연합이 아슬아슬하게 이긴다(tools/hunt.ts fit) */
const BOSS_POWER: [attack: number, hp: number][] = [[150, 12000], [440, 31000], [1200, 85000], [1900, 160000], [3000, 250000], [4600, 420000], [9000, 1000000], [12000, 1500000], [19000, 3400000], [26000, 4400000]];
const oddsAt = (f: number) => [100, 30 * f, 6 * f ** 2, 0.8 * f ** 3, 0.05 * f ** 4, 0].map(n => Math.round(n * 100) / 100);

export function wild(id: string, species: number, level: number, x: number, y: number): MonsterDef {
  const [art, name] = SPECIES[species]!, count = species < 6 || species === 15 ? 6 : 3, { attack, hp } = pack(level);
  return { id, name, art: `m-${art}`, level, boss: 0, count, attack: Math.max(1, Math.round(attack / count)), hp: Math.round(hp / count), xp: 8 + level * 4, gold: 60 + level * 30, spoils: 40 + level * 30, drops: 1, odds: oddsAt(1 + level / 15), relic: 0, respawn: 180 + level * 20, minHeroes: 1, x, y };
}
export function boss(id: string, tier: number, x: number, y: number): MonsterDef {
  const [name, , relic, hours] = BOSSES[tier - 1]!, [attack, hp] = BOSS_POWER[tier - 1]!;
  return { id, name, art: `m-boss${tier}`, level: tier * 3, boss: tier, count: 1, attack, hp, xp: round(60 * 1.75 ** (tier - 1)), gold: round(2000 * 1.9 ** (tier - 1)), spoils: round(600 * 1.8 ** (tier - 1)), drops: Math.ceil((tier + 1) / 2), odds: oddsAt(2 + tier / 2), relic, respawn: hours * 3600, minHeroes: tier === BOSSES.length ? 10 : 1, x, y };
}

interface Land { id: string; seed: number; width: number; height: number; realms: number; wilds: number; bosses: number[]; sites: number; /** 나중에 더한 몬스터의 수. 먼저 놓은 것들의 자리가 바뀌지 않게 맨 나중에 놓는다 */ more: number; veins: number; races: string[]; names: string[]; from: { x: number; y: number }; skip: (x: number, y: number) => boolean }
const CELL = { x: 25, y: 17.5 }; // 이 칸마다 하나씩 놓아 그림이 겹치지 않는다
type Made = Pick<ScenarioDef, 'realms' | 'monsters' | 'sites'> & { cells: { x: number; y: number }[] };
const SPARE = 45; // 시작하는 땅이 옮겨 가며 덮는 칸의 수가 달라도 모자라지 않게 먼 칸을 비워 둔다
/** 대륙 하나. from에서 멀어질수록 센 것이 나온다. ID는 대륙의 이름으로 시작해 다른 대륙과 겹치지 않는다 */
function land({ id, seed, width, height, realms, wilds, bosses, sites, more, veins, races, names, from, skip }: Land): Made {
  let rng = seed;
  const random = () => { const [v, next] = nextRandom(rng); rng = next; return v; };
  const shuffle = <T>(list: T[]) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j]!, list[i]!]; } return list; };
  const cells: { x: number; y: number; far: number }[] = [], all: { x: number; y: number }[] = [];
  for (let row = 0; row < Math.floor(height / CELL.y); row++) for (let col = 0; col < Math.floor(width / CELL.x); col++) {
    const x = Math.round((col + 0.35 + random() * 0.3) * CELL.x), y = Math.round((row + 0.45 + random() * 0.3) * CELL.y);
    all.push({ x, y });
    if (!skip(x, y)) cells.push({ x, y, far: Math.hypot(x - from.x, y - from.y) });
  }
  const near = (list: typeof cells) => list.sort((a, b) => a.far - b.far);
  near(cells).splice(-SPARE);
  const most = Math.max(...cells.map(c => c.far));
  shuffle(cells);
  // 센 보스일수록 먼 곳에 둔다
  const lairs = near(cells.splice(0, bosses.reduce((a, b) => a + b, 0))), tiers = bosses.flatMap((n, i) => Array.from({ length: n }, () => i + 1));
  const level = (c: { far: number }, top: number) => Math.max(1, Math.min(top, Math.round(c.far / most * top + random() * 3 - 1.5)));
  const people = shuffle(Array.from({ length: realms }, (_, i) => races[i % races.length]!)), called = shuffle([...names]);
  const beasts = (n: number, kind: string) => near(cells.splice(0, n)).map((c, i) => { const n = level(c, 30); return wild(`${id}-${kind}${i + 1}`, Math.max(0, Math.min(9, Math.floor((n - 1) / 3.2 + random() * 2 - 1))), n, c.x, c.y); });
  const made: Made = {
    cells: all,
    realms: near(cells.splice(0, realms)).map((c, i): RealmDef => ({ id: `${id}-r${i + 1}`, name: called[i]!, raceId: people[i]!, level: level(c, 18), pace: Math.round((0.7 + random() * 0.7) * 100) / 100, x: c.x, y: c.y })),
    monsters: [
      ...beasts(wilds, 'm'),
      ...lairs.map((c, i) => boss(`${id}-b${i + 1}`, tiers[i]!, c.x, c.y)),
    ],
    sites: near(cells.splice(0, sites)).map((c, i): SiteDef => {
      const n = level(c, 18), forest = i % 2 === 0;
      return { id: `${id}-s${i + 1}`, name: `${called[realms + i]!} ${forest ? '숲' : '광산'}`, kindId: forest ? 'forest' : 'quarry', x: c.x, y: c.y, level: n };
    }),
  };
  made.monsters.push(...beasts(more, 'w'));
  // 금속 광산은 나중에 더했으므로 마지막에 놓는다
  made.sites.push(...near(cells.splice(0, veins)).map((c, i): SiteDef => ({ id: `${id}-v${i + 1}`, name: `${called[realms + sites + i]!} 금속 광산`, kindId: 'vein', x: c.x, y: c.y, level: level(c, 18) })));
  return made;
}

/** 물에 사는 몬스터. 시작하는 땅에서 멀수록 세다. 남는 자리에는 쓰러진 것이 다시 나타난다 */
function swimmers(): MonsterDef[] {
  const c = { x: WORLD.x + WORLD.size / 2, y: WORLD.y + WORLD.size / 2 }, far = (p: WaterDef) => Math.hypot(p.x - c.x, p.y - c.y), out = (p: WaterDef) => p.x < WORLD.x - WORLD.shore || p.x > WORLD.x + WORLD.size + WORLD.shore || p.y < WORLD.y - WORLD.shore || p.y > WORLD.y + WORLD.size + WORLD.shore;
  return AQUA.flatMap(([kind, n, pair]) => {
    const all = WATERS.filter(p => p.kind === kind && out(p)).sort((a, b) => far(a) - far(b)), gap = all.length / n;
    return Array.from({ length: n }, (_, i): MonsterDef => { const p = all[Math.floor(i * gap)]!; return { ...wild(`${kind}-${i + 1}`, pair[i % 2]!, 1 + Math.round(i / (n - 1) * 29), p.x, p.y), water: kind }; });
  });
}

const at = (x: number, y: number) => ({ x: WORLD.x + x, y: WORLD.y + y });
export const START = at(20, 82);
/** 첫 대륙. 가운데의 시작하는 땅은 손으로 놓는다 */
export function firstLand(races: string[]): Made {
  const { margin: m, size } = WORLD, inside = (x: number, y: number) => x > WORLD.x - m && x < WORLD.x + size + m && y > WORLD.y - m && y < WORLD.y + size + m;
  const rest = land({ id: 'l1', seed: 20261231, width: WORLD.width, height: WORLD.height, realms: 500, wilds: 200, bosses: BOSSES.map(b => b[1]), sites: 60, more: 400, veins: 30, races, names: NAMES.slice(3), from: at(size / 2, size / 2), skip: inside });
  const beast = (id: string, species: number, level: number, x: number, y: number) => { const p = at(x, y); return wild(id, species, level, p.x, p.y); };
  return {
    ...rest,
    realms: [{ id: 'middle', name: NAMES[1]!, raceId: 'human', level: 1, pace: 0.7, ...at(44, 50) }, { id: 'far', name: NAMES[2]!, raceId: 'orc', level: 4, pace: 1, ...at(78, 16) }, ...rest.realms],
    monsters: [
      beast('start-m1', 0, 1, 42, 78), beast('start-m2', 1, 2, 62, 74), beast('start-m3', 2, 3, 40, 96), beast('start-m4', 3, 4, 84, 86), beast('start-m5', 4, 5, 18, 20), beast('start-m6', 1, 6, 60, 32),
      (p => boss('start-b1', 1, p.x, p.y))(at(66, 52)), ...rest.monsters, ...swimmers(),
    ],
  };
}
