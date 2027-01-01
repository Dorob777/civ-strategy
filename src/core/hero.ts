/* 영웅: 능력치, 성장, 전투력, 선술집에 오는 영웅. 상태를 바꾸지 않고 결과만 돌려준다 */
import { nextRandom } from './battle.ts';
import { STATS, type Amounts, type ClassDef, type Content, type Growth, type RoleDef, type RoleStat, type Stat } from './content.ts';

/** 선술집에 와 있는 영웅. grade: 1~5. face: 얼굴 그림의 번호. 이름과 따로 뽑는다. base: 레벨 1의 능력치 */
export interface Recruit { id: string; raceId: string; sex: 'm' | 'f'; name: string; face: number; roleId: string; classId: string; grade: number; base: Record<Stat, number>; level: number; xp: number }
/** cityId가 null이면 부대를 이끌고 있다 */
export interface HeroState extends Recruit { ownerId: string; cityId: string | null }

export const roleOf = (content: Content, h: Recruit): RoleDef => content.roles.find(r => r.id === h.roleId)!;
export const classOf = (content: Content, h: Recruit): ClassDef => content.classes.find(c => c.id === h.classId)!;
export const gradeOf = (content: Content, h: Recruit) => content.grades[h.grade - 1]!;
const grown = (g: Growth | undefined, level: number) => g ? g.base + g.perLevel * (level - 1) : 0;
/** 유형이 주는 효과(%) */
export const roleStat = (content: Content, h: Recruit, stat: RoleStat): number => grown(roleOf(content, h).effects[stat], h.level);
export const baseCap = (content: Content, h: Recruit): number => grown(roleOf(content, h).troopCap, h.level);

/** 레벨마다 등급의 점수를 직업의 비율대로 나눠 올린다. 1점씩 가장 모자란 곳에 주므로 합이 정확하고 레벨이 올라 줄어드는 능력치가 없다 */
/** gear: 입은 장비의 합(item.ts의 gearSum) */
export function heroStats(content: Content, h: Recruit, gear: Amounts = {}): Record<Stat, number> {
  const { stats } = classOf(content, h), points = gradeOf(content, h).perLevel * (h.level - 1);
  const now = { ...h.base };
  for (let n = 1; n <= points; n++) {
    const short = (s: Stat) => stats[s] * n / 100 - (now[s] - h.base[s]);
    now[STATS.reduce((a, b) => short(b) > short(a) ? b : a)]++;
  }
  for (const s of STATS) now[s] += gear[s] ?? 0;
  return now;
}
/** 영웅 혼자의 전투력. 공격은 직업이 쓰는 능력치에서, 방어는 체력을 중심으로 나온다 */
export function heroPower(content: Content, h: Recruit, gear: Amounts = {}): { attack: number; defense: number } {
  const s = heroStats(content, h, gear), use = classOf(content, h).attack;
  const attack = STATS.reduce((n, k) => n + s[k] * (use[k] ?? 0), gear['power:attack'] ?? 0), defense = (gear['power:defense'] ?? 0) + s.vit + s.dex * 0.3 + s.str * 0.2;
  return { attack: Math.floor(attack * (100 + roleStat(content, h, 'attack')) / 100), defense: Math.floor(defense * (100 + roleStat(content, h, 'defense')) / 100) };
}

/** 등급마다 나올 비율(합이 100). luck: 선술집의 효과 */
export function gradeOdds(content: Content, luck: number): number[] {
  const weights = content.grades.map(g => Math.max(0, g.odds.base + g.odds.perLevel * luck)), sum = weights.reduce((a, b) => a + b, 0);
  return weights.map(w => w / sum * 100);
}

/** 새 게임을 함께 시작하는 공격형과 재정형 영웅. 능력치를 흔들지 않아 종족마다 늘 같다 */
export function startHeroes(content: Content, raceId: string): Recruit[] {
  const race = content.races.find(r => r.id === raceId)!, grade = 2;
  const make = (roleId: string, classId: string, sex: 'm' | 'f'): Recruit => {
    const { stats } = content.classes.find(c => c.id === classId)!;
    const base = Object.fromEntries(STATS.map(s => [s, Math.round(content.grades[grade - 1]!.points * stats[s] / 100)])) as Record<Stat, number>;
    return { id: `${raceId}-${roleId}`, raceId, sex, name: race.names[sex][0]!, face: 0, roleId, classId, grade, base, level: 1, xp: 0 };
  };
  return [make('attack', race.classes[0]!, 'm'), make('finance', race.classes.at(-1)!, 'f')];
}

/** 선술집에 온 영웅 한 명. 같은 유형과 직업이어도 능력치가 다르다. taken: 이름과 얼굴이 되도록 겹치지 않게 할 영웅들. like: 정해진 모습 */
export function recruit(content: Content, raceId: string, luck: number, id: string, taken: Pick<Recruit, 'raceId' | 'sex' | 'name' | 'face'>[], rng: number, like: Partial<Pick<Recruit, 'name' | 'sex' | 'classId' | 'level' | 'face'>> = {}): [Recruit, rng: number] {
  const random = () => { const [v, next] = nextRandom(rng); rng = next; return v; };
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)]!;
  const race = content.races.find(r => r.id === raceId)!;
  let roll = random() * 100;
  const odds = gradeOdds(content, luck);
  let grade = odds.findIndex(o => (roll -= o) < 0) + 1;
  if (!grade) grade = 1; // 소수의 오차로 끝까지 남은 경우
  const sex = like.sex ?? pick(['m', 'f'] as const), roleId = pick(content.roles).id, classId = like.classId ?? pick(race.classes);
  const { stats } = content.classes.find(c => c.id === classId)!;
  // 총점은 등급의 ±10%, 능력치마다 직업의 비율에서 ±25% 흔든다
  const shares = STATS.map(s => stats[s] * (0.75 + random() * 0.5)), sum = shares.reduce((a, b) => a + b, 0);
  const points = content.grades[grade - 1]!.points * (0.9 + random() * 0.2);
  const base = Object.fromEntries(STATS.map((s, i) => [s, Math.max(1, Math.round(points * shares[i]! / sum))])) as Record<Stat, number>;
  const names = race.names[sex], free = names.filter(n => !taken.some(h => h.name === n));
  const faces = Array.from({ length: content.rules.faces }, (_, i) => i), fresh = faces.filter(i => !taken.some(h => h.raceId === raceId && h.sex === sex && h.face === i));
  return [{ id, raceId, sex, name: like.name ?? pick(free.length ? free : names), face: like.face ?? pick(fresh.length ? fresh : faces), roleId, classId, grade, base, level: like.level ?? 1, xp: 0 }, rng];
}
