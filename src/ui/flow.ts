/* 플로 맵: 강의 칸마다 물이 흐르는 방향과 빠르기를 적어 두고, 그 방향으로 물결 무늬를 밀어 흐르게 한다 */
/** 꺾은선(line)까지의 거리와 가장 가까운 토막의 번호 */
export function distance(x: number, y: number, line: number[][]): [number, number] {
  let best = Infinity, at = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, ay] = line[i]!, dx = line[i + 1]![0]! - ax!, dy = line[i + 1]![1]! - ay!, t = Math.max(0, Math.min(1, ((x - ax!) * dx + (y - ay!) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(x - ax! - t * dx, y - ay! - t * dy);
    if (d < best) { best = d; at = i; }
  }
  return [best, at];
}

/** 강물이 있는 칸들. ox, oy: 왼쪽 위 칸의 번호(나눠 그려도 물결이 이어진다), at: 그림에서의 칸 번호, vx, vy: 흐르는 방향과 빠르기(가운데가 빠르고 물가가 느리다), deep: 깊이(물가 0, 가운데 1) */
export interface Flow { w: number; h: number; ox: number; oy: number; at: Int32Array; vx: Float32Array; vy: Float32Array; deep: Float32Array }
/** w x h칸(한 칸 cell px)이고 왼쪽 위가 (x0, y0)인 그림의 플로 맵. half: 강폭의 절반(px) */
export function flowMap(line: number[][], half: number, w: number, h: number, cell: number, x0: number, y0: number): Flow {
  const ox = Math.round(x0 / cell), oy = Math.round(y0 / cell), at: number[] = [], vx: number[] = [], vy: number[] = [], deep: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [d, i] = distance(x0 + (x + 0.5) * cell, y0 + (y + 0.5) * cell, line);
    if (d >= half) continue;
    const [a, b] = [line[i]!, line[i + 1]!], dx = b[0]! - a[0]!, dy = b[1]! - a[1]!, long = Math.hypot(dx, dy) || 1, k = 1 - (d / half) ** 2, pace = 0.3 + 0.7 * k, swirl = Math.sin((x + ox) * 0.11) * Math.cos((y + oy) * 0.23) * 0.3;
    at.push(y * w + x); vx.push(dx / long * pace); vy.push((dy / long + swirl) * pace); deep.push(k);
  }
  return { w, h, ox, oy, at: Int32Array.from(at), vx: Float32Array.from(vx), vy: Float32Array.from(vy), deep: Float32Array.from(deep) };
}

export const TILE = 128;
/** 이음매 없이 되풀이되는 물결 무늬(0~1). 흐르는 쪽으로 길쭉하다 */
export function ripple(): Float32Array {
  const out = new Float32Array(TILE * TILE), ease = (t: number) => t * t * (3 - 2 * t);
  const at = (x: number, y: number, o: number) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(o + 5, 1274126177); n = Math.imul(n ^ n >>> 13, 1103515245); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  for (let o = 0, part = 0.5; o < 3; o++, part /= 2) {
    const nx = 4 << o, ny = 10 << o;
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const u = x / TILE * nx, v = y / TILE * ny, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j), p = (i: number, j: number) => at(i % nx, j % ny, o);
      // 산등성이처럼 접으면 가느다란 물마루가 생긴다
      out[y * TILE + x]! += part / 0.875 * (1 - Math.abs(2 * ((p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b) - 1));
    }
  }
  return out;
}

/** 종족마다의 강: [깊은 곳, 얕은 곳, 물마루]의 색. 용족과 악마는 용암이 흐른다 */
export const RIVER: Record<string, [string, string, string]> = { human: ['26,58,68', '66,110,112', '206,230,226'], elf: ['12,70,72', '42,134,126', '196,242,220'], darkelf: ['34,16,66', '92,48,156', '214,160,255'], dwarf: ['34,54,70', '92,122,138', '226,238,246'], orc: ['66,32,22', '128,70,46', '214,158,120'], beast: ['32,72,80', '78,126,120', '238,226,190'], dragon: ['44,12,10', '176,48,18', '255,178,70'], angel: ['44,104,124', '126,188,196', '255,252,232'], demon: ['48,8,6', '206,58,12', '255,206,84'], undead: ['26,40,34', '72,92,74', '164,184,150'] };
/** 밝기(0~255)마다의 색. 밝은 쪽이 물마루다 */
export function palette(race: string): Uint32Array {
  const [deep, mid, crest] = (RIVER[race] ?? RIVER.human!).map(c => c.split(',').map(Number)) as [number[], number[], number[]];
  return Uint32Array.from({ length: 256 }, (_, i) => { const n = i / 255, [a, b, t] = n < 0.68 ? [deep, mid, n / 0.68] : [mid, crest, ((n - 0.68) / 0.32) ** 1.6], [r, g, l] = a.map((v, k) => Math.round(v + (b[k]! - v) * t)) as [number, number, number]; return (255 << 24 | l << 16 | g << 8 | r) >>> 0; });
}

/** 흐른 시간(초)의 강을 out에 그린다. 무늬를 끝없이 밀면 늘어지므로, 반 박자 어긋난 두 벌을 번갈아 되돌리며 섞는다 */
export function pour(f: Flow, tile: Float32Array, colors: Uint32Array, seconds: number, out: Uint32Array): void {
  const p = seconds * 0.45 % 1, q = (p + 0.5) % 1, mix = Math.abs(1 - 2 * p), far = 34, m = TILE - 1;
  for (let n = 0; n < f.at.length; n++) {
    const i = f.at[n]!, x = i % f.w + f.ox, y = ((i / f.w) | 0) + f.oy, vx = f.vx[n]! * far, vy = f.vy[n]! * far;
    const a = tile[((y * 2 - vy * p) & m) * TILE + ((x - vx * p) & m)]!, b = tile[((y * 2 - vy * q + 61) & m) * TILE + ((x - vx * q + 37) & m)]!, deep = f.deep[n]!;
    out[i] = colors[Math.max(0, Math.min(255, ((a * (1 - mix) + b * mix) * 1.25 - 0.22 + (1 - deep) * 0.22) * 255 | 0))]!;
  }
}
