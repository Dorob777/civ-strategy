/* 마을에서 건물마다 정해진 자리. 화면에 비스듬히 보이는 VILLAGE x VILLAGE 넓이의 땅에서 (0, 0)이 맨 뒤쪽 모서리다.
   종족마다 배치가 다르고(layouts.ts), 같은 종류의 건물은 한데 모여 있다 */
import type { Plot } from '../core/content.ts';
import { LAYOUTS } from './layouts.ts';

export const VILLAGE = 40;
/** 여러 채를 짓는 건물의 자리가 하나씩 열리는 중앙성 레벨 */
const OPENS = [1, 1, 2, 3, 4, 6, 8, 10], MILLS = [1, 2, 4, 6, 8];

type Spot = { x: number; y: number };
const parse = (race: string): Record<string, Spot[]> => Object.fromEntries(Object.entries(LAYOUTS[race] ?? LAYOUTS.human!).map(([id, list]) => [id, list.split(' ').map(p => { const [x, y] = p.split(',').map(Number); return { x: x!, y: y! }; })]));
/** 규칙에서 쓰는 기본 배치. 자리의 수와 열리는 레벨은 모든 종족이 같다 */
export const PLOTS: Record<string, Plot[]> = Object.fromEntries(Object.entries(parse('human')).map(([id, list]) => [id, list.map((p, i) => ({ ...p, town: list.length > 1 ? (id === 'lumber' ? MILLS : OPENS)[i]! : 1 }))]));

/** 함께 모여 있는 건물들 */
const QUARTERS = [['house'], ['farm'], ['lumber'], ['barracks', 'archery', 'stable', 'workshop'], ['market', 'shop', 'tavern', 'warehouse'], ['smithy', 'mine'], ['lab', 'hospital']];
/** roads: 성에서 구역으로, 구역에서 건물 앞으로 가는 길 [x1, y1, x2, y2, 굵기]. yards: 여러 채가 모인 구역의 바닥 [x, y, 화면에서의 가로와 세로 반지름] */
export interface Layout { spots: Record<string, Spot[]>; roads: [number, number, number, number, number][]; yards: [number, number, number, number][] }
const made = new Map<string, Layout>();
/** 이 종족의 마을. turn: 좌우를 뒤집는다 */
export function layout(race: string, turn: boolean, size: (id: string) => number): Layout {
  const key = `${race}${turn}`, old = made.get(key);
  if (old) return old;
  const spots = Object.fromEntries(Object.entries(parse(race)).map(([id, list]) => [id, turn ? list.map(p => ({ x: p.y, y: p.x })) : list]));
  const middle = (id: string) => spots[id]!.map(p => ({ x: p.x + size(id) / 2, y: p.y + size(id) / 2 })), mean = (l: Spot[]) => ({ x: l.reduce((n, p) => n + p.x, 0) / l.length, y: l.reduce((n, p) => n + p.y, 0) / l.length });
  const town = middle('town')[0]!, out: Layout = { spots, roads: [], yards: [] };
  for (const ids of QUARTERS) {
    const all = ids.flatMap(middle), c = mean(all);
    out.roads.push([town.x, town.y, c.x, c.y, 1]);
    if (ids.length > 1) for (const p of all) out.roads.push([c.x, c.y, p.x + 1.9, p.y + 1.9, 0.6]);
    else out.yards.push([c.x, c.y, Math.max(...all.map(p => Math.abs(p.x - p.y - c.x + c.y))) * 24 + 90, Math.max(...all.map(p => Math.abs(p.x + p.y - c.x - c.y))) * 12 + 60]);
  }
  made.set(key, out);
  return out;
}
