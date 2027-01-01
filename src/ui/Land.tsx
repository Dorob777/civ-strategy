/* 월드맵의 땅. 잘게 나눈 조각마다 땅 그림을 섞어 깔고, 언덕, 강, 숲, 그림자, 안개, 용암의 빛을 그려 넣는다. 한 번 그린 조각은 남겨 두고 다시 쓴다 */
import { memo, useEffect, useMemo, useRef } from 'react';
import { groves, POND, riverLine, WILDS } from './ground.ts';
import { heave, KINDS, lamp, load, shadows, sheet, spread, sprigs, veils } from './paint.ts';
import { emissive, lit, noise, relief } from './scatter.ts';
import { HAZE, River } from './Scenery.tsx';

type Dot = [number, number];
/** landAt: 이 자리(거리)의 땅. spots: 성, 몬스터, 자원 자리(px) */
export interface Ground { landAt: (x: number, y: number) => string; spots: Dot[]; river: Dot[] }
export const X = 18, Y = 27, TILE = 100; // 거리 1의 화면 크기(px. 행군 시간과는 상관없다), 시작하는 땅과 땅 한 칸의 거리
const SIDE = 560; // 땅 그림(g-*.jpg) 한 장의 크기(px). 월드맵을 넓혀도 그림은 늘리지 않고 더 깐다
const W = 400, H = 600, PAD = 80, CELL = 8, RISE = 54, GW = (W + PAD * 2) / CELL, GH = (H + PAD * 2) / CELL; // 조각의 크기, 이웃과 이어지게 더 그리는 둘레, 땅을 재는 칸, 가장 높은 언덕(px). W, H, PAD는 그림자와 빛 번짐의 눈금(4, 8, 10, 20, 40)으로 나누어떨어져야 조각이 이어진다
const RIVER_HALF = 28;

/** 그림의 밝기를 높이로 보고 노멀 맵과 거칠기로 빛을 입힌 땅 */
const skins = new Map<string, HTMLCanvasElement>();
function skin(i: HTMLImageElement): HTMLCanvasElement {
  let c = skins.get(i.src); if (c) return c;
  const w = i.naturalWidth, h = i.naturalHeight; let q; [c, q] = sheet(w, h); q.drawImage(i, 0, 0);
  const image = q.getImageData(0, 0, w, h), d = image.data, high = new Float32Array(w * h), rough = new Float32Array(w * h);
  for (let n = 0; n < high.length; n++) { const r = d[n * 4]!, g = d[n * 4 + 1]!, b = d[n * 4 + 2]!, top = Math.max(r, g, b); high[n] = (r + g + b) / 765; rough[n] = Math.min(1, 0.6 + (top ? (top - Math.min(r, g, b)) / top : 1)); }
  lit(high, w, h, -0.5, -0.5, 3.5, rough).forEach((s, n) => { const f = 1 + s * 0.16; for (let k = 0; k < 3; k++) d[n * 4 + k] = d[n * 4 + k]! * f; });
  q.putImageData(image, 0, 0); skins.set(i.src, c);
  return c;
}

/** 칸마다의 짙기(0~1)로 만든 가리개 */
const alpha = (f: (i: number) => number) => { const [c, q] = sheet(GW, GH), px = q.createImageData(GW, GH); for (let i = 0; i < GW * GH; i++) px.data[i * 4 + 3] = f(i) * 255; q.putImageData(px, 0, 0); return c; };

/** 조각 하나를 그린다. turn: 차례를 기다린다. 오래 걸리는 일 사이마다 불러 화면에 틈을 준다. k: 1px의 화소 수 */
async function paint(at: Ground, cx: number, cy: number, k: number, turn: () => Promise<boolean>): Promise<HTMLCanvasElement[] | null> {
  const l = cx * W - PAD, t = cy * H - PAD, w = W + PAD * 2, h = H + PAD * 2, ox = l / CELL, oy = t / CELL;
  // 땅의 경계는 노이즈로 구불구불하게 밀고, 몇 칸에 걸쳐 섞는다
  const wx = noise('borderx', GW, GH, 34, 3, ox, oy), wy = noise('bordery', GW, GH, 34, 3, ox, oy), names: string[] = [], what = new Uint8Array(GW * GH);
  for (let i = 0; i < what.length; i++) {
    const x = l + (i % GW + 0.5) * CELL + (wx[i]! - 0.94) * 210, y = t + (Math.floor(i / GW) + 0.5) * CELL + (wy[i]! - 0.94) * 310, name = at.landAt(x / X, y / Y);
    let n = names.indexOf(name); if (n < 0) n = names.push(name) - 1; what[i] = n;
  }
  const blur = (n: number) => { let a = Float32Array.from(what, v => v === n ? 1 : 0); for (const [dx, dy] of [[1, 0], [0, 1]] as const) { const b = new Float32Array(a.length); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let s = 0; for (let o = -3; o <= 3; o++) s += a[Math.max(0, Math.min(GH - 1, y + dy * o)) * GW + Math.max(0, Math.min(GW - 1, x + dx * o))]!; b[y * GW + x] = s / 7; } a = b; } return a; };
  const share = names.map((_, n) => blur(n)), mix = (i: number, f: (land: string) => number) => names.reduce((s, name, n) => s + share[n]![i]! * f(name), 0);
  const near = at.spots.filter(([x, y]) => x > l - 130 && x < l + w + 130 && y > t - 130 && y < t + h + 130), river = at.river.filter(([x], i) => (at.river[i + 1]?.[0] ?? x) > l - 200 && (at.river[i - 1]?.[0] ?? x) < l + w + 200);
  const trees = groves(l - 110, t - 20, l + w + 110, t + h + 130, (x, y) => at.landAt(x / X, y / Y), near, river);
  const files = [...new Set([...names.flatMap(n => [`g-${n}.jpg`, `g-${n}-2.jpg`]), ...trees.filter(o => o.n).map(o => `o-${o.land}-${o.n}.webp`)])], got = new Map(await Promise.all(files.map(async f => [f, await load(f)] as const)));
  if (!await turn()) return null;

  // 언덕과 골짜기. 성과 강의 둘레는 평평하다
  const bumps = noise('worldhill', GW, GH, 46, 3, ox, oy), gap = new Float32Array(GW * GH), hills = bumps.map((n, i) => {
    const x = l + (i % GW + 0.5) * CELL, y = t + (Math.floor(i / GW) + 0.5) * CELL; let d = near.reduce((m, s) => Math.min(m, Math.hypot(s[0] - x, (s[1] - y) * 1.2)), Infinity); gap[i] = Infinity;
    for (let n = 0; n + 1 < river.length; n++) { const [ax, ay] = river[n]!, [bx, by] = river[n + 1]!; if (Math.min(ax, bx) > x + 200 || Math.max(ax, bx) < x - 200) continue; const dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); gap[i] = Math.min(gap[i]!, Math.hypot(x - ax - u * dx, y - ay - u * dy)); }
    d = Math.max(0, Math.min(1, (Math.min(d, gap[i]! + 20) - 55) / 110));
    return Math.max(0, Math.min(1, (n - 0.8) * 1.9)) * d * d * (3 - 2 * d) * mix(i, a => WILDS[a]!.lift);
  });
  // 흙과 자갈이 드러나는 짙기(0~1): 군데군데와 비탈, 물가, 그리고 사람과 몬스터가 밟아 다진 성과 자원지의 둘레
  const patch = noise('worldsoil', GW, GH, 30, 4, ox, oy), bare = patch.map((n, i) => {
    const x = l + (i % GW + 0.5) * CELL, y = t + (Math.floor(i / GW) + 0.5) * CELL, slope = Math.abs(hills[i]! - (hills[i - GW] ?? hills[i]!)) * 7, trod = near.reduce((m, s) => Math.max(m, 1 - Math.hypot(s[0] - x, (s[1] - y + 12) * 1.7) / 85), 0);
    return Math.max(0, Math.min(1, (n - 1.02) * 3.4 + slope + trod * 1.3 + Math.max(0, 1 - (gap[i]! - RIVER_HALF) / 26) * 0.9));
  });
  const [c, g] = sheet(w * k, h * k); g.setTransform(k, 0, 0, k, -l * k, -t * k); g.imageSmoothingQuality = 'high';
  const plane = (): [HTMLCanvasElement, CanvasRenderingContext2D] => { const [c, q] = sheet(w * k, h * k); q.setTransform(k, 0, 0, k, -l * k, -t * k); q.imageSmoothingQuality = 'high'; return [c, q]; };
  const only = (q: CanvasRenderingContext2D, f: (i: number) => number) => { q.globalCompositeOperation = 'destination-in'; q.drawImage(alpha(f), l, t, w, h); q.globalCompositeOperation = 'source-over'; };
  names.forEach((name, n) => {
    const [first, second] = ['', '-2'].map(x => got.get(`g-${name}${x}.jpg`)); if (!first) return;
    const [layer, q] = n ? plane() : [c, g];
    // 같은 땅이 이어지는 곳은 뒤집어 붙여 이음매를 없앤다
    const tiles = (q: CanvasRenderingContext2D, i: HTMLImageElement, off: number) => { const s = skin(i); for (let r = Math.floor(t / SIDE - off); (r + off) * SIDE < t + h; r++) for (let o = Math.floor(l / SIDE - off); (o + off) * SIDE < l + w; o++) { q.save(); q.translate((o + off + 0.5) * SIDE, (r + off + 0.5) * SIDE); q.scale(o % 2 ? -1 : 1, r % 2 ? -1 : 1); q.drawImage(s, -SIDE / 2 - 0.5, -SIDE / 2 - 0.5, SIDE + 1, SIDE + 1); q.restore(); } };
    tiles(q, first, 0);
    // 뒤집은 자리는 좌우가 똑같아 보이므로 반 칸 민 그림으로 덮는다
    const [over, oq] = plane(); tiles(oq, first, 0.5);
    only(oq, i => { const x = (l + (i % GW + 0.5) * CELL + (wx[i]! - 0.94) * 240) / SIDE, y = (t + (Math.floor(i / GW) + 0.5) * CELL + (wy[i]! - 0.94) * 240) / SIDE; return 1.9 - Math.min(Math.abs(x - Math.round(x)), Math.abs(y - Math.round(y))) * 8; });
    q.drawImage(over, l, t, w, h);
    if (second) { oq.clearRect(l, t, w, h); tiles(oq, second, 0.25); only(oq, i => bare[i]!); q.drawImage(over, l, t, w, h); }
    if (!n) return;
    only(q, i => share[n]![i]! / (share.slice(0, n + 1).reduce((v, b) => v + b[i]!, 0) || 1)); g.drawImage(layer, l, t, w, h);
  });
  // 넓은 얼룩: 볕이 든 곳과 그늘진 곳이 번갈아 나온다
  const [tone, tq] = sheet(GW, GH), stain = tq.createImageData(GW, GH); noise('worldtone', GW, GH, 70, 2, ox, oy).forEach((n, i) => { const v = (n - 0.75) * 1.6; stain.data.set(v > 0 ? [255, 240, 190, Math.min(1, v) * 42] : [12, 18, 34, Math.min(1, -v) * 78], i * 4); }); tq.putImageData(stain, 0, 0); g.drawImage(tone, l, t, w, h);
  if (!await turn()) return null;
  const [soil, sq] = sheet(GW, GH), px = sq.createImageData(GW, GH); relief('world', GW, GH, hills, ox, oy).forEach((n, i) => px.data.set(n > 0 ? [255, 244, 215, n * 84] : [14, 20, 36, -n * 84], i * 4)); sq.putImageData(px, 0, 0); g.drawImage(soil, l, t, w, h);
  const rise = heave(g, hills, GW, GH, CELL, RISE, k, l, t), wet = river.some(([, y], i) => Math.min(y, river[i + 1]?.[1] ?? y) < t + h + 60 && Math.max(y, river[i + 1]?.[1] ?? y) > t - 60);
  if (wet) {
    g.save(); g.lineJoin = 'round'; g.beginPath(); for (const [x, y] of river) g.lineTo(x, y);
    for (const [thick, a] of [[74, 0.12], [68, 0.16], [61, 0.24]] as const) { g.lineWidth = thick; g.strokeStyle = `rgba(28,20,12,${a})`; g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; for (const [thick, a] of [[54, 0.35], [51, 0.5], [47, 1]] as const) { g.lineWidth = thick; g.strokeStyle = `rgba(0,0,0,${a})`; g.stroke(); } g.restore();
  }
  if (!await turn()) return null;
  // 용암의 빛을 떼어 둔다
  const fire = names.indexOf('lava'), [hot, hq] = sheet(w / 2, h / 2);
  if (fire >= 0) {
    hq.drawImage(c, 0, 0, hot.width, hot.height); const d = hq.getImageData(0, 0, hot.width, hot.height); emissive(d.data, 165); hq.putImageData(d, 0, 0);
    hq.globalCompositeOperation = 'destination-in'; hq.drawImage(alpha(i => share[fire]![i]!), 0, 0, hot.width, hot.height); hq.globalCompositeOperation = 'source-over';
  }
  hq.setTransform(0.5, 0, 0, 0.5, -l / 2, -t / 2);
  const art = (o: typeof trees[number]) => got.get(`o-${o.land}-${o.n}.webp`), shade = shadows(l, t, w, h);
  for (const o of trees) { const i = art(o); if (i && o.n !== POND) { const high = o.w * i.naturalHeight / i.naturalWidth; shade.cast(o.x, o.y - rise(o.x, o.y), () => shade.sq.drawImage(i, -o.w / 2, -high, o.w, high)); } }
  shade.lay(g);
  const mist = noise('worldfog', GW, GH, 50, 3, ox, oy).map((n, i) => Math.min(1, (Math.max(0, n - 0.8) * 1.5 + 0.3 * Math.exp(-gap[i]! / 60)) * Math.exp(-hills[i]! * 6) * mix(i, a => WILDS[a]!.wet)));
  const veil = veils(mist, GW, GH, CELL, l, t, w, i => { const name = names[what[i]!]!; return HAZE[WILDS[name]!.race]!; });
  let hung = 0; const fog = (until: number) => { while (hung < GH && t + hung * CELL < until) veil(g, hung++); };
  trees.forEach(o => {
    fog(o.y); const y = o.y - rise(o.x, o.y), i = art(o);
    if (!o.n) { const n = Math.floor(o.x * 7 + o.y * 13), { tufts } = sprigs(WILDS[o.land]!.race, k); tufts[n % KINDS]!(g, o.x, y); return; }
    if (!i) return;
    const high = o.w * i.naturalHeight / i.naturalWidth, d = g.createRadialGradient(0, 0, o.w * 0.1, 0, 0, o.w * 0.45); d.addColorStop(0, 'rgba(10,14,10,.45)'); d.addColorStop(1, 'rgba(10,14,10,0)');
    g.save(); g.translate(o.x, y - o.w * 0.05); g.scale(1, 0.42); g.fillStyle = d; g.beginPath(); g.arc(0, 0, o.w * 0.45, 0, 7); g.fill(); g.restore();
    for (const [q, img] of o.land === 'lava' ? [[g, i], [hq, lamp(i)]] as const : [[g, i]] as const) { q.save(); q.translate(o.x, y - high + o.w * 0.08); if (o.flip) q.scale(-1, 1); q.drawImage(img, -o.w / 2, 0, o.w, high); q.restore(); }
  });
  fog(Infinity);
  const crop = (from: HTMLCanvasElement, s: number) => { const [out, q] = sheet(W * s, H * s); q.drawImage(from, -PAD * s, -PAD * s); return out; }, out = [crop(c, k)];
  if (fire >= 0) { const [bloom] = sheet(1, 1); spread(hot, bloom, 2); const e = crop(bloom, 0.5); e.className = 'ember'; out.push(e); }
  return out;
}

// 조각은 한 번에 하나씩만 그려 화면이 멈추지 않게 한다
let line: Promise<unknown> = Promise.resolve();
const done = new Map<string, HTMLCanvasElement[]>(), ROOM = 14e6; // 남겨 두는 조각들의 화소 수(약 56MB)
const keep = (key: string, made: HTMLCanvasElement[]) => { done.set(key, made); let sum = 0; for (const [k, v] of [...done].reverse()) { sum += v[0]!.width * v[0]!.height; if (sum > ROOM && !v[0]!.isConnected) done.delete(k); } };

const Chunk = memo(function Chunk({ at, mark, cx, cy, k }: { at: Ground; mark: string; cx: number; cy: number; k: number }) {
  const ref = useRef<HTMLDivElement>(null), key = `${mark}|${cx},${cy},${k}`;
  useEffect(() => {
    let gone = false; const show = (made: HTMLCanvasElement[]) => ref.current!.replaceChildren(...made), old = done.get(key);
    if (old) { done.delete(key); done.set(key, old); show(old); return; }
    const turn = () => new Promise<boolean>(go => { line = line.then(() => new Promise<void>(next => { if (gone) { go(false); next(); } else setTimeout(() => { go(!gone); setTimeout(next); }); })); });
    void paint(at, cx, cy, k, turn).then(made => { if (made) { keep(key, made); if (!gone) show(made); } });
    return () => { gone = true; };
  }, [key]);
  return <div ref={ref} className="painted" />;
});

/** zoom에 맞춰 늘린 월드맵의 땅. fixed: 게임 내내 그대로인 자리. 강은 이것만 비켜 가므로 길이 바뀌지 않는다. edge: 세계 둘레의 여백(px), view: 보이는 곳 */
export function Land({ landAt, home, fixed, spots, width, height, zoom, edge, view }: { landAt: Ground['landAt']; home: { x: number; y: number }; fixed: Dot[]; spots: Dot[]; width: number; height: number; zoom: number; edge: number; view: { left: number; top: number; width: number; height: number } }) {
  const all = JSON.stringify([home, spots]), river = useMemo(() => riverLine(fixed, width * X, height * Y), [home.x, home.y]), at = useMemo<Ground>(() => ({ landAt, spots, river }), [all, river]);
  const w = W * zoom, h = H * zoom, k = zoom < 0.6 ? 0.75 : 1.25, out = [];
  if (!view.width) return null;
  for (let cy = Math.max(0, Math.floor((view.top - edge - h * 0.3) / h)); cy * H < height * Y && cy * h + edge < view.top + view.height + h * 0.3; cy++) for (let cx = Math.max(0, Math.floor((view.left - edge - w * 0.3) / w)); cx * W < width * X && cx * w + edge < view.left + view.width + w * 0.3; cx++) out.push([cx, cy] as const);
  // 가까이 있는 성이나 자원 자리가 바뀐 조각만 다시 그린다
  return <>{out.map(([cx, cy]) => <div key={`${cx},${cy}`} className="chunk" style={{ left: edge + cx * w, top: edge + cy * h, width: w + 0.6, height: h + 0.6 }}><Water at={at} cx={cx} cy={cy} /><Chunk at={at} mark={JSON.stringify([home.x, home.y, at.spots.filter(([x, y]) => Math.abs(x - (cx + 0.5) * W) < W / 2 + 200 && Math.abs(y - (cy + 0.5) * H) < H / 2 + 200)])} cx={cx} cy={cy} k={k} /></div>)}{['top', 'right', 'bottom', 'left'].map(s => <i key={s} className={`rim ${s}`} />)}</>;
}

/** 이 조각을 지나는 강 */
const Water = memo(function Water({ at, cx, cy }: { at: Ground; cx: number; cy: number }) {
  const line = useMemo(() => at.river.filter((_, i, l) => (l[i + 1]?.[0] ?? Infinity) > cx * W - 60 && (l[i - 1]?.[0] ?? -Infinity) < (cx + 1) * W + 60), [at, cx]), ys = line.map(p => p[1]);
  return Math.min(...ys) - RIVER_HALF < (cy + 1) * H && Math.max(...ys) + RIVER_HALF > cy * H && <River race="human" line={line} half={RIVER_HALF} grain={4} x={cx * W} y={cy * H} width={W} height={H} />;
});
