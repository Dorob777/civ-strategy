/* 마을의 땅과 둘레의 풍경. 종족마다 다른 땅 위에 산, 숲, 바위 조각을 건물과 같은 각도로 세우고, 먼 것부터 차례로 그린다 */
import { memo, useEffect, useRef, type RefObject } from 'react';
import { VILLAGE, type Layout } from '../content/village.ts';
import { flowMap, palette, pour, ripple } from './flow.ts';
import { heave, lamp, load, shadows, spread, sprigs, KINDS, stamp, veils } from './paint.ts';
import { lit, mist, PIECES, relief, scatter, sow, terrain } from './scatter.ts';
import { rampart, STYLES, type Face, type Stuff } from './model.ts';
import { building } from './parts.tsx';

/** 멀리 있는 것을 덮는 옅은 안개의 색 */
export const HAZE: Record<string, string> = { human: '190,214,226', elf: '178,212,190', darkelf: '74,58,104', dwarf: '196,208,220', orc: '222,176,140', beast: '236,206,150', dragon: '170,150,150', angel: '244,238,214', demon: '110,34,22', undead: '132,148,142' };

/** 밟아 다져진 길과 마당의 색 */
const ROAD: Record<string, string> = { human: '214,190,150', elf: '206,206,150', darkelf: '150,122,196', dwarf: '196,196,200', orc: '176,96,62', beast: '232,204,140', dragon: '150,74,58', angel: '255,250,236', demon: '168,58,34', undead: '156,168,156' };

/** 종족마다의 하늘: [높은 하늘, 햇빛]. 하늘 사진(HDRI) 대신 색으로 둘러싼 빛을 낸다. 볕은 햇빛색을, 그늘은 하늘색을 받고, 지평선은 안개색(HAZE)이다 */
const SKY: Record<string, [number[], number[]]> = { human: [[74, 128, 190], [255, 240, 205]], elf: [[70, 140, 150], [244, 250, 200]], darkelf: [[26, 16, 58], [196, 160, 255]], dwarf: [[96, 122, 156], [255, 236, 210]], orc: [[150, 74, 52], [255, 206, 160]], beast: [[104, 148, 190], [255, 228, 170]], dragon: [[58, 40, 52], [255, 176, 130]], angel: [[92, 150, 220], [255, 250, 225]], demon: [[44, 10, 14], [255, 140, 90]], undead: [[52, 66, 66], [214, 232, 214]] };
/** 땅의 거칠기. 대리석, 젖은 늪, 화산암과 수정 동굴은 매끈하고 흙과 풀은 거칠다 */
export const ROUGH: Record<string, number> = { human: 0.9, elf: 0.8, darkelf: 0.5, dwarf: 0.65, orc: 0.95, beast: 0.95, dragon: 0.5, angel: 0.4, demon: 0.55, undead: 0.5 };

const CELL = 8, RISE = 100; // 땅을 재는 칸의 크기와 가장 높은 언덕의 높이(px)

const W = 96, H = 48, side = VILLAGE / 2; // 풍경은 마을 좌표의 두 배 크기로 잰다

/** 건물이 화면에서 차지하는 자리 [가운데, 바닥, 폭, 높이]와 길. 마을 안의 바위와 풀은 여기를 비켜 선다 */
export const rooms = (plan: Layout) => ({
  boxes: Object.entries(plan.spots).flatMap(([id, l]) => l.map(p => { const s = building(id).size; return [(p.x - p.y) * W / 4, (p.x + p.y + 2 * s - VILLAGE) * H / 4, s * W / 2, s * W / 2] as const; })),
  roads: plan.roads.map(r => r.map(n => n / 2)),
  walls: plan.walls.map((a, i) => { const b = plan.walls[(i + 1) % plan.walls.length]!; return [a.x / 2, a.y / 2, b.x / 2, b.y / 2]; }),
  river: plan.river,
});

/** 숲과 바위까지 빛나는 종족. 나머지는 단풍이나 짚이 빛나 보이지 않게 건물의 불빛만 번진다 */
const WILD = ['demon', 'dragon', 'darkelf', 'orc', 'dwarf'];

/** 이어 붙여 빛을 입힌 땅. 계산이 무거워 마지막 종족의 것을 남겨 두고 다시 쓴다 */
let last: { race: string; m: HTMLCanvasElement } | null = null;
function soilOf(race: string, ground: HTMLImageElement): HTMLCanvasElement {
  if (last?.race === race) return last.m;
  const n = ground.naturalWidth, m = document.createElement('canvas'); m.width = m.height = n * 2;
  const q = m.getContext('2d')!;
  for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) { q.setTransform(x, 0, 0, y, x < 0 ? n * 2 : 0, y < 0 ? n * 2 : 0); q.drawImage(ground, 0, 0); }
  // 바닥 그림의 밝기를 높이로 보고 노멀 맵 조명을 입혀 흙과 풀의 결을 살린다. 눕힌 그림에서 화면의 왼쪽 위는 그림의 왼쪽이다
  const skin = q.getImageData(0, 0, n * 2, n * 2), d = skin.data, high = new Float32Array(n * n * 4), rough = new Float32Array(n * n * 4), base = ROUGH[race] ?? 0.9;
  for (let i = 0; i < high.length; i++) high[i] = (d[i * 4]! + d[i * 4 + 1]! + d[i * 4 + 2]!) / 765;
  // 색이 옅은 곳은 돌이나 물, 짙은 곳은 흙이나 풀로 보고 거칠기를 달리한다
  for (let i = 0; i < high.length; i++) { const r = d[i * 4]!, g = d[i * 4 + 1]!, b = d[i * 4 + 2]!, top = Math.max(r, g, b); rough[i] = Math.min(1, base * (0.7 + (top ? (top - Math.min(r, g, b)) / top : 1))); }
  lit(high, n * 2, n * 2, -0.7, 0, 5, rough).forEach((s, i) => { const f = 1 + s * 0.22; for (let k = 0; k < 3; k++) d[i * 4 + k] = d[i * 4 + k]! * f; });
  q.putImageData(skin, 0, 0);
  last = { race, m };
  return m;
}

/** 규칙으로 만든 PBR 재질. 돌이나 기와를 줄마다 어긋나게 쌓아 색, 높이(노멀 맵), 거칠기, 틈의 어둠(AO)을 따로 만들고 빛을 계산해 입힌다. rough: 평균 거칠기(0~1), metal: 금속이면 반짝임이 제 색을 띤다 */
function surface(color: string, wide: number, tall: number, rough: number, metal = false): HTMLCanvasElement {
  const n = 192, c = document.createElement('canvas'), q = c.getContext('2d')!; c.width = c.height = n;
  const base = color.split(',').map(Number), skin = q.createImageData(n, n), high = new Float32Array(n * n), coarse = new Float32Array(n * n), tone = new Float32Array(n * n), dark = new Float32Array(n * n);
  const rnd = (x: number, y: number) => { let v = Math.imul(x + 7, 374761393) ^ Math.imul(y + 13, 668265263); v = Math.imul(v ^ v >>> 13, 1103515245); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
  const stain = relief(color, n, n); // 비바람에 낡은 얼룩
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, row = Math.floor(y / tall), u = (x + row % 2 * wide / 2) % n, col = Math.floor(u / wide), edge = Math.min(u % wide, wide - u % wide, y % tall, tall - y % tall), one = rnd(col, row), grain = rnd(x + 900, y);
    const round = Math.min(1, edge / 3); // 모서리가 닳은 돌. 틈은 낮고 어둡다
    high[i] = round * (0.5 + one * 0.25) + grain * 0.09;
    coarse[i] = Math.min(1, round < 0.4 ? 1 : rough * (0.75 + one * 0.4) + grain * 0.06);
    tone[i] = 0.86 + (one - 0.5) * 0.3 + (grain - 0.5) * 0.1 + stain[i]! * 0.1; dark[i] = 0.55 + 0.45 * round;
  }
  lit(high, n, n, -0.5, -0.55, 1.6, coarse).forEach((s, i) => {
    const light = tone[i]! * dark[i]! * (1 + Math.min(s, 0.5) * 0.4), shine = Math.max(0, s - 0.15) * (1 - coarse[i]!) * (metal ? 230 : 120);
    base.forEach((v, k) => { skin.data[i * 4 + k] = v * light * (metal ? 0.85 : 1) + shine * (metal ? v / 255 : 1); }); skin.data[i * 4 + 3] = 255;
  });
  q.putImageData(skin, 0, 0);
  return c;
}

/** width, height: 확대하기 전의 풍경 전체의 크기(px). casts: 그림자를 드리울 건물들 [그림, 가운데 x, 바닥 y, 폭, 높이]의 JSON. 글자로 받아야 값이 같을 때 다시 그리지 않는다. glow: 건물 위에 덮는 빛 번짐(블룸)의 캔버스 */
export const Scenery = memo(function Scenery({ race, age, level, seed, plan, casts, glow, width, height, zoom }: { race: string; age: string; level: number; seed: string; plan: Layout; casts: string; glow: RefObject<HTMLCanvasElement | null>; width: number; height: number; zoom: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // 아이폰의 캔버스 한도(약 1,600만 화소)와 메모리를 넘지 않게 선명도를 줄인다. 확대해도 값이 같으면 다시 그리지 않는다
  const k = Math.min(zoom * Math.min(devicePixelRatio, 2), Math.sqrt(9e6 / (width * height)));
  useEffect(() => {
    let gone = false;
    const homes = JSON.parse(casts) as [string, number, number, number, number][];
    void Promise.all([Promise.all([load(`vg-${race}.jpg`), ...PIECES.map(p => load(`v-${race}-${p.n}.webp`))]), Promise.all(homes.map(h => load(h[0])))]).then(([[ground, ...art], faces]) => {
      const c = ref.current;
      if (gone || !c) return;
      c.width = Math.round(width * k); c.height = Math.round(height * k);
      const g = c.getContext('2d')!;
      g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); // 원점은 마을 한가운데
      const l = -width / 2, t = -height / 2;
      if (ground) {
        // 뒤집어 이어 붙여 이음매를 없애고, 건물과 같은 각도로 눕힌다
        const n = ground.naturalWidth, m = soilOf(race, ground);
        const p = g.createPattern(m, 'repeat')!, a = W * 2 / n; // 그림 한 장이 거리 4
        p.setTransform(new DOMMatrix([a, a * H / W, -a, a * H / W, 0, 0]));
        g.fillStyle = p; g.fillRect(l, t, width, height);
      }
      const [sky, sun] = SKY[race] ?? SKY.human!, shade = sky.map(n => n * 0.16);
      // 땅의 굴곡. 한 칸씩 재고 부드럽게 늘린다
      const rw = Math.ceil(width / CELL), rh = Math.ceil(height / CELL), hills = terrain(seed, rw, rh, CELL, side, W, H, [plan.river, [...plan.walls, plan.walls[0]!].map(p => [(p.x - p.y) * W / 4, (p.x + p.y - VILLAGE) * H / 4])]), soil = document.createElement('canvas'); soil.width = rw; soil.height = rh;
      const sg = soil.getContext('2d')!, px = sg.createImageData(rw, rh);
      relief(seed, rw, rh, hills).forEach((n, i) => px.data.set(n > 0 ? [...sun, n * 90] : [...shade, -n * 105], i * 4));
      sg.putImageData(px, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(soil, l, t, width, height);
      const road = ROAD[race] ?? ROAD.human!, bare = road.split(',').map(Number);
      // 높은 곳은 풀이 벗겨져 흙과 돌이 드러난다
      hills.forEach((n, i) => px.data.set([...bare, Math.max(0, n - 0.35) * 150], i * 4));
      sg.putImageData(px, 0, 0); g.drawImage(soil, l, t, width, height);
      // 같은 건물이 모인 구역의 마당
      for (const [x, y, rx, ry] of plan.yards) {
        g.save(); g.translate((x - y) * W / 4, (x + y - VILLAGE) * H / 4); g.scale(1, ry / rx);
        const d = g.createRadialGradient(0, 0, rx * 0.35, 0, 0, rx);
        d.addColorStop(0, `rgba(${road},.3)`); d.addColorStop(1, `rgba(${road},0)`);
        g.fillStyle = d; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
      }
      // 밟아 다져진 길. 굵기가 다른 선을 겹쳐 가장자리를 흐린다
      g.save(); g.transform(W / 4, H / 4, -W / 4, H / 4, 0, -side * H / 2); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = `rgba(${road},.1)`;
      for (const thick of [3, 2.6, 2.2, 1.8, 1.4]) for (const wide of [1, 0.6]) { g.lineWidth = thick * wide; g.beginPath(); for (const [x1, y1, x2, y2, w] of plan.roads) if (w === wide) { g.moveTo(x1, y1); g.lineTo(x2, y2); } g.stroke(); }
      g.restore();
      const rise = heave(g, hills, rw, rh, CELL, RISE, k, l, t);
      // 강바닥을 오려 내어 밑에 깔린 River가 비치게 한다. 물가는 젖은 흙빛이다
      g.save(); g.lineJoin = 'round'; g.beginPath(); for (const [x, y] of plan.river) g.lineTo(x, y);
      for (const [thick, a] of [[86, 0.1], [78, 0.14], [70, 0.2]] as const) { g.lineWidth = thick; g.strokeStyle = `rgba(28,20,12,${a})`; g.stroke(); }
      g.globalCompositeOperation = 'destination-out'; for (const [thick, a] of [[62, 0.35], [58, 0.5], [54, 1]] as const) { g.lineWidth = thick; g.strokeStyle = `rgba(0,0,0,${a})`; g.stroke(); } g.restore();
      // 나뭇잎에 스민 볕(서브서피스 스캐터링). 좌우를 뒤집은 나무도 볕은 화면의 왼쪽 위에서 든다
      const leafy = (i: HTMLImageElement, flip: boolean) => {
        const c = document.createElement('canvas'), w = c.width = i.naturalWidth, h = c.height = i.naturalHeight, q = c.getContext('2d')!, x = flip ? w * 0.75 : w * 0.25;
        q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-atop';
        const d = q.createRadialGradient(x, h * 0.15, 0, x, h * 0.15, Math.max(w, h) * 0.75);
        d.addColorStop(0, `rgba(${sun},.34)`); d.addColorStop(1, `rgba(${sun},0)`);
        q.fillStyle = d; q.fillRect(0, 0, w, h);
        return c;
      };
      // 규칙으로 만든 성벽. 면마다 재질을 기울여 입히고 받는 빛만큼 밝힌다
      const style = STYLES[race] ?? STYLES.human!, tile = (i: HTMLCanvasElement) => g.createPattern(i, 'repeat')!;
      const stuff: Record<Stuff, CanvasPattern | string> = { wall: tile(surface(style.wall, 32, 16, ROUGH[race] ?? 0.9)), roof: tile(surface(style.roof, 12, 12, style.metal ? 0.3 : 0.65, style.metal)), wood: tile(surface(style.stakes ? style.wall : '122,92,64', 12, 96, 0.95)), trim: `rgb(${style.wall})`, dark: '#120d0a' };
      const draw = (g: CanvasRenderingContext2D, { at, light, stuff: kind }: Face) => {
        const a = at[0]!, b = at[1]!, d = at[3]!, fill = stuff[kind], ys = at.map(p => p[1]!), high = Math.min(...ys), low = Math.max(...ys);
        g.beginPath(); for (const [x, y] of at) g.lineTo(x, y); g.closePath();
        if (typeof fill !== 'string') { const w = Math.hypot(b[0]! - a[0]!, (b[1]! - a[1]!) * 2) || 1, h = Math.hypot(d[0]! - a[0]!, d[1]! - a[1]!) || 1, k = 0.3; fill.setTransform(new DOMMatrix([(b[0]! - a[0]!) / w * k, (b[1]! - a[1]!) / w * k, (a[0]! - d[0]!) / h * k, (a[1]! - d[1]!) / h * k, d[0]!, d[1]!])); }
        g.fillStyle = fill; g.fill();
        if (kind === 'dark') return;
        // 볕이 닿지 않는 면과 땅에 가까운 아래쪽이 어둡다. 면 사이의 틈은 같은 색의 가는 선으로 메운다
        const e = g.createLinearGradient(0, high, 0, low + 0.1), dim = (1 - light) * 0.4;
        e.addColorStop(0, `rgba(24,18,12,${dim})`); e.addColorStop(1, `rgba(24,18,12,${dim + 0.2})`);
        g.fillStyle = e; g.fill();
        if (light > 0.6) { g.fillStyle = `rgba(${sun},${(light - 0.6) * 0.5})`; g.fill(); }
      };
      // 앰비언트 오클루전: 성벽이 땅에 닿는 곳은 하늘빛이 덜 들어 어둡다
      g.save(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(10,14,10,.13)'; g.beginPath();
      for (const p of plan.walls) { const x = (p.x - p.y) * W / 4, y = (p.x + p.y - VILLAGE) * H / 4; g.lineTo(x + 2, y + 2); }
      g.closePath(); for (const w of [30, 23, 16, 9]) { g.lineWidth = w; g.stroke(); } g.restore();
      // 인스턴싱: 모양마다 한 번만 그려 두고 자리마다 찍는다
      const { models, parts } = rampart(plan.walls, plan.gate, plan.bridge, race, age, level), blocks = models.map(faces => {
        const xs = faces.flatMap(f => f.at.map(p => p[0])), ys = faces.flatMap(f => f.at.map(p => p[1]));
        return stamp(k, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), q => faces.forEach(f => draw(q, f)));
      });
      const { bushes, tufts } = sprigs(race, k);
      const green = sow(seed, side, width / 2, height / 2, W, H, rooms(plan), KINDS);
      const veil = veils(mist(seed, rw, rh, CELL, side, W, H, hills, plan.river), rw, rh, CELL, l, t, width, () => HAZE[race] ?? HAZE.human!);
      let built = 0, sown = 0, hung = 0;
      /** 마을 좌표의 깊이가 until보다 먼 성벽과 풀을 차례로 찍는다 */
      const build = (until: number) => {
        for (;;) {
          const p = parts[built], q = green[sown], a = p ? p.x + p.y : Infinity, b = q ? (q.x + q.y) * 2 : Infinity;
          const fogY = t + hung * CELL, d = hung < rh ? (fogY * 2 / H + side) * 2 : Infinity;
          if (Math.min(a, b, d) >= until) return;
          if (d < Math.min(a, b)) { veil(g, hung++); continue; }
          const o = a <= b ? { x: p!.x / 2, y: p!.y / 2 } : q!, x = (o.x - o.y) * W / 2, low = (o.x + o.y - side) * H / 2, y = low - rise(x, low);
          if (a <= b) { blocks[p!.model]!(g, x, y); built++; } else { (q!.bush ? bushes : tufts)[q!.kind]!(g, x, y); sown++; }
        }
      };
      const tree = art[2], trees = tree && [leafy(tree, false), leafy(tree, true)];
      const ratio = (n: number) => { const i = art[n - 1]; return i ? i.naturalHeight / i.naturalWidth : 1; };
      const placed = scatter(seed, side, width / 2, height / 2, W, H, ratio, rooms(plan));
      // 부드러운 그림자: 건물, 성벽, 나무의 윤곽대로 드리운다
      const { sq, cast, lay } = shadows(l, t, width, height);
      homes.forEach(([, x, y, w, h], n) => { const i = faces[n]; if (!i) return; const s = Math.min(w / i.naturalWidth, h / i.naturalHeight); cast(x, y - w * 0.12, () => sq.drawImage(i, -i.naturalWidth * s / 2, -i.naturalHeight * s, i.naturalWidth * s, i.naturalHeight * s)); });
      for (const p of parts) if (p.x !== plan.bridge.x || p.y !== plan.bridge.y) { const x = (p.x - p.y) * W / 4, y = (p.x + p.y - VILLAGE) * H / 4; cast(x, y - rise(x, y), () => blocks[p.model]!(sq, 0, 0)); }
      for (const o of placed) { const i = art[o.n - 1], x = (o.x - o.y) * W / 2, y = (o.x + o.y - side) * H / 2; if (i) cast(x, y - rise(x, y) + o.w * 0.06, () => sq.drawImage(i, -o.w / 2, -o.w * ratio(o.n), o.w, o.w * ratio(o.n))); }
      lay(g);
      for (const o of placed) {
        build((o.x + o.y) * 2);
        const i = art[o.n - 1]; if (!i) continue;
        const x = (o.x - o.y) * W / 2, low = (o.x + o.y - side) * H / 2, y = low - rise(x, low), h = o.w * ratio(o.n), base = y + o.w * 0.17;
        g.save(); g.translate(x + o.w * 0.03, y + o.w * 0.05); g.scale(1, 0.42);
        const d = g.createRadialGradient(0, 0, o.w * 0.2, 0, 0, o.w * 0.5);
        d.addColorStop(0, 'rgba(10,14,10,.55)'); d.addColorStop(0.45, 'rgba(10,14,10,.26)'); d.addColorStop(0.75, 'rgba(10,14,10,.08)'); d.addColorStop(1, 'rgba(10,14,10,0)');
        g.fillStyle = d; g.beginPath(); g.arc(0, 0, o.w * 0.5, 0, 7); g.fill(); g.restore();
        g.save(); g.translate(x, base - h); if (o.flip) g.scale(-1, 1); g.drawImage(o.n === 3 && trees ? trees[o.flip ? 1 : 0]! : i, -o.w / 2, 0, o.w, h); g.restore();
      }
      build(Infinity);
      const haze = HAZE[race] ?? HAZE.human!, fog = g.createLinearGradient(0, t, 0, t + height * 0.42);
      fog.addColorStop(0, `rgba(${haze},.72)`); fog.addColorStop(1, `rgba(${haze},0)`);
      g.fillStyle = fog; g.fillRect(l, t, width, height);
      // 마을 뒤쪽 끝의 하늘과 구름
      const top = Math.max(120, height / 2 - side * H / 2 - 90), air = g.createLinearGradient(0, t, 0, t + top);
      air.addColorStop(0, `rgb(${sky})`); air.addColorStop(0.55, `rgba(${haze},.95)`); air.addColorStop(1, `rgba(${haze},0)`);
      g.fillStyle = air; g.fillRect(l, t, width, top);
      const ch = Math.ceil(top / 8), cloud = document.createElement('canvas'); cloud.width = rw; cloud.height = ch;
      const cg = cloud.getContext('2d')!, cp = cg.createImageData(rw, ch);
      relief(`${seed}sky`, rw, ch).forEach((n, i) => cp.data.set([...sun, Math.max(0, n) * 170 * (1 - i / rw / ch)], i * 4));
      cg.putImageData(cp, 0, 0); g.drawImage(cloud, l, t, width, top);
      // 이미시브와 블룸: 빛나는 곳만 모아 점점 작게 줄였다 늘려 겹치면 둘레로 번진다
      const bloom = glow.current; if (!bloom) return;
      const hot = document.createElement('canvas'), hq = hot.getContext('2d')!; hot.width = Math.ceil(width / 2); hot.height = Math.ceil(height / 2);
      hq.setTransform(0.5, 0, 0, 0.5, width / 4, height / 4);
      if (WILD.includes(race)) for (const o of placed) { const i = art[o.n - 1], x = (o.x - o.y) * W / 2, y = (o.x + o.y - side) * H / 2, h = o.w * ratio(o.n); if (!i) continue; hq.save(); hq.translate(x, y - rise(x, y) + o.w * 0.17 - h); if (o.flip) hq.scale(-1, 1); hq.drawImage(lamp(i), -o.w / 2, 0, o.w, h); hq.restore(); }
      if (race === 'demon' || race === 'dragon') { hq.strokeStyle = 'rgba(255,92,20,.3)'; hq.lineWidth = 46; hq.lineJoin = 'round'; hq.beginPath(); for (const [x, y] of plan.river) hq.lineTo(x, y); hq.stroke(); hq.clearRect((plan.bridge.x - plan.bridge.y) * W / 4 - 40, (plan.bridge.x + plan.bridge.y - VILLAGE) * H / 4 - 70, 80, 130); }
      homes.forEach(([, x, y, w, h], n) => { const i = faces[n]; if (!i) return; const s = Math.min(w / i.naturalWidth, h / i.naturalHeight); hq.drawImage(lamp(i), x - i.naturalWidth * s / 2, y - i.naturalHeight * s, i.naturalWidth * s, i.naturalHeight * s); });
      // 문과 창으로 새어 나오는 불빛
      const light = race === 'darkelf' ? '176,110,255' : race === 'undead' ? '150,230,170' : '255,176,84';
      for (const [, x, y, w] of homes) { const d = hq.createRadialGradient(x, y - w * 0.2, 0, x, y - w * 0.2, w * 0.42); d.addColorStop(0, `rgba(${light},.5)`); d.addColorStop(0.35, `rgba(${light},.2)`); d.addColorStop(1, `rgba(${light},0)`); hq.fillStyle = d; hq.fillRect(x - w, y - w, w * 2, w * 2); }
      spread(hot, bloom, 2);
    });
    return () => { gone = true; };
  }, [race, age, level, seed, plan, casts, glow, width, height, k]);
  return <><River race={race} line={plan.river} half={THICK} grain={3} x={-width / 2} y={-height / 2} width={width} height={height} /><canvas ref={ref} aria-hidden="true" /></>;
});

const THICK = 33; // 강폭의 절반(px)
/** 흐르는 강. 땅 그림 밑에 깔린다. (x, y)부터 width x height까지의 땅에 보이는 만큼만 그린다. grain: 강물 한 칸의 크기(px). 1초에 15번만 그리고, 화면 밖이면 쉬며, 움직임 줄이기를 켠 기기에서는 멈춰 있다 */
export const River = memo(function River({ race, line, half, grain, x, y, width, height }: { race: string; line: number[][]; half: number; grain: number; x: number; y: number; width: number; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null), ys = line.map(p => p[1]!), from = Math.floor(Math.max(y, Math.min(...ys) - half) / grain) * grain, w = Math.ceil(width / grain), h = Math.ceil((Math.min(y + height, Math.max(...ys) + half) - from) / grain);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const g = c.getContext('2d')!; c.width = w; c.height = h;
    const image = g.createImageData(w, h), out = new Uint32Array(image.data.buffer), flow = flowMap(line, half, w, h, grain, x, from), tile = ripple(), colors = palette(race), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, drawn = -Infinity, seen = true;
    const draw = (now: number) => {
      if (seen && now - drawn > 62) { drawn = now; pour(flow, tile, colors, now / 1000, out); g.putImageData(image, 0, 0); }
      if (!still) frame = requestAnimationFrame(draw);
    };
    const eye = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; }); eye.observe(c);
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); eye.disconnect(); };
  }, [race, line, half, grain, x, from, w, h]);
  return h > 0 && <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 'auto', left: 0, top: `${(from - y) / height * 100}%`, width: `${w * grain / width * 100}%`, height: `${h * grain / height * 100}%` }} />;
});

/** 공기에 떠다니는 것: [색, 크기(px), 가로로 흐르는 거리, 세로로 흐르는 거리(vh)]. 사람 꽃가루, 엘프 반딧불, 다크엘프 포자, 드워프 눈, 오크와 야수 흙먼지, 용과 악마 불티, 천사 빛 가루, 언데드 재 */
export const MOTES: Record<string, [string, number, number, number]> = { human: ['255,246,200', 4, 16, -8], elf: ['214,255,140', 6, 8, -14], darkelf: ['190,140,255', 6, 5, -20], dwarf: ['255,255,255', 5, 12, 36], orc: ['236,176,120', 5, 34, -4], beast: ['250,220,150', 4, 30, 6], dragon: ['255,140,60', 5, 10, -36], angel: ['255,244,190', 6, 4, 16], demon: ['255,96,40', 5, 8, -40], undead: ['196,206,196', 4, 14, 22] };

/** 화면에 덮는 공기: 땅과 건물의 색조를 묶는 색보정, 왼쪽 위에서 드는 빛줄기, 떠다니는 입자. 투명도와 위치만 움직여 아이폰에서도 가볍다 */
export const Air = memo(function Air({ race }: { race: string }) {
  const [color, size, dx, dy] = MOTES[race] ?? MOTES.human!, [sky, sun] = SKY[race] ?? SKY.human!;
  return (
    <div className="air" aria-hidden="true" style={{ '--sun': sun.join(), '--shade': sky.map(n => Math.round(n * 0.35)).join(), '--mote': color, '--dx': `${dx}vw`, '--dy': `${dy}vh` } as React.CSSProperties}>
      <div className="tone" />
      <div className="rays" />
      {Array.from({ length: 18 }, (_, i) => { const far = 0.5 + i * 37 % 10 / 10; return <i key={i} style={{ left: `${i * 61 % 100}%`, top: `${i * 47 % 100}%`, width: size * far, height: size * far, animationDuration: `${9 + i * 5 % 8}s`, animationDelay: `${-i * 1.7}s` }} />; })}
    </div>
  );
});
