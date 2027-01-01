/* 마을 둘레의 풍경 조각을 어디에 세울지 정한다 */
import { distance } from './flow.ts';

/** 조각마다 그리는 폭(px)과 어울리는 자리. 그림은 v-<종족>-<번호>.webp. hill: 마을 뒤쪽의 큰 지형, tall: 나무, mid: 연못이나 들판, low: 바위와 풀, mark: 종족을 나타내는 것 */
export const PIECES = [{ n: 1, w: 330, at: 'hill' }, { n: 2, w: 330, at: 'hill' }, { n: 3, w: 170, at: 'tall' }, { n: 4, w: 175, at: 'mid' }, { n: 5, w: 92, at: 'low' }, { n: 6, w: 150, at: 'mark' }] as const;

/** 노멀 맵 조명: 높이(high)에서 칸마다 표면이 향하는 방향을 구해, (lx, ly) 쪽 위에서 오는 빛을 얼마나 받는지 잰다. 평평한 땅이 0이고 -1(그늘)에서 1(볕)까지다. 가장자리는 반대쪽과 이어진다.
    rough: 칸마다의 거칠기(0 매끈함, 1 거침). 있으면 매끈한 곳에서 빛 쪽으로 기운 면이 더 반짝인다 */
export function lit(high: Float32Array, w: number, h: number, lx: number, ly: number, steep: number, rough?: Float32Array): Float32Array {
  const out = new Float32Array(w * h), lz = Math.sqrt(1 - lx * lx - ly * ly), half = Math.hypot(lx, ly, lz + 1), hz = (lz + 1) / half; // 위에서 내려다보므로 반짝임은 빛과 위쪽의 가운데를 향한 면에서 가장 세다
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const row = y * w, nx = (high[row + (x + w - 1) % w]! - high[row + (x + 1) % w]!) * steep, ny = (high[(y + h - 1) % h * w + x]! - high[(y + 1) % h * w + x]!) * steep;
    const long = Math.hypot(nx, ny, 1), r = rough?.[row + x] ?? 1, sharp = 4 + 60 * (1 - r) ** 2;
    const shine = r < 1 ? (1 - r) * (Math.max(0, (nx * lx + ny * ly + lz + 1) / long / half) ** sharp - hz ** sharp) : 0;
    out[row + x] = Math.max(-1, Math.min(1, ((nx * lx + ny * ly + lz) / long - lz) / (1 - lz) + shine));
  }
  return out;
}

/** 스스로 빛나는 곳(이미시브)만 남긴다: 불과 용암의 밝은 주황, 마법의 밝은 보라. 햇빛을 받은 짚이나 금처럼 그보다 어두운 노랑은 지운다. from: 빛나기 시작하는 붉은색의 밝기 */
export function emissive(data: Uint8ClampedArray, from = 215): void {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]!, g = data[i + 1]!, b = data[i + 2]!, fire = Math.min((r - from) / 30, (r - b - 110) / 40), magic = Math.min((b - 190) / 40, (b - g - 75) / 40);
    data[i + 3] = data[i + 3]! * Math.max(0, Math.min(1, Math.max(fire, magic)));
  }
}

/** 절차적 노이즈. 큰 물결(wave칸)부터 절반씩 줄여 겹친다. 화면이 세로로 절반 눕혀져 있어 세로로 두 배 촘촘하다. 같은 seed는 늘 같다. (ox, oy): 왼쪽 위 칸의 번호. 이어진 땅을 나눠 그릴 때 쓴다 */
export function noise(seed: string, w: number, h: number, size: number, times: number, ox = 0, oy = 0): Float32Array {
  let s = 11; for (const c of seed) s = (Math.imul(s, 31) + c.charCodeAt(0)) | 0;
  const at = (x: number, y: number, o: number) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(o + s, 1274126177); n = Math.imul(n ^ n >>> 13, 1103515245); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const ease = (t: number) => t * t * (3 - 2 * t), high = new Float32Array(w * h);
  for (let o = 0, wave = size, part = 1; o < times; o++, wave /= 2, part *= 0.5) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + ox) / wave, v = (y + oy) * 2 / wave, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j);
    high[y * w + x]! += part * ((at(i, j, o) * (1 - a) + at(i + 1, j, o) * a) * (1 - b) + (at(i, j + 1, o) * (1 - a) + at(i + 1, j + 1, o) * a) * b);
  }
  return high;
}
/** 노이즈 지형: 마을 둘레 땅의 높이. w x h칸(한 칸 cell px)이고 0에서 1까지다. 건물이 서는 마을 안은 평평하고, 마을에서 멀수록 솟는다. 들어 올린 땅 밑이 비지 않게 화면 맨 아래는 다시 평평해진다. side, W, H는 scatter와 같다. flat: 강과 성벽이 지나는 줄들. 그 둘레는 평평하다 */
export function terrain(seed: string, w: number, h: number, cell: number, side: number, W: number, H: number, flat: number[][][] = []): Float32Array {
  const out = noise(`${seed}hill`, w, h, 34, 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = (x - w / 2) * cell * 2 / W, b = (y - h / 2) * cell * 2 / H + side, u = (a + b) / 2, v = (b - a) / 2, away = Math.max(0, Math.min(1, (Math.max(-u, -v, u - side, v - side) - 0.2) / 2.2)), i = y * w + x;
    out[i] = Math.max(0, Math.min(1, (out[i]! - 0.55) * 1.5)) * away * away * (3 - 2 * away) * Math.min(1, (h - 1 - y) * cell / 200);
    if (out[i] && flat.length) { const n = Math.max(0, Math.min(1, (Math.min(...flat.map(l => distance((x - w / 2) * cell, (y - h / 2) * cell, l)[0])) - 50) / 200)); out[i]! *= n * n * (3 - 2 * n); }
  }
  return out;
}

/** 높이 안개의 짙기(0~1). 낮은 골짜기와 강가에 고이고 언덕 위로 갈수록 옅다. 건물이 잘 보이게 마을 안은 거의 걷는다. hills는 terrain의 결과이고 나머지는 terrain과 같다 */
export function mist(seed: string, w: number, h: number, cell: number, side: number, W: number, H: number, hills: Float32Array, river: number[][]): Float32Array {
  const out = noise(`${seed}fog`, w, h, 44, 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = (x - w / 2) * cell, py = (y - h / 2) * cell, a = px * 2 / W, b = py * 2 / H + side, u = (a + b) / 2, v = (b - a) / 2, out1 = Math.max(0.06, Math.min(1, 0.4 + Math.max(-u, -v, u - side, v - side) / 2)), i = y * w + x;
    out[i] = Math.min(1, (Math.max(0, out[i]! - 0.62) * 1.5 + 0.5 * Math.exp(-distance(px, py, river)[0] / 70)) * out1 * Math.exp(-hills[i]! * 6));
  }
  return out;
}

/** 땅의 굴곡을 왼쪽 위에서 비춘 명암. w x h칸이고 -1(그늘)에서 1(볕)까지다. hills: 함께 비출 지형의 높이 */
export function relief(seed: string, w: number, h: number, hills?: Float32Array, ox = 0, oy = 0): Float32Array {
  const high = noise(seed, w, h, 56, 4, ox, oy);
  if (hills) for (let i = 0; i < high.length; i++) high[i]! += hills[i]! * 1.6;
  const out = lit(high, w, h, -0.55, -0.55, 9), far = 7;
  // 앰비언트 오클루전: 둘레보다 낮은 곳은 하늘빛이 덜 들어 어둡다
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sum = 0;
    for (const [dx, dy] of [[far, 0], [-far, 0], [0, far / 2 | 0], [0, -far / 2 | 0]] as const) sum += high[Math.max(0, Math.min(h - 1, y + dy)) * w + Math.max(0, Math.min(w - 1, x + dx))]!;
    out[y * w + x] = Math.max(-1, out[y * w + x]! - Math.max(0, sum / 4 - high[y * w + x]!) * 2.5);
  }
  return out;
}

/** flip: 같은 나무와 바위가 되풀이돼 보이지 않게 좌우를 뒤집는다 */
export interface Placed { n: number; x: number; y: number; w: number; flip: boolean }
/** 마을의 건물과 길. Scenery.tsx의 rooms가 만든다 */
export interface Rooms { boxes: (readonly [number, number, number, number])[]; roads: number[][]; walls: number[][]; river: number[][] }
/** (x, y)가 선분들(lines) 가운데 하나에서 gap보다 가까운지 */
const near = (x: number, y: number, lines: number[][], gap: number) => lines.some(([ax, ay, bx, by]) => { const dx = bx! - ax!, dy = by! - ay!, t = Math.max(0, Math.min(1, ((x - ax!) * dx + (y - ay!) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - ax! - t * dx, y - ay! - t * dy) < gap; });
/** 덤불(bush)과 풀을 심을 자리. 길, 성벽, 건물을 비켜 여러 포기가 모여 난다. kind: 여러 모양 가운데 몇 번째인지. 먼 것부터 차례로 준다 */
export function sow(seed: string, side: number, halfW: number, halfH: number, W: number, H: number, rooms: Rooms, kinds: number): { x: number; y: number; bush: boolean; kind: number }[] {
  let s = 23; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, out: ReturnType<typeof sow> = [];
  for (let i = 0; i < 420; i++) {
    const cx = (rnd() * 2 - 1) * halfW, cy = (rnd() * 2 - 1) * halfH, bush = i % 4 === 0;
    for (let n = bush ? 1 : 3 + Math.floor(rnd() * 5); n; n--) {
      const px = cx + (rnd() - 0.5) * 70, py = cy + (rnd() - 0.5) * 36, x = (px * 2 / W + py * 2 / H + side) / 2, y = (py * 2 / H + side - px * 2 / W) / 2;
      if (near(x, y, rooms.roads, 0.75) || near(x, y, rooms.walls, 0.7) || distance(px, py, rooms.river)[0] < 44 || rooms.boxes.some(([bx, by, bw]) => Math.abs(px - bx) < bw / 2 + 12 && py < by + 12 && py > by - bw / 2 - 8)) continue;
      out.push({ x, y, bush, kind: Math.floor(rnd() * kinds) });
    }
  }
  return out.sort((a, b) => a.x + a.y - b.x - b.y);
}
const CORNER = 2.3; // 마을의 네 모서리는 비어 있어, 이만큼 잘라 낸 자리에도 풍경이 들어온다

/** 조각을 세울 자리(마을 한 변이 side인 좌표). W, H: 거리 1의 화면 크기. 마을을 덮지 않고 서로 겹치지 않는다. 같은 도시는 늘 같은 모습이다. tall: 조각마다 폭에 대한 높이 */
export function scatter(seed: string, side: number, halfW: number, halfH: number, W: number, H: number, tall: (n: number) => number, rooms: Rooms): Placed[] {
  let s = 7; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) % 2147483647;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, out: Placed[] = [];
  const put = (n: number, x: number, y: number, w: number, room = 0) => {
    const r = w / W * 0.42, px = (x - y) * W / 2, py = (x + y - side) * H / 2; // 마을 가운데에서 잰 화면 자리
    // 마을 안에는 건물과 길을 비켜 작은 것만 선다
    if (near(x, y, rooms.walls, r + 0.5) || near(x, y, rooms.roads, r + 0.7) || distance(px, py, rooms.river)[0] < 40 + w * 0.3) return;
    const inside = x > -r && y > -r && x < side + r && y < side + r && Math.min(x, side - x) + Math.min(y, side - y) > CORNER - r;
    if (inside && (n !== 5 && n !== 3 || rooms.boxes.some(([bx, by, bw, bh]) => Math.abs(px - bx) < (w + bw) / 2 + 4 && py + w * 0.17 > by - bh && py + w * 0.17 - w * tall(n) < by + 6))) return;
    if (Math.abs(px) > halfW + w / 2 || py < -halfH - 40 || py > halfH + w) return;
    // 앞쪽에 서는 것은 꼭대기가 마을을 가리지 않아야 한다
    const inner = Math.max(0, Math.abs(px) - w / 2), edge = Math.min((side * W / 2 - inner) / 2, (side - CORNER) * H / 2);
    if (!inside && edge > 0 && py > 0 && py + r * H / 2 - w * tall(n) < edge - 10) return;
    if (out.some(o => Math.hypot(o.x - x, o.y - y) < (r + o.w / W * 0.42) * 0.95 + room)) return;
    out.push({ n, x, y, w, flip: (n === 3 || n === 5) && rnd() < 0.5 });
  };
  const any = (at: string) => { const l = PIECES.filter(p => p.at === at); return l[Math.floor(rnd() * l.length)]!; };
  // 뒤쪽 두 변을 따라 큰 지형을 먼저 세우고, 종족의 상징은 눈에 띄는 가까운 자리에 둔다
  put(1, -1.7, side * 0.3 - 1.2, 330); put(2, side * 0.3 - 0.6, -2.1, 330);
  put(6, side + 1.5, side * 0.55, 150); put(6, side * 0.1, side + 1.5, 150); put(4, side + 1.1, side + 1.3, 175);
  const reach = (halfW / (W / 2) + halfH / (H / 2)) / 2 + 2;
  for (let i = 0; i < 1400; i++) {
    const x = side / 2 + (rnd() * 2 - 1) * reach, y = side / 2 + (rnd() * 2 - 1) * reach;
    const gap = Math.max(-x, -y, x - side, y - side), back = x + y < side * 0.7, roll = rnd();
    const p = any(gap < 0.9 ? 'low' : back && gap > 1.6 && roll < 0.45 ? 'hill' : roll < 0.62 ? 'tall' : roll < 0.7 ? 'mid' : roll < 0.72 ? 'mark' : 'low');
    put(p.n, x, y, p.w * (0.8 + rnd() * 0.35), back ? 0 : rnd() * 0.9); // 앞쪽은 듬성듬성 세워 땅이 보이게 한다
  }
  // 마을 안의 빈터에 나무와 바위를 조금 세워 땅이 비어 보이지 않게 한다
  for (let i = 0; i < 700; i++) { const n = rnd() < 0.4 ? 3 : 5; put(n, rnd() * side, rnd() * side, (n === 3 ? 120 : 70) * (0.8 + rnd() * 0.35), 0.5 + rnd()); }
  return out.sort((a, b) => a.x + a.y - b.x - b.y);
}
