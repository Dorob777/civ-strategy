/* 월드맵의 땅을 정하는 규칙: 강과 호수와 바다가 있는 곳, 땅의 높낮이, 땅마다 서는 나무와 바위의 자리 */
import { bezier } from '../content/village.ts';

type Dot = [number, number];
/** 땅마다: [그림 번호, 폭(px), 몫, 바람에 흔들리는 정도(0~1)]들, 빽빽함(0~1). 그림은 o-<땅>-<번호>.webp다: 1~3과 8 나무, 4 절벽, 5 바위, 6 잔돌, 7 덤불 */
export const WILDS: Record<string, { kinds: [number, number, number, number][]; dense: number }> = {
  snow: { kinds: [[1, 66, 5, 0.5], [2, 56, 4, 0.5], [3, 62, 1, 0.5], [8, 70, 3, 0.5], [4, 120, 0.5, 0], [5, 64, 1, 0], [6, 50, 1, 0], [7, 40, 1, 0.4]], dense: 0.3 },
  ice: { kinds: [[1, 66, 1, 0], [2, 84, 1, 0], [3, 62, 1, 0.3], [8, 54, 1, 0], [4, 130, 0.7, 0], [5, 60, 1, 0], [6, 50, 1, 0], [7, 50, 1, 0]], dense: 0.09 },
  forest: { kinds: [[1, 78, 5, 0.6], [2, 104, 3, 0.9], [3, 78, 3, 0.7], [8, 74, 2, 1], [4, 120, 0.3, 0], [5, 60, 0.6, 0], [6, 46, 0.5, 0], [7, 50, 1.5, 0.8]], dense: 0.33 },
  meadow: { kinds: [[1, 104, 3, 0.9], [2, 74, 2, 1], [3, 50, 1, 1], [8, 88, 2, 1], [4, 120, 0.4, 0], [5, 60, 0.8, 0], [6, 46, 1, 0], [7, 50, 2, 0.8]], dense: 0.22 },
  canyon: { kinds: [[1, 68, 2, 0.3], [2, 88, 2, 0.6], [3, 60, 1, 0.7], [8, 64, 1, 0.5], [4, 150, 2, 0], [5, 70, 2, 0], [6, 52, 2, 0], [7, 38, 1, 0.7]], dense: 0.16 },
  desert: { kinds: [[1, 72, 2, 1], [2, 84, 2, 1], [3, 50, 1, 0], [8, 78, 1, 0.6], [4, 130, 0.6, 0], [5, 66, 1, 0], [6, 50, 1, 0], [7, 40, 2, 0.7]], dense: 0.1 },
  swamp: { kinds: [[1, 96, 3, 1], [2, 76, 3, 0.5], [3, 66, 2, 0.3], [8, 78, 2, 0.8], [4, 110, 0.3, 0], [5, 58, 0.6, 0], [6, 46, 0.5, 0], [7, 50, 3, 1]], dense: 0.3 },
  lava: { kinds: [[1, 66, 2, 0.3], [2, 58, 1, 0.1], [3, 56, 1, 0], [8, 62, 1, 0.3], [4, 130, 1, 0], [5, 66, 2, 0], [6, 50, 2, 0], [7, 50, 1, 0]], dense: 0.15 },
};
export const LANDS = Object.keys(WILDS);

const hash = (x: number, y: number, n: number) => { let v = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(n + 3, 1274126177); v = Math.imul(v ^ v >>> 13, 1103515245); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
/** 부드럽게 이어지는 무작위 값(0~1). side: 얼룩 하나의 크기(px) */
const soft = (x: number, y: number, side: number, n: number) => {
  const u = x / side, v = y / side, i = Math.floor(u), j = Math.floor(v), a = (u - i) ** 2 * (3 - 2 * (u - i)), b = (v - j) ** 2 * (3 - 2 * (v - j));
  return (hash(i, j, n) * (1 - a) + hash(i + 1, j, n) * a) * (1 - b) + (hash(i, j + 1, n) * (1 - a) + hash(i + 1, j + 1, n) * a) * b;
};

/** 강의 가운데 줄(px). 세계의 왼쪽에서 오른쪽까지, 자리들을 비켜 가는 가장 편한 길을 골라 베지어 곡선으로 잇는다. near: 가장 가까운 자리까지의 거리, home: 마음에 둔 높이(0~1) */
export function riverLine(near: (x: number, y: number) => number, width: number, height: number, home: (t: number) => number): Dot[] {
  const COLS = 46, ROWS = 31, step = width / (COLS - 1), lane = 26, at = (i: number, j: number): Dot => [i * step, height * home(i / (COLS - 1)) + Math.sin(i * 0.5) * 150 + (j - (ROWS - 1) / 2) * lane];
  const bad = (p: Dot) => Math.max(0, (150 - near(...p)) / 150) ** 2 * 20;
  let cost = Array.from({ length: ROWS }, (_, j) => bad(at(0, j))); const from: number[][] = [];
  for (let i = 1; i < COLS; i++) {
    const next: number[] = [], back: number[] = [];
    for (let j = 0; j < ROWS; j++) {
      let best = Infinity, pick = j; const p = at(i, j);
      for (let q = Math.max(0, j - 5); q <= Math.min(ROWS - 1, j + 5); q++) { const o = at(i - 1, q); let c = cost[q]! + ((j - q) / 4) ** 2; for (const t of [0.25, 0.5, 0.75]) c += bad([o[0] + (p[0] - o[0]) * t, o[1] + (p[1] - o[1]) * t]); if (c < best) { best = c; pick = q; } }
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

export const CELL = 20, DRY = 95; // 땅을 재는 칸(px), 성과 몬스터의 자리에서 이만큼은 늘 마른 땅이다
/** data: 칸마다 [물가까지의 거리(px, 물속은 음수), 높이(0~1), 흐름 x, 흐름 y]. 흐름이 0이면 바다, 작으면 호수, 1이면 강이다 */
export interface Field { w: number; h: number; data: Float32Array; water: (x: number, y: number) => number }

/** 이 자리가 드는 칸의 번호 */
const cellAt = (w: number, h: number, x: number, y: number) => Math.max(0, Math.min(h - 1, Math.round(y / CELL))) * w + Math.max(0, Math.min(w - 1, Math.round(x / CELL)));
/** 세계의 물과 높낮이. spots: 지금과 나중에 무언가 설 수 있는 모든 자리(px). 이 자리들은 물에 잠기지 않는다 */
export function survey(spots: Dot[], width: number, height: number): Field {
  const w = Math.ceil(width / CELL) + 1, h = Math.ceil(height / CELL) + 1, size = w * h, far = new Float32Array(size), data = new Float32Array(size * 4);
  const each = (x0: number, y0: number, x1: number, y1: number, f: (i: number, x: number, y: number) => void) => { for (let r = Math.max(0, Math.ceil(y0 / CELL)); r < h && r * CELL <= y1; r++) for (let c = Math.max(0, Math.ceil(x0 / CELL)); c < w && c * CELL <= x1; c++) f(r * w + c, c * CELL, r * CELL); };
  for (const [sx, sy] of spots) each(sx - 300, sy - 300, sx + 300, sy + 300, (i, x, y) => { far[i]! += Math.exp(-Math.hypot(x - sx, y - sy) / 40); });
  for (let i = 0; i < size; i++) far[i] = Math.min(300, -40 * Math.log(far[i]! + 1e-9)); // 가까운 자리들을 둥글게 이어 물가에 뾰족한 곳이 없게 한다
  const cell = (x: number, y: number) => cellAt(w, h, x, y), near = (x: number, y: number) => far[cell(x, y)]!;
  // 바다: 세계의 둘레. 해안선이 들쭉날쭉해 만과 곶이 생긴다
  each(0, 0, width, height, (i, x, y) => {
    const rim = Math.min(x, y, width - x, height - y);
    data[i * 4] = rim > 1300 ? 400 : Math.min(400, rim - 70 - 1100 * soft(x, y, 1500, 1) ** 2 - 120 * (soft(x, y, 300, 2) - 0.5));
    data[i * 4 + 1] = soft(x, y, 900, 3) * 0.55 + soft(x, y, 380, 4) * 0.3 + soft(x, y, 150, 5) * 0.15;
  });
  const wet = (i: number, d: number, fx: number, fy: number) => { if (d < data[i * 4]!) { data[i * 4] = d; data[i * 4 + 2] = fx; data[i * 4 + 3] = fy; } };
  // 호수: 자리들 사이의 빈 곳에 놓인다
  const SIDE = 1000;
  for (let r = 0; r * SIDE < height; r++) for (let c = 0; c * SIDE < width; c++) {
    if (hash(c, r, 10) > 0.72) continue;
    const big = 150 + 330 * hash(c, r, 11) ** 2, tall = 0.6 + 0.35 * hash(c, r, 12); let cx = 0, cy = 0, best = -1;
    for (let n = 0; n < 8; n++) { const x = (c + 0.15 + 0.7 * hash(c, r, 20 + n)) * SIDE, y = (r + 0.15 + 0.7 * hash(c, r, 30 + n)) * SIDE; if (near(x, y) > best) { best = near(x, y); cx = x; cy = y; } }
    each(cx - big * 2, cy - big * 2, cx + big * 2, cy + big * 2, (i, x, y) => wet(i, Math.hypot(x - cx, (y - cy) / tall) - big * (0.55 + 0.9 * soft(x, y, 260, 6)), 0.12, 0.05));
  }
  // 강 셋: 하나는 서쪽에서 동쪽으로, 둘은 북쪽에서 남쪽으로 흐른다. 폭은 넓어졌다 좁아진다
  const flip = (l: Dot[]) => l.map(([x, y]): Dot => [y, x]), down = (from: number, by: number) => flip(riverLine((x, y) => near(y, x), height, width, t => from + by * t));
  for (const line of [riverLine(near, width, height, t => 0.8 - 0.58 * t), down(0.24, 0.16), down(0.72, -0.14)]) for (let n = 0; n + 1 < line.length; n++) {
    const [ax, ay] = line[n]!, [bx, by] = line[n + 1]!, dx = bx - ax, dy = by - ay, long = Math.hypot(dx, dy) || 1;
    each(Math.min(ax, bx) - 260, Math.min(ay, by) - 260, Math.max(ax, bx) + 260, Math.max(ay, by) + 260, (i, x, y) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / long ** 2)); wet(i, Math.hypot(x - ax - dx * t, y - ay - dy * t) - 24 - 34 * soft(x, y, 420, 7), dx / long, dy / long); });
  }
  // 자리 둘레는 마르고 평평하다. 물이 깊이 들어와도 섬으로 남는다
  for (let i = 0; i < size; i++) { const a = data[i * 4]!, b = DRY + 70 * soft(i % w * CELL, Math.floor(i / w) * CELL, 130, 9) - far[i]!, k = Math.max(0, 1 - Math.abs(a - b) / 90), d = Math.max(a, b) + k * k * 22; data[i * 4] = d; data[i * 4 + 1] = 0.5 + (data[i * 4 + 1]! - 0.5) * Math.max(0, Math.min(1, (Math.min(d, far[i]! - 30) + 10) / 170)); }
  return { w, h, data, water: (x, y) => data[cell(x, y) * 4]! };
}

/** 성을 둘러싼 땅의 물과 높낮이. river: 강의 가운데 줄, half: 강폭의 절반, dry: 성벽과 길과 건물의 자리, reach: 호수를 둘 수 있는 가운데에서의 거리 [가로, 세로] (모두 px) */
export function yard(river: Dot[], half: number, dry: Dot[], width: number, height: number, reach: Dot): Field {
  const w = Math.ceil(width / CELL) + 1, h = Math.ceil(height / CELL) + 1, data = new Float32Array(w * h * 4);
  const near = (x: number, y: number, l: Dot[]) => l.reduce((n, p) => Math.min(n, Math.hypot(p[0] - x, p[1] - y)), Infinity);
  // 호수는 성벽과 강에서 가장 먼 곳에 하나 둔다
  let lake: Dot = [0, 0], big = 0; for (let y = -reach[1]; y <= reach[1]; y += 40) for (let x = -reach[0]; x <= reach[0]; x += 40) { const at: Dot = [width / 2 + x, height / 2 + y], room = Math.min(near(...at, dry), near(...at, river)); if (room > big) { big = room; lake = at; } }
  big = Math.min(190, big - 60);
  for (let i = 0; i < w * h; i++) {
    const x = i % w * CELL, y = Math.floor(i / w) * CELL, still = big > 60 ? Math.hypot(x - lake[0], (y - lake[1]) / 0.72) - big * (0.6 + 0.6 * soft(x, y, 190, 6)) : 400; let far = 400, fx = 0, fy = 0;
    for (let n = 0; n + 1 < river.length; n++) { const [ax, ay] = river[n]!, dx = river[n + 1]![0] - ax, dy = river[n + 1]![1] - ay, long = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / long ** 2)), d = Math.hypot(x - ax - dx * t, y - ay - dy * t) - half; if (d < far) { far = d; fx = dx / long; fy = dy / long; } }
    data.set([Math.min(far, still), 0.5 + (soft(x, y, 500, 3) * 0.6 + soft(x, y, 210, 4) * 0.4 - 0.5) * Math.min(1, near(x, y, dry) / 200), ...(still < far ? [0.12, 0.05] : [fx, fy])], i * 4);
  }
  return { w, h, data, water: (x, y) => data[cellAt(w, h, x, y) * 4]! };
}

export interface Tree { x: number; y: number; land: string; n: number; w: number; sway: number; flip: boolean }
/** 이 네모(px)에 서는 나무와 바위. 어떻게 나눠 불러도 같은 자리에 같은 것이 선다. 성과 몬스터, 물은 비켜 선다 */
export function groves(x0: number, y0: number, x1: number, y1: number, landAt: (x: number, y: number) => string, spots: Dot[], water: Field['water']): Tree[] {
  const GX = 52, GY = 36, out: Tree[] = [], close = spots.filter(([x, y]) => x > x0 - 90 && x < x1 + 90 && y > y0 - 150 && y < y1 + 90);
  for (let j = Math.floor(y0 / GY); j * GY < y1; j++) for (let i = Math.floor(x0 / GX); i * GX < x1; i++) {
    const x = (i + 0.1 + hash(i, j, 0) * 0.8) * GX, y = (j + 0.1 + hash(i, j, 1) * 0.8) * GY;
    if (x < x0 || x >= x1 || y < y0 || y >= y1) continue;
    const land = landAt(x, y), w = WILDS[land]!, d = water(x, y), shore = d < 46, wood = Math.max(0, soft(x, y, 420, 8) * 3.4 - 1.7); // 나무는 숲을 이뤄 모이고, 사이는 트인 들이다
    if (d < 16 || hash(i, j, 2) > (shore ? 0.14 : w.dense * wood + 0.012)) continue;
    const kinds = shore ? w.kinds.filter(k => k[0] > 4 && k[0] < 8) : w.kinds; let roll = hash(i, j, 4) * kinds.reduce((n, k) => n + k[2], 0);
    const [n, wide, , sway] = kinds.find(k => (roll -= k[2]) < 0) ?? kinds[0]!;
    if (n === 4 && d < 90 || close.some(s => Math.abs(s[0] - x) < 50 + wide / 2 && y - s[1] > -58 && y - s[1] < 125)) continue;
    out.push({ x, y, land, n, w: wide * (0.85 + hash(i, j, 5) * 0.5), sway, flip: hash(i, j, 6) < 0.5 });
  }
  return out.sort((a, b) => a.y - b.y);
}
