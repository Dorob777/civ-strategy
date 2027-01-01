/* 절차적 모델링: 그림 파일 없이 규칙으로 성벽, 탑, 성문의 3D 모양을 만든다. 종족, 시대, 중앙성 레벨이 모양을 정한다 */
import { bezier } from '../content/village.ts';

type Dot = [number, number]; // 마을 좌표
type Point = [number, number, number]; // 마을 좌표와 높이
export type Stuff = 'wall' | 'roof' | 'wood' | 'trim' | 'dark';
/** 화면을 향한 면 하나. at: 모양의 가운데에서 잰 화면 자리(px), 아래 변의 두 점이 먼저다. light: 받는 빛(0~1) */
export interface Face { at: Dot[]; light: number; stuff: Stuff }
/** 모양(models) 하나를 세울 마을 좌표. 같은 모양은 한 번만 만들어 여러 자리에 찍는다(인스턴싱) */
export interface Part { x: number; y: number; model: number }

const UP = 24; // 높이 1이 화면에서 차지하는 px
const show = ([x, y, z]: Point): Dot => [(x - y) * 24, (x + y) * 12 - z * UP];
const SUN = [-0.37, 0.68, 0.63]; // 볕은 화면의 왼쪽 위에서 든다
const EYE = [1, 1, 0.82];

/** 아래 모양(z0)과 위 모양(z1)을 이어 만든 덩어리에서 보이는 옆면과 윗면 */
function loft(low: Dot[], high: Dot[], z0: number, z1: number, stuff: Stuff, top: Stuff | null = stuff): Face[] {
  const cx = low.reduce((n, p) => n + p[0], 0) / low.length, cy = low.reduce((n, p) => n + p[1], 0) / low.length, out: Face[] = [];
  low.forEach((a, i) => {
    const j = (i + 1) % low.length, b = low[j]!, c = high[j]!, d = high[i]!, dx = b[0] - a[0], dy = b[1] - a[1], ex = (c[0] + d[0] - a[0] - b[0]) / 2, ey = (c[1] + d[1] - a[1] - b[1]) / 2, ez = z1 - z0;
    let n = [dy * ez, -dx * ez, dx * ey - dy * ex];
    if (n[0]! * ((a[0] + b[0]) / 2 - cx) + n[1]! * ((a[1] + b[1]) / 2 - cy) < 0) n = n.map(v => -v);
    const long = Math.hypot(...n) || 1, dot = (v: number[]) => n.reduce((s, x, k) => s + x * v[k]!, 0) / long;
    if (dot(EYE) <= 0) return;
    const [l, r] = show([...a, 0])[0] < show([...b, 0])[0] ? [[a, d], [b, c]] : [[b, c], [a, d]];
    out.push({ at: [show([...l![0]!, z0]), show([...r![0]!, z0]), show([...r![1]!, z1]), show([...l![1]!, z1])], light: Math.max(0, dot(SUN)), stuff });
  });
  if (top) out.push({ at: high.map(p => show([...p, z1])), light: SUN[2]!, stuff: top });
  return out;
}
const ring = (x: number, y: number, n: number, r: number): Dot[] => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * Math.PI * 2; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });

/** sides: 탑의 각수. cap: 지붕의 옆모습 [반지름의 배수, 높이]. stakes: 늘 나무 말뚝으로 두른다. metal: 금이나 구리로 덮은 지붕 */
interface Style { sides: number; cap: Dot[]; stakes?: boolean; metal?: boolean; wall: string; roof: string }
const CONE: Dot[] = [[1.25, 0], [0, 1.9]], SPIRE: Dot[] = [[1.2, 0], [0.55, 0.8], [0, 2.9]], DOME: Dot[] = [[1.12, 0], [1.05, 0.4], [0.75, 0.9], [0.32, 1.2], [0, 1.7]], HORN: Dot[] = [[1.1, 0], [0.42, 0.7], [0.2, 1.7], [0, 2.7]], LID: Dot[] = [[1.25, 0], [0.7, 0.8], [0.5, 0.85], [0.5, 1.2], [0, 1.5]];
export const STYLES: Record<string, Style> = {
  human: { sides: 12, cap: CONE, wall: '196,182,156', roof: '78,100,152' },
  elf: { sides: 10, cap: SPIRE, wall: '210,200,172', roof: '108,136,72' },
  darkelf: { sides: 6, cap: SPIRE, wall: '104,90,124', roof: '112,70,172' },
  dwarf: { sides: 4, cap: LID, metal: true, wall: '142,140,140', roof: '124,84,54' },
  orc: { sides: 7, cap: CONE, stakes: true, wall: '124,92,66', roof: '132,52,44' },
  beast: { sides: 8, cap: CONE, stakes: true, wall: '158,122,80', roof: '164,92,46' },
  dragon: { sides: 5, cap: HORN, wall: '104,88,86', roof: '134,46,40' },
  angel: { sides: 12, cap: DOME, metal: true, wall: '226,218,198', roof: '208,168,86' },
  demon: { sides: 5, cap: HORN, wall: '76,56,56', roof: '146,36,26' },
  undead: { sides: 6, cap: SPIRE, wall: '128,132,120', roof: '72,92,84' },
};

/** 성을 두른 성벽. walls: 성벽이 지나는 꼭짓점들, gate: 성문의 가운데. 석기 시대는 말뚝 울타리, 청동기 시대는 돌벽, 철기 시대는 지붕을 얹은 탑까지 선다. 중앙성 레벨이 오르면 높아지고 탑이 촘촘해진다 */
export function rampart(walls: { x: number; y: number }[], gate: { x: number; y: number }, bridge: { x: number; y: number }, race: string, age: string, level: number): { models: Face[][]; parts: Part[] } {
  const style = STYLES[race] ?? STYLES.human!, rank = age === 'primitive' ? 0 : age === 'bronze' ? 1 : 2, stakes = style.stakes || rank === 0, models: Face[][] = [], parts: Part[] = [], known = new Map<string, number>();
  const tall = 0.65 + rank * 0.14 + Math.min(level, 10) * 0.04, skin: Stuff = stakes ? 'wood' : 'wall', every = 13 - Math.min(level, 10) * 0.6;
  const put = (x: number, y: number, key: string, make: () => Face[]) => { let model = known.get(key); if (model === undefined) { model = models.push(make()) - 1; known.set(key, model); } parts.push({ x, y, model }); };
  let s = 5; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const tower = (x: number, y: number, r: number, h: number) => put(x, y, `tower${r}`, () => {
    const faces = [...loft(ring(0, 0, style.sides, r * 1.14), ring(0, 0, style.sides, r), 0, h, skin), ...loft(ring(0, 0, style.sides, r * 1.18), ring(0, 0, style.sides, r * 1.18), h, h + 0.16, skin)];
    if (rank === 2) style.cap.slice(1).forEach(([b, z], i) => { const [a, y0] = style.cap[i]!; faces.push(...loft(ring(0, 0, style.sides, r * a), ring(0, 0, style.sides, r * b), h + 0.16 + y0 * r, h + 0.16 + z * r, 'roof', null)); });
    else faces.push(...ring(0, 0, style.sides, r).sort((a, b) => a[0] + a[1] - b[0] - b[1]).flatMap(([a, b]) => loft(ring(a, b, 4, 0.2), ring(a, b, 4, stakes ? 0 : 0.2), h + 0.16, h + 0.42, skin)));
    return faces;
  });
  const wall = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const long = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / long, uy = (b.y - a.y) / long, step = stakes ? 0.44 : 1.1, n = Math.max(1, Math.round(long / step));
    for (let i = 0; i < n; i++) {
      const x = a.x + ux * long * (i + 0.5) / n, y = a.y + uy * long * (i + 0.5) / n;
      if (stakes) { const kind = Math.floor(rnd() * 6), h = tall * (0.9 + kind * 0.04), r = 0.25 + kind * 2 % 5 * 0.012; put(x, y, `stake${kind}`, () => [...loft(ring(0, 0, 6, r), ring(0, 0, 6, r * 0.9), 0, h, 'wood', null), ...loft(ring(0, 0, 6, r * 0.9), ring(0, 0, 6, 0), h, h + 0.34, 'wood', null)]); continue; }
      // 한 칸의 벽과 그 위의 총안. 이웃한 칸이 맞닿은 옆면은 보이지 않으므로 긴 쪽의 면만 남긴다
      put(x, y, `wall${[ux, uy, long / n].map(v => v.toFixed(2))}`, () => {
        const at = (t: number, side: number): Dot => [ux * long / n * t - uy * side, uy * long / n * t + ux * side], box = (t0: number, t1: number, w0: number, w1: number): Dot[] => [at(t0, w0), at(t1, w0), at(t1, w1), at(t0, w1)];
        const body = box(-0.53, 0.53, -0.32, 0.32), teeth = [[-0.34, -0.16], [0.16, 0.34]].map(([p, q]) => box(-0.3, 0.25, p!, q!)).sort((p, q) => p[0]![0] + p[0]![1] - q[0]![0] - q[0]![1]);
        return [...loft(body, body, 0, tall, 'wall').filter((_, k, l) => k === l.length - 1 || !end(l[k]!)), ...teeth.flatMap(p => loft(p, p, tall, tall + 0.24, 'wall'))];
        function end(f: Face) { const [a, b] = f.at as [Dot, Dot], dx = (b[0] - a[0]) / 24, dy = (b[1] - a[1]) / 12; return Math.abs((dx + dy) / 2 * ux + (dy - dx) / 2 * uy) < 0.1; }
      });
    }
  };
  const run = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / every)), at = (i: number) => ({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n });
    for (let i = 0; i < n; i++) { wall(at(i), at(i + 1)); if (i) tower(at(i).x, at(i).y, 0.62, tall + 0.3); }
  };
  walls.forEach((a, i) => {
    const b = walls[(i + 1) % walls.length]!;
    tower(a.x, a.y, 0.85, tall + 0.45);
    if (Math.abs((a.x + b.x) / 2 - gate.x) > 0.01 || Math.abs((a.y + b.y) / 2 - gate.y) > 0.01) return run(a, b);
    // 성문: 굵은 두 탑 사이의 벽과, 베지어 곡선으로 깎은 아치
    const long = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / long, uy = (b.y - a.y) / long, p = (t: number): Dot => [gate.x + ux * t, gate.y + uy * t], g = (t: number, w: number): Dot => [ux * t - uy * w, uy * t + ux * w];
    run(a, { x: p(-1.9)[0], y: p(-1.9)[1] }); run({ x: p(1.9)[0], y: p(1.9)[1] }, b);
    put(gate.x, gate.y, 'gate', () => {
      const h = tall + 0.4, slab = [g(-1.5, -0.35), g(1.5, -0.35), g(1.5, 0.35), g(-1.5, 0.35)], face = ux - uy > 0 ? 0.36 : -0.36;
      const arch = (half: number, high: number): Dot[] => [show([...g(-half, face), 0]), show([...g(half, face), 0]), ...Array.from({ length: 13 }, (_, i) => bezier([half, high * 0.5], [half, high], [0, high * 1.02], i / 12)).map(([t, z]) => show([...g(t, face), z])), ...Array.from({ length: 13 }, (_, i) => bezier([0, high * 1.02], [-half, high], [-half, high * 0.5], i / 12)).map(([t, z]) => show([...g(t, face), z]))];
      return [...loft(slab, slab, 0, h, skin), { at: arch(0.92, h * 0.86), light: 0.75, stuff: 'trim' }, { at: arch(0.76, h * 0.76), light: 0, stuff: 'dark' }];
    });
    for (const t of [-1.9, 1.9]) tower(...p(t), 0.95, tall + 0.6);
  });
  // 다리: 베지어 곡선으로 가운데가 솟은 널과 양쪽 난간
  put(bridge.x, bridge.y, 'bridge', () => Array.from({ length: 12 }, (_, i) => {
    const d = Math.SQRT1_2, t = i * 0.55 - 3.3, z = bezier([0, 0.12], [0, 0.95], [0, 0.12], (i + 0.5) / 12)[1], box = (w0: number, w1: number): Dot[] => [[t, w0], [t + 0.56, w0], [t + 0.56, w1], [t, w1]].map(([a, w]) => [(a! - w!) * d, (a! + w!) * d]);
    return [...loft(box(-1, 1), box(-1, 1), z - 0.12, z, 'wood'), ...[-1.1, 0.92].flatMap(w => loft(box(w, w + 0.18), box(w, w + 0.18), z - 0.12, z + 0.34, skin))];
  }).flat());
  parts.sort((a, b) => a.x + a.y - b.x - b.y);
  return { models, parts };
}

/** L-시스템: 글자마다 정한 규칙으로 문장을 되풀이해 늘린다. F는 뻗고, +와 -는 돌고, [ ]는 가지를 치고 돌아온다. X는 끝눈이다 */
export function grow(axiom: string, rules: Record<string, string>, times: number): string {
  for (let i = 0; i < times; i++) axiom = [...axiom].map(c => rules[c] ?? c).join('');
  return axiom;
}
/** 식물 하나의 모양. lines: 베지어 곡선 가지 [x0, y0, 당기는 점 x, y, x1, y1, 굵기], leaves: 잎이 달리는 끝. 원점은 뿌리이고 위쪽이 -y다 */
export interface Plant { lines: number[][]; leaves: Dot[]; tall: number }
/** 문장을 따라 그리며 식물을 키운다. seed가 다르면 꺾이는 각도와 길이가 달라진다 */
export function plant(text: string, turn: number, step: number, seed: number): Plant {
  let s = seed * 7919 + 17; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647 - 0.5;
  let x = 0, y = 0, a = 0, depth = 0, tall = 0; const back: number[][] = [], out: Plant = { lines: [], leaves: [], tall: 0 };
  for (const c of text) {
    if (c === 'F') {
      const long = step * (1 + rnd() * 0.6), b = a + rnd() * 0.35, cx = x + Math.sin(a) * long * 0.5, cy = y - Math.cos(a) * long * 0.5, nx = cx + Math.sin(b) * long * 0.5, ny = cy - Math.cos(b) * long * 0.5;
      out.lines.push([x, y, cx, cy, nx, ny, Math.max(0.5, 3.2 * 0.62 ** depth)]); [x, y, a] = [nx, ny, b]; tall = Math.max(tall, -y);
    } else if (c === '+' || c === '-') a += (c === '+' ? 1 : -1) * turn * (1 + rnd() * 0.5);
    else if (c === '[') { back.push([x, y, a]); depth++; } else if (c === ']') { [x, y, a] = back.pop() as [number, number, number]; depth--; } else if (c === 'X') out.leaves.push([x, y]);
  }
  out.tall = tall;
  return out;
}
/** 종족마다의 덤불과 풀. rule: 끝눈 X가 자라는 모양, leaf: 잎의 색(없으면 마른 가지), size: 잎의 크기(px), bark: 가지, grass: 풀의 색 */
export const FLORA: Record<string, { rule: string; turn: number; leaf: string | null; size: number; bark: string; grass: string }> = {
  human: { rule: 'F[+X][-X]FX', turn: 0.5, leaf: '112,134,58', size: 5, bark: '92,72,48', grass: '104,128,54' },
  elf: { rule: 'F[+X]F[-X]+X', turn: 0.45, leaf: '122,158,62', size: 5, bark: '104,88,58', grass: '112,140,58' },
  darkelf: { rule: 'F[-X][+X]F-X', turn: 0.6, leaf: '126,82,186', size: 4, bark: '58,46,74', grass: '98,76,138' },
  dwarf: { rule: 'F[+X][-X]F[+X][-X]X', turn: 1.15, leaf: '78,98,76', size: 3.4, bark: '84,70,58', grass: '128,130,116' },
  orc: { rule: 'F[+X]F[-X]-X', turn: 0.7, leaf: null, size: 0, bark: '108,82,62', grass: '158,110,66' },
  beast: { rule: 'F[+X][-X]FX', turn: 0.62, leaf: '196,118,46', size: 5, bark: '98,70,44', grass: '186,154,82' },
  dragon: { rule: 'F[-X]F[+X]-X', turn: 0.75, leaf: '122,66,56', size: 3, bark: '78,62,60', grass: '110,76,68' },
  angel: { rule: 'F[+X][-X]FX', turn: 0.4, leaf: '222,190,104', size: 4.4, bark: '178,162,134', grass: '200,184,126' },
  demon: { rule: 'F[+X]F[-X]+X', turn: 0.8, leaf: '232,92,30', size: 1.8, bark: '52,34,32', grass: '112,46,30' },
  undead: { rule: 'F[-X]F[+X]+X', turn: 0.72, leaf: null, size: 0, bark: '116,116,104', grass: '112,118,98' },
};
