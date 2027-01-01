/* 월드맵의 땅을 꾸미는 규칙: 강이 지나는 길과, 땅마다 서는 나무와 바위의 자리 */
import { bezier } from '../content/village.ts';
import { distance } from './flow.ts';

type Dot = [number, number];
/** 땅마다: 나무와 바위를 빌려 올 종족의 풍경 그림, [그림 번호, 폭(px), 몫]들, 빽빽함, 풀의 양, 언덕의 높이, 안개의 짙기(모두 0~1) */
export const WILDS: Record<string, { race: string; kinds: [number, number, number][]; dense: number; grass: number; lift: number; wet: number }> = {
  snow: { race: 'dwarf', kinds: [[3, 84, 6], [5, 52, 3]], dense: 0.34, grass: 0.1, lift: 1, wet: 0.7 },
  ice: { race: 'dwarf', kinds: [[5, 50, 1]], dense: 0.1, grass: 0.04, lift: 0.5, wet: 0.8 },
  forest: { race: 'elf', kinds: [[3, 86, 7], [5, 50, 2]], dense: 0.55, grass: 0.4, lift: 0.7, wet: 1 },
  meadow: { race: 'human', kinds: [[3, 82, 3], [5, 46, 2]], dense: 0.24, grass: 0.45, lift: 0.55, wet: 0.55 },
  canyon: { race: 'orc', kinds: [[5, 54, 3], [3, 76, 1]], dense: 0.2, grass: 0.14, lift: 1, wet: 0.15 },
  desert: { race: 'beast', kinds: [[5, 50, 3], [3, 78, 1]], dense: 0.12, grass: 0.14, lift: 0.8, wet: 0.08 },
  swamp: { race: 'undead', kinds: [[3, 82, 4], [5, 48, 2], [4, 92, 1]], dense: 0.38, grass: 0.35, lift: 0.15, wet: 1.5 },
  lava: { race: 'demon', kinds: [[3, 76, 2], [5, 50, 3], [4, 92, 1]], dense: 0.22, grass: 0.1, lift: 0.9, wet: 0.4 },
};

const hash = (x: number, y: number, n: number) => { let v = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(n + 3, 1274126177); v = Math.imul(v ^ v >>> 13, 1103515245); return ((v ^ v >>> 16) >>> 0) / 4294967296; };

/** 강의 가운데 줄(px). 세계의 왼쪽에서 오른쪽까지, 성과 몬스터의 자리(spots)를 비켜 가는 가장 편한 길을 골라 베지어 곡선으로 잇는다 */
export function riverLine(spots: Dot[], width: number, height: number): Dot[] {
  const COLS = 46, ROWS = 31, step = width / (COLS - 1), lane = 26, home = (i: number) => height * (0.8 - 0.58 * i / (COLS - 1)) + Math.sin(i * 0.5) * 150, at = (i: number, j: number): Dot => [i * step, home(i) + (j - (ROWS - 1) / 2) * lane];
  const bad = (p: Dot) => spots.reduce((n, s) => { const d = Math.hypot(s[0] - p[0], s[1] + 10 - p[1]); return d < 120 ? n + ((120 - d) / 120) ** 2 * 20 : n; }, 0);
  let cost = Array.from({ length: ROWS }, (_, j) => bad(at(0, j))); const from: number[][] = [];
  for (let i = 1; i < COLS; i++) {
    const next: number[] = [], back: number[] = [];
    for (let j = 0; j < ROWS; j++) {
      let best = Infinity, pick = j; const p = at(i, j);
      for (let q = Math.max(0, j - 5); q <= Math.min(ROWS - 1, j + 5); q++) { const o = at(i - 1, q), c = cost[q]! + ((j - q) / 4) ** 2 + bad([(o[0] + p[0]) / 2, (o[1] + p[1]) / 2]); if (c < best) { best = c; pick = q; } }
      next.push(best + bad(p)); back.push(pick);
    }
    from.push(back); cost = next;
  }
  let j = cost.indexOf(Math.min(...cost)); const nodes: Dot[] = [at(COLS - 1, j)];
  for (let i = COLS - 2; i >= 0; i--) { j = from[i]![j]!; nodes.unshift(at(i, j)); }
  const mid = (a: Dot, b: Dot): Dot => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], out: Dot[] = [[-200, nodes[0]![1]], nodes[0]!];
  for (let i = 1; i < nodes.length - 1; i++) for (let n = 0; n < 5; n++) out.push(bezier(mid(nodes[i - 1]!, nodes[i]!), nodes[i]!, mid(nodes[i]!, nodes[i + 1]!), n / 5));
  return [...out, nodes.at(-1)!, [width + 200, nodes.at(-1)![1]]];
}

export interface Tree { x: number; y: number; land: string; n: number; w: number; flip: boolean }
/** 이 네모(px)에 서는 나무, 바위와 풀(n이 0). 어떻게 나눠 불러도 같은 자리에 같은 것이 선다. 성과 몬스터, 강은 비켜 선다 */
export function groves(x0: number, y0: number, x1: number, y1: number, landAt: (x: number, y: number) => string, spots: Dot[], river: Dot[]): Tree[] {
  const GX = 58, GY = 44, out: Tree[] = [], ease = (t: number) => t * t * (3 - 2 * t);
  const patch = (x: number, y: number) => { const u = x / 330, v = y / 260, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j), h = (i: number, j: number) => hash(i, j, 9); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  for (let j = Math.floor(y0 / GY); j * GY < y1; j++) for (let i = Math.floor(x0 / GX); i * GX < x1; i++) {
    const x = (i + 0.15 + hash(i, j, 0) * 0.7) * GX, y = (j + 0.15 + hash(i, j, 1) * 0.7) * GY;
    if (x < x0 || x >= x1 || y < y0 || y >= y1) continue;
    const land = landAt(x, y), w = WILDS[land]!, tree = hash(i, j, 2) < w.dense * Math.max(0, patch(x, y) * 3.2 - 0.7);
    if (!tree && hash(i, j, 3) > w.grass) continue;
    if (spots.some(s => Math.abs(s[0] - x) < 74 && y - s[1] > -58 && y - s[1] < (tree ? 120 : 50)) || distance(x, y, river)[0] < (tree ? 46 : 32)) continue;
    if (!tree) { out.push({ x, y, land, n: 0, w: 0, flip: false }); continue; }
    let roll = hash(i, j, 4) * w.kinds.reduce((n, k) => n + k[2], 0); const kind = w.kinds.find(k => (roll -= k[2]) < 0) ?? w.kinds[0]!;
    out.push({ x, y, land, n: kind[0], w: kind[1] * (0.8 + hash(i, j, 5) * 0.4), flip: hash(i, j, 6) < 0.5 });
  }
  return out.sort((a, b) => a.y - b.y);
}
