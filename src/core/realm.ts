/* 월드맵의 다른 성. 수백 개라서 하나하나 돌리지 않고, 지난 시간으로 지금의 모습을 계산한다. 점령하면 진짜 도시가 된다(sim.ts의 found) */
import type { Amounts, Content, RealmDef } from './content.ts';
import type { GameState } from './sim.ts';

/** 플레이어와 얽힌 성만 저장한다. favor: 친밀도 0~100. ally: 동맹인지. word: 상대가 먼저 건넨 말(offer: 동맹 제안, broke: 동맹을 깼다는 소식). 답하면 null.
    giftAt: 다음에 무역할 수 있는 시각. hurt: 싸워서 줄어든 병력과, 조금씩 늘어 다시 가득 차는 시각.
    vassal: 내 속국인지. 동맹과 함께일 수 없다. why: 친밀도가 바뀐 까닭, 최근 것이 앞 */
export interface RealmState { name: string | null; favor: number; ally: boolean; word: 'offer' | 'broke' | null; giftAt: number; hurt: { troops: Amounts; until: number } | null; vassal: boolean; why: { tick: number; kind: Why; by: number }[] }
/** plea: 부탁을 들어줌. late: 맡은 부탁을 못 해냄. refuse: 부탁을 거절함. attack: 공격함. jilt: 동맹 제안이 거절됨. break: 내가 동맹을 깸. captive: 포로를 돌려주지 않음. fade: 시간이 지남. vassal: 속국이 됨. event: 돌발 사건 */
export const WHYS = ['trade', 'plea', 'late', 'refuse', 'attack', 'jilt', 'break', 'captive', 'fade', 'vassal', 'event'] as const;
export type Why = typeof WHYS[number];
const WHY_MAX = 6;
/** 친밀도를 이 값으로 바꾸고 까닭을 적는다. 같은 까닭이 이어지면 합친다 */
export function mood(state: GameState, id: string, kind: Why, favor: number): RealmState {
  const r = state.realms[id] = realmState(state, id), to = Math.max(0, Math.min(100, favor)), by = to - r.favor, last = r.why[0];
  r.favor = to;
  if (by && last?.kind === kind) Object.assign(last, { tick: state.tick, by: last.by + by });
  else if (by) r.why = [{ tick: state.tick, kind, by }, ...r.why].slice(0, WHY_MAX);
  return r;
}

/** 다른 성끼리 벌인 일. lords: 점령된 성 → 차지한 성. rise: 점령해서 오른 레벨. pacts: 서로 맺은 동맹, 오래된 것이 앞. news: 최근 소식이 앞 */
export interface WorldState { lords: Record<string, string>; rise: Record<string, number>; pacts: [string, string][]; news: News[] }
/** take: a가 b를 점령했다. raid: a가 b를 이겨 약탈했다. pact: a와 b가 동맹을 맺었다. hunt: a가 몬스터 b를 잡았다 */
export interface News { tick: number; kind: 'take' | 'raid' | 'pact' | 'hunt'; a: string; b: string }
export const freshWorld = (): WorldState => ({ lords: {}, rise: {}, pacts: [], news: [] });
/** 이 성과 동맹으로 이어진 성들. 자신은 뺀다 */
export function bloc(state: GameState, id: string): string[] {
  const seen = [id];
  for (const x of seen) for (const p of state.world.pacts) if (p.includes(x)) for (const y of p) if (!seen.includes(y)) seen.push(y);
  return seen.slice(1);
}

export const REALM_MAX = 50;
/** 시간이 갈수록 천천히 오른다. pace가 1이면 하루에 2, 나흘에 4, 열엿새에 8 */
export const realmLevel = (state: GameState, def: RealmDef): number => Math.min(REALM_MAX, def.level + Math.floor(def.pace * Math.sqrt(state.tick / 21600)) + (Object.hasOwn(state.world.rise, def.id) ? state.world.rise[def.id]! : 0));
export const realmState = (state: Pick<GameState, 'realms'>, id: string): RealmState => Object.hasOwn(state.realms, id) ? state.realms[id]! : { name: null, favor: 0, ally: false, word: null, giftAt: 0, hurt: null, vassal: false, why: [] };
/** 레벨에 맞는 시대. 10마다 하나씩 오른다 */
export const realmAge = (content: Content, level: number): string => { const ages = content.ages.toSorted((a, b) => a.order - b.order); return ages[Math.min(ages.length - 1, Math.floor((level - 1) / 10))]!.id; };

/** 지금 성을 지키는 병력 */
export function realmTroops(state: GameState, content: Content, def: RealmDef): Amounts {
  const { hurt } = realmState(state, def.id);
  const level = realmLevel(state, def), total = 14 + 12 * level, units = content.units.filter(u => u.ageId === realmAge(content, level));
  const front = units.find(u => u.row === 'front')!, back = units.find(u => u.row === 'back')!, n = Math.round(total * 0.6);
  const part = hurt ? Math.max(0, Math.min(1, 1 - (hurt.until - state.tick) / Math.max(1, content.rules.realmHeal))) : 1, now = (id: string, full: number) => { const left = Math.min(full, hurt?.troops[id] ?? 0); return part === 1 ? full : left + Math.floor((full - left) * part); };
  return { [front.id]: now(front.id, n), [back.id]: now(back.id, total - n) };
}
/** 그 성을 지키는 이름 없는 장수의 전투력 */
export const realmHero = (level: number) => ({ attack: 6 * (level - 1), defense: 5 * (level - 1) });
/** 그 성이 한 시간에 버는 자원 */
export function realmIncome(state: GameState, content: Content, def: RealmDef): Amounts {
  const level = realmLevel(state, def), order = (id: string) => content.ages.find(a => a.id === id)!.order, now = order(realmAge(content, level));
  return Object.fromEntries(content.resources.filter(r => r.realm && order(r.ageId) <= now).map(r => [r.id, Math.floor(r.realm! * 1.08 ** (level - 1))]));
}
