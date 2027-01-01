/* 마을의 길, 성벽, 그림자와 하늘. 땅과 물과 나무는 Land가 밑에 깐다 */
import { memo, useEffect, useRef, type RefObject } from 'react';
import { VILLAGE, type Layout } from '../content/village.ts';
import { lamp, load, shadows, spread, stamp } from './paint.ts';
import { relief } from './scatter.ts';
import { rampart, STYLES, type Face, type Stuff } from './model.ts';

/** 멀리 있는 것을 덮는 옅은 안개의 색 */
export const HAZE: Record<string, string> = { human: '190,214,226', elf: '178,212,190', darkelf: '74,58,104', dwarf: '196,208,220', orc: '222,176,140', beast: '236,206,150', dragon: '170,150,150', angel: '244,238,214', demon: '110,34,22', undead: '132,148,142' };

/** 밟아 다져진 길과 마당의 색 */
const ROAD: Record<string, string> = { human: '214,190,150', elf: '206,206,150', darkelf: '150,122,196', dwarf: '196,196,200', orc: '176,96,62', beast: '232,204,140', dragon: '150,74,58', angel: '255,250,236', demon: '168,58,34', undead: '156,168,156' };

/** 종족마다의 하늘: [높은 하늘, 햇빛]. 하늘 사진(HDRI) 대신 색으로 둘러싼 빛을 낸다. 볕은 햇빛색을, 그늘은 하늘색을 받고, 지평선은 안개색(HAZE)이다 */
const SKY: Record<string, [number[], number[]]> = { human: [[74, 128, 190], [255, 240, 205]], elf: [[70, 140, 150], [244, 250, 200]], darkelf: [[26, 16, 58], [196, 160, 255]], dwarf: [[96, 122, 156], [255, 236, 210]], orc: [[150, 74, 52], [255, 206, 160]], beast: [[104, 148, 190], [255, 228, 170]], dragon: [[58, 40, 52], [255, 176, 130]], angel: [[92, 150, 220], [255, 250, 225]], demon: [[44, 10, 14], [255, 140, 90]], undead: [[52, 66, 66], [214, 232, 214]] };
/** 땅의 거칠기. 대리석, 젖은 늪, 화산암과 수정 동굴은 매끈하고 흙과 풀은 거칠다 */
export const ROUGH: Record<string, number> = { human: 0.9, elf: 0.8, darkelf: 0.5, dwarf: 0.65, orc: 0.95, beast: 0.95, dragon: 0.5, angel: 0.4, demon: 0.55, undead: 0.5 };

const CELL = 8, W = 96, H = 48, side = VILLAGE / 2; // 구름을 재는 칸의 크기(px). 풍경은 마을 좌표의 두 배 크기로 잰다

/** 블렌더로 돌, 기와, 나무판을 쌓아 구운 흑백 재질(x-*.jpg)에 종족의 색을 입힌다. metal: 금속이면 밝은 곳이 더 반짝인다 */
function surface(color: string, skin: HTMLImageElement | null, metal = false): HTMLCanvasElement {
  const c = document.createElement('canvas'), q = c.getContext('2d')!, n = c.width = c.height = 512, base = color.split(',').map(Number);
  if (!skin) { q.fillStyle = `rgb(${color})`; q.fillRect(0, 0, n, n); return c; }
  q.drawImage(skin, 0, 0, n, n);
  const image = q.getImageData(0, 0, n, n), d = image.data;
  for (let i = 0; i < d.length; i += 4) { const v = d[i]! / 168, shine = Math.max(0, v - 1) * (metal ? 190 : 40); for (let k = 0; k < 3; k++) d[i + k] = base[k]! * v + shine; }
  q.putImageData(image, 0, 0);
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
    void Promise.all([Promise.all(homes.map(h => load(h[0]))), Promise.all(['wall', 'roof', 'wood'].map(x => load(`x-${x}.jpg`)))]).then(([faces, [stone, tiles, planks]]) => {
      const c = ref.current;
      if (gone || !c) return;
      c.width = Math.round(width * k); c.height = Math.round(height * k);
      const g = c.getContext('2d')!;
      g.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); // 원점은 마을 한가운데
      const l = -width / 2, t = -height / 2;
      const [sky, sun] = SKY[race] ?? SKY.human!, road = ROAD[race] ?? ROAD.human!, rw = Math.ceil(width / CELL);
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
      // 규칙으로 만든 성벽. 면마다 재질을 기울여 입히고 받는 빛만큼 밝힌다
      const style = STYLES[race] ?? STYLES.human!, tile = (i: HTMLCanvasElement) => g.createPattern(i, 'repeat')!;
      const stuff: Record<Stuff, CanvasPattern | string> = { wall: tile(surface(style.wall, stone!)), roof: tile(surface(style.roof, tiles!, style.metal)), wood: tile(surface(style.stakes ? style.wall : '122,92,64', planks!)), trim: `rgb(${style.wall})`, dark: '#120d0a' };
      const draw = (g: CanvasRenderingContext2D, { at, light, stuff: kind }: Face) => {
        const a = at[0]!, b = at[1]!, d = at[3]!, fill = stuff[kind], ys = at.map(p => p[1]!), high = Math.min(...ys), low = Math.max(...ys);
        g.beginPath(); for (const [x, y] of at) g.lineTo(x, y); g.closePath();
        if (typeof fill !== 'string') { const w = Math.hypot(b[0]! - a[0]!, (b[1]! - a[1]!) * 2) || 1, h = Math.hypot(d[0]! - a[0]!, d[1]! - a[1]!) || 1, k = 0.18; fill.setTransform(new DOMMatrix([(b[0]! - a[0]!) / w * k, (b[1]! - a[1]!) / w * k, (a[0]! - d[0]!) / h * k, (a[1]! - d[1]!) / h * k, d[0]!, d[1]!])); }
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
      // 부드러운 그림자: 건물, 성벽, 나무의 윤곽대로 드리운다
      const { sq, cast, lay } = shadows(l, t, width, height);
      homes.forEach(([, x, y, w, h], n) => { const i = faces[n]; if (!i) return; const s = Math.min(w / i.naturalWidth, h / i.naturalHeight); cast(x, y - w * 0.12, () => sq.drawImage(i, -i.naturalWidth * s / 2, -i.naturalHeight * s, i.naturalWidth * s, i.naturalHeight * s)); });
      for (const p of parts) if (p.x !== plan.bridge.x || p.y !== plan.bridge.y) { const x = (p.x - p.y) * W / 4, y = (p.x + p.y - VILLAGE) * H / 4; cast(x, y, () => blocks[p.model]!(sq, 0, 0)); }
      lay(g);
      // 먼 성벽부터 차례로 찍는다
      for (const p of parts) blocks[p.model]!(g, (p.x - p.y) * W / 4, (p.x + p.y - VILLAGE) * H / 4);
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
      if (race === 'demon' || race === 'dragon') { hq.strokeStyle = 'rgba(255,92,20,.3)'; hq.lineWidth = 46; hq.lineJoin = 'round'; hq.beginPath(); for (const [x, y] of plan.river) hq.lineTo(x, y); hq.stroke(); hq.clearRect((plan.bridge.x - plan.bridge.y) * W / 4 - 40, (plan.bridge.x + plan.bridge.y - VILLAGE) * H / 4 - 70, 80, 130); }
      homes.forEach(([, x, y, w, h], n) => { const i = faces[n]; if (!i) return; const s = Math.min(w / i.naturalWidth, h / i.naturalHeight); hq.drawImage(lamp(i), x - i.naturalWidth * s / 2, y - i.naturalHeight * s, i.naturalWidth * s, i.naturalHeight * s); });
      // 문과 창으로 새어 나오는 불빛
      const light = race === 'darkelf' ? '176,110,255' : race === 'undead' ? '150,230,170' : '255,176,84';
      for (const [, x, y, w] of homes) { const d = hq.createRadialGradient(x, y - w * 0.2, 0, x, y - w * 0.2, w * 0.42); d.addColorStop(0, `rgba(${light},.5)`); d.addColorStop(0.35, `rgba(${light},.2)`); d.addColorStop(1, `rgba(${light},0)`); hq.fillStyle = d; hq.fillRect(x - w, y - w, w * 2, w * 2); }
      spread(hot, bloom, 2);
    });
    return () => { gone = true; };
  }, [race, age, level, seed, plan, casts, glow, width, height, k]);
  return <canvas ref={ref} aria-hidden="true" />;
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
