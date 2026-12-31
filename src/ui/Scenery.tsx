/* 마을 둘레의 풍경. 종족마다 다른 땅 위에 산, 숲, 바위 조각을 건물과 같은 각도로 세우고, 먼 것부터 차례로 그린다 */
import { memo, useEffect, useRef } from 'react';
import { PIECES, scatter } from './scatter.ts';

/** 멀리 있는 것을 덮는 옅은 안개의 색 */
const HAZE: Record<string, string> = { human: '190,214,226', elf: '178,212,190', darkelf: '74,58,104', dwarf: '196,208,220', orc: '222,176,140', beast: '236,206,150', dragon: '170,150,150', angel: '244,238,214', demon: '110,34,22', undead: '132,148,142' };

const cache = new Map<string, Promise<HTMLImageElement | null>>();
const load = (src: string) => { let p = cache.get(src); if (!p) { p = new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => { cache.delete(src); done(null); }; i.src = src; }); cache.set(src, p); } return p; };

/** width, height: 풍경 전체의 크기, W, H: 타일 하나의 크기 (모두 확대하기 전의 px) */
export const Scenery = memo(function Scenery({ race, seed, side, width, height, zoom, W, H }: { race: string; seed: string; side: number; width: number; height: number; zoom: number; W: number; H: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false;
    void Promise.all([load(`vg-${race}.jpg`), ...PIECES.map(p => load(`v-${race}-${p.n}.webp`))]).then(([ground, ...art]) => {
      const c = ref.current;
      if (gone || !c) return;
      // 아이폰의 캔버스 한도(약 1,600만 화소)와 메모리를 넘지 않게 선명도를 줄인다
      const k = Math.min(zoom * Math.min(devicePixelRatio, 2), Math.sqrt(9e6 / (width * height)));
      c.width = Math.round(width * k); c.height = Math.round(height * k);
      const g = c.getContext('2d')!;
      g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); // 원점은 마을 한가운데
      const l = -width / 2, t = -height / 2;
      if (ground) {
        // 뒤집어 이어 붙여 이음매를 없애고, 타일과 같은 각도로 눕힌다
        const n = ground.naturalWidth, m = document.createElement('canvas'); m.width = m.height = n * 2;
        const q = m.getContext('2d')!;
        for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) { q.setTransform(x, 0, 0, y, x < 0 ? n * 2 : 0, y < 0 ? n * 2 : 0); q.drawImage(ground, 0, 0); }
        const p = g.createPattern(m, 'repeat')!, a = W * 2 / n; // 그림 한 장이 타일 네 칸
        p.setTransform(new DOMMatrix([a, a * H / W, -a, a * H / W, 0, 0]));
        g.fillStyle = p; g.fillRect(l, t, width, height);
      }
      const ratio = (n: number) => { const i = art[n - 1]; return i ? i.naturalHeight / i.naturalWidth : 1; };
      for (const o of scatter(seed, side, width / 2, height / 2, W, H, ratio)) {
        const i = art[o.n - 1]; if (!i) continue;
        const x = (o.x - o.y) * W / 2, y = (o.x + o.y - side) * H / 2, h = o.w * ratio(o.n), base = y + o.w * 0.17;
        g.save(); g.translate(x + o.w * 0.06, y + o.w * 0.03); g.scale(1, 0.42);
        const d = g.createRadialGradient(0, 0, o.w * 0.2, 0, 0, o.w * 0.58);
        d.addColorStop(0, 'rgba(10,14,10,.6)'); d.addColorStop(1, 'rgba(10,14,10,0)');
        g.fillStyle = d; g.beginPath(); g.arc(0, 0, o.w * 0.58, 0, 7); g.fill(); g.restore();
        g.save(); g.translate(x, base - h); if (o.flip) g.scale(-1, 1); g.drawImage(i, -o.w / 2, 0, o.w, h); g.restore();
      }
      const haze = HAZE[race] ?? HAZE.human!, fog = g.createLinearGradient(0, t, 0, t + height * 0.42);
      fog.addColorStop(0, `rgba(${haze},.72)`); fog.addColorStop(1, `rgba(${haze},0)`);
      g.fillStyle = fog; g.fillRect(l, t, width, height);
      // 성이 비슷한 색의 산에 묻히지 않게 바로 뒤를 옅게 가린다
      const cy = -side * H / 2, near = g.createRadialGradient(0, cy, 40, 0, cy, 250);
      near.addColorStop(0, `rgba(${haze},.6)`); near.addColorStop(1, `rgba(${haze},0)`);
      g.fillStyle = near; g.beginPath(); g.moveTo(-width, cy + width / 2); g.lineTo(0, cy); g.lineTo(width, cy + width / 2); g.lineTo(width, t); g.lineTo(-width, t); g.fill();
    });
    return () => { gone = true; };
  }, [race, seed, side, width, height, zoom, W, H]);
  return <canvas ref={ref} aria-hidden="true" />;
});
