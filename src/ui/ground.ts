/* 월드맵의 땅을 꾸미는 규칙: 강이 지나는 길과, 땅마다 서는 나무와 바위의 자리 */
import { bezier } from '../content/village.ts';
import { distance } from './flow.ts';

type Dot = [number, number];
export const POND = 8;
/** 땅마다: 안개와 풀의 색을 빌려 올 종족, [그림 번호, 폭(px), 몫]들, 빽빽함, 풀의 양, 언덕의 높이, 안개의 짙기(모두 0~1). 그림은 o-<땅>-<번호>.webp다: 1~3 나무, 4 절벽, 5 바위, 6 잔돌, 7 덤불, 8 못. big: 절벽과 못처럼 넓은 것 */
export const WILDS: Record<string, { race: string; kinds: [number, number, number][]; big: [number, number, number][]; dense: number; grass: number; lift: number; wet: number }> = {
  snow: { race: 'dwarf', kinds: [[1, 62, 5], [2, 84, 5], [3, 60, 1], [5, 56, 2], [6, 44, 2], [7, 50, 1]], big: [[4, 170, 3], [POND, 150, 1]], dense: 0.5, grass: 0.06, lift: 1, wet: 0.5 },
  ice: { race: 'dwarf', kinds: [[1, 62, 3], [2, 70, 2], [3, 58, 1], [5, 56, 3], [6, 44, 3], [7, 48, 1]], big: [[4, 170, 2], [POND, 160, 2]], dense: 0.24, grass: 0.02, lift: 0.5, wet: 0.6 },
  forest: { race: 'elf', kinds: [[1, 96, 5], [2, 86, 6], [3, 76, 3], [5, 54, 1], [6, 44, 1], [7, 60, 2]], big: [[4, 160, 2], [POND, 150, 2]], dense: 0.42, grass: 0.4, lift: 0.7, wet: 0.8 },
  meadow: { race: 'human', kinds: [[1, 88, 4], [2, 72, 3], [3, 46, 2], [5, 50, 2], [6, 42, 2], [7, 58, 2]], big: [[4, 165, 2], [POND, 155, 2]], dense: 0.42, grass: 0.5, lift: 0.55, wet: 0.4 },
  canyon: { race: 'orc', kinds: [[1, 62, 2], [2, 74, 2], [3, 50, 2], [5, 62, 4], [6, 46, 3]], big: [[4, 190, 5], [7, 120, 3], [POND, 140, 1]], dense: 0.34, grass: 0.14, lift: 1, wet: 0.12 },
  desert: { race: 'beast', kinds: [[1, 74, 2], [2, 56, 2], [3, 54, 2], [5, 62, 3], [6, 44, 3], [7, 56, 2]], big: [[4, 160, 2], [POND, 150, 1]], dense: 0.22, grass: 0.06, lift: 0.8, wet: 0.06 },
  swamp: { race: 'undead', kinds: [[1, 84, 4], [2, 76, 3], [3, 62, 2], [5, 54, 2], [6, 46, 4], [7, 58, 2]], big: [[4, 150, 1], [POND, 160, 4]], dense: 0.62, grass: 0.35, lift: 0.15, wet: 1.2 },
  lava: { race: 'demon', kinds: [[1, 62, 2], [2, 56, 2], [3, 54, 3], [5, 58, 4], [6, 46, 3], [7, 62, 1]], big: [[4, 165, 3], [POND, 150, 2]], dense: 0.34, grass: 0.03, lift: 0.9, wet: 0.3 },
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
/** 이 네모(px)에 서는 나무, 바위, 못과 풀(n이 0). 어떻게 나눠 불러도 같은 자리에 같은 것이 선다. 성과 몬스터, 강은 비켜 선다 */
export function groves(x0: number, y0: number, x1: number, y1: number, landAt: (x: number, y: number) => string, spots: Dot[], river: Dot[]): Tree[] {
  const GX = 44, GY = 30, BX = 330, BY = 260, out: Tree[] = [], ease = (t: number) => t * t * (3 - 2 * t), inside = (x: number, y: number) => x >= x0 && x < x1 && y >= y0 && y < y1;
  const patch = (x: number, y: number) => { const u = x / 330, v = y / 260, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j), h = (i: number, j: number) => hash(i, j, 9); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  const one = (kinds: [number, number, number][], at: number) => { let roll = at * kinds.reduce((n, k) => n + k[2], 0); return kinds.find(k => (roll -= k[2]) < 0) ?? kinds[0]!; };
  // 절벽과 못이 먼저 자리를 잡고, 나머지는 그 둘레에 선다
  const wide: Tree[] = [];
  for (let j = Math.floor((y0 - 200) / BY); j * BY < y1 + 200; j++) for (let i = Math.floor((x0 - 200) / BX); i * BX < x1 + 200; i++) {
    const x = (i + 0.3 + hash(i, j, 20) * 0.4) * BX, y = (j + 0.35 + hash(i, j, 21) * 0.4) * BY, land = landAt(x, y), [n, w] = one(WILDS[land]!.big, hash(i, j, 23));
    if (hash(i, j, 22) > 0.55 || distance(x, y - 30, river)[0] < w / 2 + 45 || spots.some(s => Math.abs(s[0] - x) < w / 2 + 62 && y - s[1] > -62 && y - s[1] < 190)) continue;
    wide.push({ x, y, land, n, w: w * (0.85 + hash(i, j, 24) * 0.3), flip: hash(i, j, 25) < 0.5 });
  }
  out.push(...wide.filter(o => inside(o.x, o.y)));
  for (let j = Math.floor(y0 / GY); j * GY < y1; j++) for (let i = Math.floor(x0 / GX); i * GX < x1; i++) {
    const x = (i + 0.1 + hash(i, j, 0) * 0.8) * GX, y = (j + 0.1 + hash(i, j, 1) * 0.8) * GY;
    if (!inside(x, y)) continue;
    const land = landAt(x, y), w = WILDS[land]!, bank = distance(x, y, river)[0], shore = bank > 38 && bank < 62 && hash(i, j, 7) < 0.4; // 물가에는 돌과 덤불이 모인다
    const tree = shore || hash(i, j, 2) < w.dense * Math.max(0, patch(x, y) * 3.2 - 0.9);
    if (!tree && hash(i, j, 3) > w.grass * 0.6) continue;
    if (spots.some(s => Math.abs(s[0] - x) < 74 && y - s[1] > -58 && y - s[1] < (tree ? 120 : 50)) || bank < (tree ? 38 : 36) || (tree && !shore && bank < 62)) continue;
    if (wide.some(o => Math.abs(o.x - x) < o.w * 0.52 && y > o.y - o.w * 0.6 && y < o.y + (tree ? 14 : 4))) continue;
    if (!tree) { out.push({ x, y, land, n: 0, w: 0, flip: false }); continue; }
    const kind = one(shore ? w.kinds.filter(k => k[0] > 4) : w.kinds, hash(i, j, 4));
    out.push({ x, y, land, n: kind[0], w: kind[1] * (0.75 + hash(i, j, 5) * 0.5), flip: hash(i, j, 6) < 0.5 });
  }
  return out.sort((a, b) => a.y - b.y);
}
