/* 마을의 땅과 둘레의 풍경. 종족마다 다른 땅 위에 산, 숲, 바위 조각을 건물과 같은 각도로 세우고, 먼 것부터 차례로 그린다 */
import { memo, useEffect, useRef } from 'react';
import { VILLAGE, type Layout } from '../content/village.ts';
import { lit, PIECES, relief, scatter } from './scatter.ts';
import { building } from './parts.tsx';

/** 멀리 있는 것을 덮는 옅은 안개의 색 */
const HAZE: Record<string, string> = { human: '190,214,226', elf: '178,212,190', darkelf: '74,58,104', dwarf: '196,208,220', orc: '222,176,140', beast: '236,206,150', dragon: '170,150,150', angel: '244,238,214', demon: '110,34,22', undead: '132,148,142' };

/** 밟아 다져진 길과 마당의 색 */
const ROAD: Record<string, string> = { human: '214,190,150', elf: '206,206,150', darkelf: '150,122,196', dwarf: '196,196,200', orc: '176,96,62', beast: '232,204,140', dragon: '150,74,58', angel: '255,250,236', demon: '168,58,34', undead: '156,168,156' };

/** 종족마다의 하늘: [높은 하늘, 햇빛]. 하늘 사진(HDRI) 대신 색으로 둘러싼 빛을 낸다. 볕은 햇빛색을, 그늘은 하늘색을 받고, 지평선은 안개색(HAZE)이다 */
const SKY: Record<string, [number[], number[]]> = { human: [[74, 128, 190], [255, 240, 205]], elf: [[70, 140, 150], [244, 250, 200]], darkelf: [[26, 16, 58], [196, 160, 255]], dwarf: [[96, 122, 156], [255, 236, 210]], orc: [[150, 74, 52], [255, 206, 160]], beast: [[104, 148, 190], [255, 228, 170]], dragon: [[58, 40, 52], [255, 176, 130]], angel: [[92, 150, 220], [255, 250, 225]], demon: [[44, 10, 14], [255, 140, 90]], undead: [[52, 66, 66], [214, 232, 214]] };
/** 땅의 거칠기. 대리석, 젖은 늪, 화산암과 수정 동굴은 매끈하고 흙과 풀은 거칠다 */
export const ROUGH: Record<string, number> = { human: 0.9, elf: 0.8, darkelf: 0.5, dwarf: 0.65, orc: 0.95, beast: 0.95, dragon: 0.5, angel: 0.4, demon: 0.55, undead: 0.5 };

const cache = new Map<string, Promise<HTMLImageElement | null>>();
const load = (src: string) => { let p = cache.get(src); if (!p) { p = new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => { cache.delete(src); done(null); }; i.src = src; }); cache.set(src, p); } return p; };

const W = 96, H = 48, side = VILLAGE / 2; // 풍경은 마을 좌표의 두 배 크기로 잰다

/** 건물이 화면에서 차지하는 자리 [가운데, 바닥, 폭, 높이]와 길. 마을 안의 바위와 풀은 여기를 비켜 선다 */
export const rooms = (plan: Layout) => ({
  boxes: Object.entries(plan.spots).flatMap(([id, l]) => l.map(p => { const s = building(id).size; return [(p.x - p.y) * W / 4, (p.x + p.y + 2 * s - VILLAGE) * H / 4, s * W / 2, s * W / 2] as const; })),
  roads: plan.roads.map(r => r.map(n => n / 2)),
});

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

/** width, height: 확대하기 전의 풍경 전체의 크기(px) */
export const Scenery = memo(function Scenery({ race, seed, plan, width, height, zoom }: { race: string; seed: string; plan: Layout; width: number; height: number; zoom: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // 아이폰의 캔버스 한도(약 1,600만 화소)와 메모리를 넘지 않게 선명도를 줄인다. 확대해도 값이 같으면 다시 그리지 않는다
  const k = Math.min(zoom * Math.min(devicePixelRatio, 2), Math.sqrt(9e6 / (width * height)));
  useEffect(() => {
    let gone = false;
    void Promise.all([load(`vg-${race}.jpg`), ...PIECES.map(p => load(`v-${race}-${p.n}.webp`))]).then(([ground, ...art]) => {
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
      // 땅의 굴곡. 8px마다 한 칸을 재고 부드럽게 늘린다
      const rw = Math.ceil(width / 8), rh = Math.ceil(height / 8), soil = document.createElement('canvas'); soil.width = rw; soil.height = rh;
      const sg = soil.getContext('2d')!, px = sg.createImageData(rw, rh);
      relief(seed, rw, rh).forEach((n, i) => px.data.set(n > 0 ? [...sun, n * 90] : [...shade, -n * 105], i * 4));
      sg.putImageData(px, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(soil, l, t, width, height);
      const road = ROAD[race] ?? ROAD.human!;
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
      // 나뭇잎에 스민 볕(서브서피스 스캐터링). 좌우를 뒤집은 나무도 볕은 화면의 왼쪽 위에서 든다
      const leafy = (i: HTMLImageElement, flip: boolean) => {
        const c = document.createElement('canvas'), w = c.width = i.naturalWidth, h = c.height = i.naturalHeight, q = c.getContext('2d')!, x = flip ? w * 0.75 : w * 0.25;
        q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-atop';
        const d = q.createRadialGradient(x, h * 0.15, 0, x, h * 0.15, Math.max(w, h) * 0.75);
        d.addColorStop(0, `rgba(${sun},.34)`); d.addColorStop(1, `rgba(${sun},0)`);
        q.fillStyle = d; q.fillRect(0, 0, w, h);
        return c;
      };
      const tree = art[2], trees = tree && [leafy(tree, false), leafy(tree, true)];
      const ratio = (n: number) => { const i = art[n - 1]; return i ? i.naturalHeight / i.naturalWidth : 1; };
      for (const o of scatter(seed, side, width / 2, height / 2, W, H, ratio, rooms(plan))) {
        const i = art[o.n - 1]; if (!i) continue;
        const x = (o.x - o.y) * W / 2, y = (o.x + o.y - side) * H / 2, h = o.w * ratio(o.n), base = y + o.w * 0.17;
        g.save(); g.translate(x + o.w * 0.14, y + o.w * 0.05); g.scale(1, 0.42);
        const d = g.createRadialGradient(0, 0, o.w * 0.2, 0, 0, o.w * 0.58);
        d.addColorStop(0, 'rgba(10,14,10,.55)'); d.addColorStop(0.45, 'rgba(10,14,10,.26)'); d.addColorStop(0.75, 'rgba(10,14,10,.08)'); d.addColorStop(1, 'rgba(10,14,10,0)');
        g.fillStyle = d; g.beginPath(); g.arc(0, 0, o.w * 0.58, 0, 7); g.fill(); g.restore();
        g.save(); g.translate(x, base - h); if (o.flip) g.scale(-1, 1); g.drawImage(o.n === 3 && trees ? trees[o.flip ? 1 : 0]! : i, -o.w / 2, 0, o.w, h); g.restore();
      }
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
    });
    return () => { gone = true; };
  }, [race, seed, plan, width, height, k]);
  return <canvas ref={ref} aria-hidden="true" />;
});

/** 공기에 떠다니는 것: [색, 크기(px), 가로로 흐르는 거리, 세로로 흐르는 거리(vh)]. 사람 꽃가루, 엘프 반딧불, 다크엘프 포자, 드워프 눈, 오크와 야수 흙먼지, 용과 악마 불티, 천사 빛 가루, 언데드 재 */
export const MOTES: Record<string, [string, number, number, number]> = { human: ['255,246,200', 4, 16, -8], elf: ['214,255,140', 6, 8, -14], darkelf: ['190,140,255', 6, 5, -20], dwarf: ['255,255,255', 5, 12, 36], orc: ['236,176,120', 5, 34, -4], beast: ['250,220,150', 4, 30, 6], dragon: ['255,140,60', 5, 10, -36], angel: ['255,244,190', 6, 4, 16], demon: ['255,96,40', 5, 8, -40], undead: ['196,206,196', 4, 14, 22] };

/** 화면에 덮는 공기: 땅과 건물의 색조를 묶는 색보정, 왼쪽 위에서 드는 빛줄기, 떠다니는 입자. 투명도와 위치만 움직여 아이폰에서도 가볍다 */
export const Air = memo(function Air({ race }: { race: string }) {
  const [color, size, dx, dy] = MOTES[race] ?? MOTES.human!, [sky, sun] = SKY[race] ?? SKY.human!;
  return (
    <div className="air" aria-hidden="true" style={{ '--sun': sun.join(), '--shade': sky.map(n => Math.round(n * 0.35)).join(), '--mote': color, '--dx': `${dx}vw`, '--dy': `${dy}vh` } as React.CSSProperties}>
      <div className="grade" />
      <div className="rays" />
      {Array.from({ length: 18 }, (_, i) => { const far = 0.5 + i * 37 % 10 / 10; return <i key={i} style={{ left: `${i * 61 % 100}%`, top: `${i * 47 % 100}%`, width: size * far, height: size * far, animationDuration: `${9 + i * 5 % 8}s`, animationDelay: `${-i * 1.7}s` }} />; })}
    </div>
  );
});
