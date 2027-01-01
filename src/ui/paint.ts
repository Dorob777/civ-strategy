/* 도시와 월드맵이 함께 쓰는 그리기 도구 */
import { FLORA, grow, plant } from './model.ts';
import { emissive } from './scatter.ts';

type G = CanvasRenderingContext2D;
/** 빈 캔버스 */
export const sheet = (w: number, h: number): [HTMLCanvasElement, G] => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d')!]; };

const cache = new Map<string, Promise<HTMLImageElement | null>>();
export const load = (src: string) => { let p = cache.get(src); if (!p) { p = new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => { cache.delete(src); done(null); }; i.src = src; }); cache.set(src, p); } return p; };

/** 그림에서 스스로 빛나는 곳만 남긴 것 */
const lamps = new Map<string, HTMLCanvasElement>();
export function lamp(i: HTMLImageElement): HTMLCanvasElement {
  let c = lamps.get(i.src);
  if (!c) {
    c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; lamps.set(i.src, c);
    const q = c.getContext('2d')!; q.drawImage(i, 0, 0); const d = q.getImageData(0, 0, c.width, c.height); emissive(d.data); q.putImageData(d, 0, 0);
  }
  return c;
}

/** 인스턴싱: 한 번만 그려 두고 자리마다 찍는 그림. k: 1px을 몇 화소로 그릴지 */
export type Stamp = (to: G, x: number, y: number) => void;
export function stamp(k: number, x0: number, y0: number, x1: number, y1: number, paint: (q: G) => void): Stamp {
  const [c, q] = sheet((x1 - x0 + 4) * k, (y1 - y0 + 4) * k);
  q.setTransform(k, 0, 0, k, (2 - x0) * k, (2 - y0) * k); paint(q);
  return (to, x, y) => to.drawImage(c, x + x0 - 2, y + y0 - 2, c.width / k, c.height / k);
}

export const KINDS = 6;
const grown = new Map<string, { bushes: Stamp[]; tufts: Stamp[] }>();
/** 종족의 땅에 나는 덤불(L-시스템)과 풀(베지어 곡선) */
export function sprigs(race: string, k: number): { bushes: Stamp[]; tufts: Stamp[] } {
  const key = `${race}${k}`, old = grown.get(key); if (old) return old;
  const flora = FLORA[race] ?? FLORA.human!, text = grow('X', { X: flora.rule }, 4), curve = (q: G, [x0, y0, cx, cy, x1, y1, wide]: number[], color: string) => { q.strokeStyle = color; q.lineWidth = wide!; q.beginPath(); q.moveTo(x0!, y0!); q.quadraticCurveTo(cx!, cy!, x1!, y1!); q.stroke(); };
  const bushes = Array.from({ length: KINDS }, (_, n) => { const p = plant(text, flora.turn, 3.6 + n % 3 * 0.7, n + 1); return stamp(k, -45, -p.tall - 8, 45, 8, q => {
    q.lineCap = 'round'; q.fillStyle = 'rgba(10,14,10,.3)'; q.beginPath(); q.ellipse(6, 1, 20, 6, 0, 0, 7); q.fill();
    for (const l of p.lines) curve(q, l, `rgb(${flora.bark})`);
    // 볕이 드는 왼쪽 위의 잎이 밝다
    if (flora.leaf) p.leaves.forEach(([x, y], i) => { const up = Math.max(0, Math.min(1, 0.35 - y / p.tall * 0.4 - x / 60 + i * 7 % 10 / 20)); q.fillStyle = `rgb(${flora.leaf!.split(',').map(v => Math.round(Number(v) * (0.42 + up * 0.62)))})`; q.beginPath(); q.ellipse(x, y, flora.size * 0.42, flora.size * 0.2, i * 2.4, 0, 7); q.fill(); });
  }); });
  const tufts = Array.from({ length: KINDS }, (_, n) => stamp(k, -10, -16, 10, 3, q => {
    q.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const lean = (i - 4) * 1.5 + (n * 7 + i * 5) % 4 - 1.5, high = 7 + (n * 5 + i * 3) % 7; curve(q, [(i - 4) * 0.9, 0, (i - 4) * 0.9, -high * 0.7, lean, -high, 1.1], `rgb(${flora.grass.split(',').map(v => Math.round(Number(v) * (0.55 + i * 4 % 9 * 0.05)))})`); }
  }));
  // shortcut: 종족과 배율마다 하나씩 남는다(한 벌에 1MB 안쪽). 배율의 가짓수가 늘면 오래된 것을 지운다
  const made = { bushes, tufts }; grown.set(key, made);
  return made;
}

/** 평평하게 그린 땅의 화소를 높이만큼 위로 옮긴다. 먼 줄부터 옮겨 앞 언덕이 뒤를 가리고, 벌어진 틈은 같은 화소로 메운다. hills: 한 칸이 cell px인 w x h의 높이, k: 1px의 화소 수, (l, t): 왼쪽 위의 좌표. 자리마다 얼마나 솟았는지(px) 재는 함수를 준다 */
export function heave(g: G, hills: Float32Array, w: number, h: number, cell: number, high: number, k: number, l: number, t: number): (x: number, y: number) => number {
  const { width, height } = g.canvas, image = g.getImageData(0, 0, width, height), dots = new Uint32Array(image.data.buffer), done = new Int32Array(width).fill(-1), line = new Float32Array(w + 1);
  for (let y = 0; y < height; y++) {
    const v = y / k / cell, j = Math.min(h - 1, Math.floor(v)), m = Math.min(h - 1, j + 1), b = v - j;
    for (let i = 0; i <= w; i++) { const x = Math.min(w - 1, i); line[i] = (hills[j * w + x]! * (1 - b) + hills[m * w + x]! * b) * high * k; }
    for (let x = 0; x < width; x++) {
      const u = x / k / cell, i = Math.min(w - 1, Math.floor(u)), up = line[i]! + (line[i + 1]! - line[i]!) * (u - i), to = Math.max(0, Math.round(y - up));
      if (to === y && done[x] === y - 1) { done[x] = y; continue; }
      const dot = dots[y * width + x]!;
      for (let n = Math.min(to, done[x]! + 1); n <= to; n++) dots[n * width + x] = dot;
      done[x] = to;
    }
  }
  g.putImageData(image, 0, 0);
  return (x, y) => (hills[Math.max(0, Math.min(h - 1, Math.floor((y - t) / cell))) * w + Math.max(0, Math.min(w - 1, Math.floor((x - l) / cell)))] ?? 0) * high;
}

/** 높이 안개: 땅에서 멀어질수록 옅어지는 안개의 막을 줄마다 한 장씩 세운다. 물체와 번갈아 그리면 밑동만 잠기고 꼭대기는 솟는다. wet: 칸마다의 짙기, color: 칸마다의 색. j번째 줄의 막을 그리는 함수를 준다 */
export function veils(wet: Float32Array, w: number, h: number, cell: number, l: number, t: number, width: number, color: (i: number) => string): (g: G, j: number) => void {
  const ROWS = 9, [c, q] = sheet(w, h * ROWS), image = q.createImageData(w, h * ROWS);
  for (let j = 0; j < h; j++) for (let x = 0; x < w; x++) { const i = j * w + x, rgb = color(i).split(',').map(Number); for (let n = 1; n < ROWS - 1; n++) image.data.set([...rgb, wet[i]! * Math.exp(-Math.max(0, ROWS - 3 - n) / 2) * 34], ((j * ROWS + n) * w + x) * 4); }
  q.putImageData(image, 0, 0);
  return (g, j) => g.drawImage(c, 0, j * ROWS, w, ROWS, l, t + j * cell - (ROWS - 2) * cell, width, ROWS * cell);
}

/** 부드러운 그림자: 윤곽(cast)을 오른쪽 아래로 눕혀 작은 캔버스에 모으고, 크게 늘려 끝이 번지게 깐다(lay). 더 작은 것이 더 넓게 번진다 */
export function shadows(l: number, t: number, width: number, height: number) {
  const [c, sq] = sheet(width / 4, height / 4);
  return {
    sq,
    cast: (x: number, y: number, paint: () => void) => { sq.setTransform(1 / 4, 0, -0.5 / 4, -0.24 / 4, (x - l) / 4, (y - t) / 4); paint(); },
    lay: (g: G) => {
      sq.setTransform(1, 0, 0, 1, 0, 0); sq.globalCompositeOperation = 'source-in'; sq.fillStyle = '#0a0c10'; sq.fillRect(0, 0, c.width, c.height);
      const [wide, wq] = sheet(width / 10, height / 10); wq.imageSmoothingQuality = 'high'; wq.drawImage(c, 0, 0, wide.width, wide.height);
      for (const [i, a] of [[c, 0.24], [wide, 0.3]] as const) { g.globalAlpha = a; g.drawImage(i, l, t, width, height); }
      g.globalAlpha = 1;
    },
  };
}

/** 블룸: 빛나는 곳(hot)을 점점 작게 줄였다 늘려 겹쳐 둘레로 번지게 한다. d: hot의 한 화소가 몇 px인지 */
export function spread(hot: HTMLCanvasElement, to: HTMLCanvasElement, d: number): void {
  to.width = hot.width; to.height = hot.height;
  const g = to.getContext('2d')!; g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high';
  let from = hot;
  for (const [n, a] of [[8, 0.8], [20, 0.9], [40, 0.8]] as const) { const [c, q] = sheet(hot.width * d / n, hot.height * d / n); q.imageSmoothingQuality = 'high'; q.drawImage(from, 0, 0, c.width, c.height); g.globalAlpha = a; g.drawImage(c, 0, 0, to.width, to.height); from = c; }
}
