/* 마을에서 건물마다 정해진 자리. 화면에 비스듬히 보이는 VILLAGE x VILLAGE 넓이의 땅에서 (0, 0)이 맨 뒤쪽 모서리다.
   종족마다 배치가 다르고(layouts.ts), 같은 종류의 건물은 한데 모여 있다 */
import type { Plot } from '../core/content.ts';
import { LAYOUTS } from './layouts.ts';

export const VILLAGE = 40;
/** 여러 채를 짓는 건물의 자리가 하나씩 열리는 중앙성 레벨 */
const OPENS = [1, 1, 2, 3, 4, 6, 8, 10], MILLS = [1, 2, 4, 6, 8];

type Spot = { x: number; y: number };
/** 2차 베지어 곡선에서 t(0~1)의 자리. b는 곡선을 당기는 점이다 */
export const bezier = (a: [number, number], b: [number, number], c: [number, number], t: number): [number, number] => [0, 1].map(i => (1 - t) ** 2 * a[i]! + 2 * t * (1 - t) * b[i]! + t * t * c[i]!) as [number, number];
const parse = (race: string): Record<string, Spot[]> => Object.fromEntries(Object.entries(LAYOUTS[race] ?? LAYOUTS.human!).map(([id, list]) => [id, list.split(' ').map(p => { const [x, y] = p.split(',').map(Number); return { x: x!, y: y! }; })]));
/** 규칙에서 쓰는 기본 배치. 자리의 수와 열리는 레벨은 모든 종족이 같다 */
export const PLOTS: Record<string, Plot[]> = Object.fromEntries(Object.entries(parse('human')).map(([id, list]) => [id, list.map((p, i) => ({ ...p, town: list.length > 1 ? (id === 'lumber' ? MILLS : OPENS)[i]! : 1 }))]));

/** 함께 모여 있는 건물들 */
const QUARTERS = [['house'], ['farm'], ['lumber'], ['barracks', 'archery', 'stable', 'workshop', 'aerie'], ['market', 'shop', 'tavern', 'warehouse'], ['smithy', 'mine', 'mill'], ['lab', 'hospital']];
/** roads: 성에서 구역으로, 구역에서 건물 앞으로 가는 길 [x1, y1, x2, y2, 굵기]. yards: 여러 채가 모인 구역의 바닥 [x, y, 화면에서의 가로와 세로 반지름]. walls: 모든 자리를 두른 성벽의 여덟 꼭짓점, gate: 앞쪽 성문, river: 성문 앞을 흐르는 강의 가운데 줄(마을 한가운데에서 잰 화면 자리), bridge: 길이 강을 건너는 곳 */
export interface Layout { spots: Record<string, Spot[]>; roads: [number, number, number, number, number][]; yards: [number, number, number, number][]; walls: Spot[]; gate: Spot; river: [number, number][]; bridge: Spot }
const made = new Map<string, Layout>();
/** 이 종족의 마을. turn: 좌우를 뒤집는다 */
export function layout(race: string, turn: boolean, size: (id: string) => number): Layout {
  const key = `${race}${turn}`, old = made.get(key);
  if (old) return old;
  const spots = Object.fromEntries(Object.entries(parse(race)).map(([id, list]) => [id, turn ? list.map(p => ({ x: p.y, y: p.x })) : list]));
  const middle = (id: string) => spots[id]!.map(p => ({ x: p.x + size(id) / 2, y: p.y + size(id) / 2 })), mean = (l: Spot[]) => ({ x: l.reduce((n, p) => n + p.x, 0) / l.length, y: l.reduce((n, p) => n + p.y, 0) / l.length });
  // 앞쪽은 성벽이 건물의 그림에 가려지지 않게 더 떨어져 두른다
  const all = Object.entries(spots).flatMap(([id, list]) => list.map(p => ({ ...p, s: size(id) }))), most = (f: (p: Spot & { s: number }) => number) => Math.max(...all.map(f));
  const x0 = -most(p => -p.x) - 1.2, y0 = -most(p => -p.y) - 1.2, x1 = most(p => p.x + p.s * 1.15) + 4.2, y1 = most(p => p.y + p.s * 1.15) + 4.2;
  const back = Math.max(x0 + y0 + 5, -most(p => -p.x - p.y) - 1.5), front = Math.min(x1 + y1 - 7, most(p => p.x + p.y + p.s * 2) + 7.5), left = Math.max(x0 - y1 + 5, -most(p => p.y + p.s - p.x) - 2), right = Math.min(x1 - y0 - 5, most(p => p.x + p.s - p.y) + 2);
  const walls = [[x0, back - x0], [back - y0, y0], [right + y0, y0], [x1, x1 - right], [x1, front - x1], [front - y1, y1], [left + y1, y1], [x0, x0 - left]].map(([x, y]) => ({ x: x!, y: y! })), gate = mean(walls.slice(4, 6));
  const town = middle('town')[0]!, out: Layout = { spots, roads: [], yards: [], walls, gate, river: [], bridge: { x: gate.x + 5.5, y: gate.y + 4.5 } };
  // 길은 곧지 않고 베지어 곡선으로 휜다. 곡선을 여덟 토막으로 나눠 그린다
  const road = (ax: number, ay: number, bx: number, by: number, wide: number, bend: number) => {
    const at = (t: number) => bezier([ax, ay], [(ax + bx) / 2 - (by - ay) * bend, (ay + by) / 2 + (bx - ax) * bend], [bx, by], t);
    for (let i = 0; i < 8; i++) out.roads.push([...at(i / 8), ...at((i + 1) / 8), wide]);
  };
  road(town.x, town.y, gate.x, gate.y, 1, 0.12); road(gate.x, gate.y, gate.x + 10, gate.y + 10, 1, -0.1);
  // 강: 두 베지어 곡선을 다리에서 부드럽게 잇는다
  const bx = (out.bridge.x - out.bridge.y) * 24, by = (out.bridge.x + out.bridge.y - VILLAGE) * 12, half = (a: [number, number], b: [number, number], c: [number, number]) => Array.from({ length: 12 }, (_, i) => bezier(a, b, c, i / 12));
  out.river = [[-5000, by - 170], ...half([-1500, by - 170], [bx - 650, by + 78], [bx, by]), ...half([bx, by], [bx + 550, by - 66], [1500, by + 130]), [1500, by + 130], [5000, by + 130]];
  for (const [i, ids] of QUARTERS.entries()) {
    const all = ids.flatMap(middle), c = mean(all);
    road(town.x, town.y, c.x, c.y, 1, i % 2 ? 0.22 : -0.22);
    if (ids.length > 1) all.forEach((p, n) => road(c.x, c.y, p.x + 1.9, p.y + 1.9, 0.6, n % 2 ? 0.2 : -0.2));
    else out.yards.push([c.x, c.y, Math.max(...all.map(p => Math.abs(p.x - p.y - c.x + c.y))) * 24 + 90, Math.max(...all.map(p => Math.abs(p.x + p.y - c.x - c.y))) * 12 + 60]);
  }
  made.set(key, out);
  return out;
}
