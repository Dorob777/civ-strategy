/* 도시와 월드맵이 함께 쓰는 그리기 도구 */
import { emissive } from './scatter.ts';

type G = CanvasRenderingContext2D;
/** 0과 1 사이를 천천히 출발해 천천히 멈추게 잇는다 */
export const ease = (p: number) => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
/** 캔버스의 화소를 화면의 크기와 선명도에 맞춘다 */
export function fit(c: HTMLCanvasElement) {
  const dpr = Math.min(2.5, devicePixelRatio), W = c.clientWidth, H = c.clientHeight;
  if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  return [dpr, W, H] as const;
}
/** 셰이더 둘을 이어 쓸 준비를 한다. 기기가 못 만들면 null */
export function program(gl: WebGL2RenderingContext, vert: string, frag: string): WebGLProgram | null {
  const p = gl.createProgram()!; for (const [kind, text] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) { const s = gl.createShader(kind)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); return null; }
  gl.useProgram(p); return p;
}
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
