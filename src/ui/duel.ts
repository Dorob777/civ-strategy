/* 전투 장면의 싸움 순서. 승패는 이미 정해져 있고, 어떻게 싸웠는지만 전투마다 다르게 꾸민다 */
export type Move = 'hit' | 'block' | 'dodge' | 'combo';
/** side가 공격한다. span초 동안이고, last는 승부를 가르는 마지막 공격이다 */
export interface Beat { from: number; span: number; side: 0 | 1; move: Move; last: boolean }

export const CLASH = 3.1, FINISH = 12.6, LAST = 16; // 초: 맞붙음, 마지막 공격, 끝
const SPAN: Record<Move, number> = { hit: 1, block: 0.9, dodge: 0.95, combo: 1.45 };
/** 공격이 닿는 때(공격 시간에서의 비율) */
export const contacts = (b: Beat): number[] => b.move === 'combo' ? [0.3, 0.58] : [0.42];

export function duel(seed: number, won: boolean): Beat[] {
  let x = seed * 7919 + 13;
  const roll = () => (x = (x * 16807 + 11) % 2147483647) / 2147483647, list: Beat[] = [], ends: 0 | 1 = won ? 0 : 1;
  let side: 0 | 1 = roll() < 0.5 ? 0 : 1, at = 0, before: Move | null = null;
  while (at < FINISH - CLASH - 0.5) {
    const moves = (['hit', 'block', 'dodge', 'combo'] as const).filter(m => m !== before), move = moves[Math.floor(roll() * moves.length)]!;
    list.push({ from: at, span: SPAN[move], side, move, last: false });
    at += SPAN[move]; before = move;
    side = side ? 0 : 1; // 막거나 피하거나 맞은 쪽이 되받아친다
  }
  const k = (FINISH - CLASH) / at; // 마지막 공격의 때에 꼭 맞춘다
  return [...list.map(b => ({ ...b, from: CLASH + b.from * k, span: b.span * k })), { from: FINISH, span: 1.7, side: ends, move: 'hit', last: true }];
}
