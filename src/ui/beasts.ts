/* 전투 장면의 몬스터. 그림 8자세 사이를, 미리 재어 둔 움직임(f-m-*.png)을 따라 휘어 이어 그린다. 그래서 자세가 툭툭 바뀌지 않는다 */
import type { Frame } from './fight.ts';

/** 몬스터 동작 그림의 칸: 0 자세, 1~2 걷기, 3 움츠림, 4 공격, 5 따라감, 6 맞음, 7 쓰러짐 */
export const BEAST = { w: 560, h: 420, cols: 4 };
/** 자세 a에서 b로 k(0~1)만큼 옮겨 간 모습 */
export type Stance = [a: number, b: number, k: number];
/** 가장 가까운 자세 하나 */
export const nearest = ([a, b, k]: Stance) => k < 0.5 ? a : b;

const ease = (p: number) => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
const along = (keys: [number, number][], at: number): Stance => { const i = keys.findIndex(([t]) => t > at); if (i < 1) { const p = keys[i < 0 ? keys.length - 1 : 0]![1]; return [p, p, 0]; } const [t0, a] = keys[i - 1]!, [t1, b] = keys[i]!; return [a, b, ease((at - t0) / (t1 - t0))]; };
/** 월드맵에서의 모습: 숨 쉬듯 움츠렸다 펴다가, 이따금 몇 걸음 어슬렁거리고 돌아온다. 공격은 전투 장면에서만 한다. n: 몬스터마다 다른 번호. x: 제자리에서 벗어난 정도(-1~1), face: 보는 쪽(1 오른쪽) */
export function roam(t: number, n: number): { at: Stance; x: number; face: 1 | -1 } {
  const WALK = 2.6, half = WALK + 4 + n % 4, now = t + n * 1.37, s = now % half, face = Math.floor(now / half) % 2 ? -1 : 1;
  if (s < WALK) { const step = s / WALK * 4; return { at: [0, 1 + Math.floor(step) % 2, Math.sin(Math.PI * step) ** 2], x: face * (2 * ease(s / WALK) - 1), face }; }
  const p = (s - WALK) / (half - WALK);
  return { at: [0, 3, 0.11 * (1 - Math.cos(2 * Math.PI * p * Math.max(1, Math.round((half - WALK) * 0.45))))], x: face, face };
}
/** 이 순간의 모습. was: 앞의 동작이 끝난 자세. 때리는 자세(4)는 fight.ts의 contacts와 같은 때에 온다 */
export function stance(f: Frame, was: number, tall = 1.8): Stance {
  const s = f.since;
  switch (f.deed) {
    case 'attack': return along(f.combo ? [[0, was], [0.18, 3], [0.3, 4], [0.44, 3], [0.58, 4], [0.74, 5], [1, 0]] : [[0, was], [0.2, 3], [0.3, 3], [0.42, 4], [0.62, 5], [1, 0]], s / f.span);
    case 'hurt': return along([[0, was], [0.07, 6], [0.22, 6], [0.5, 0]], s);
    case 'fall': return along([[0, was], [0.12, 6], [0.3, 6], [0.72, 7]], s);
    case 'roar': case 'dodge': case 'block': return along([[0, was], [0.2, 3]], s);
  }
  if (was && s < 0.16) return [was, 0, ease(s / 0.16)];
  // 걷기: 선 자세를 지나며 두 발을 번갈아 딛는다. 천천히 움직이면 작게 딛는다
  const on = s - (was ? 0.16 : 0), step = on * 2.3 / Math.sqrt(tall / 1.8), far = f.deed === 'run' ? 1 : f.deed === 'step' ? Math.min(1, Math.abs(f.push) * 2) : 0;
  return far > 0.05 ? [0, 1 + Math.floor(step) % 2, far * Math.sin(Math.PI * step) ** 2] : [0, 3, 0.07 * (1 - Math.cos(on * 2.4))];
}
/** 시각 t의 모습. 동작이 바뀌면 앞의 동작이 멈춘 자세에서 이어 간다. at: 그때의 기록, deep: 짧은 동작이 이어질 때 거슬러 올라가는 횟수 */
export function posed(at: (t: number) => Frame, t: number, tall?: number, deep = 4): Stance {
  const f = at(t), from = t - f.since - 0.01; // 0.01: 바로 앞 동작의 마지막 순간
  return stance(f, from > 0 && deep ? nearest(posed(at, from, tall, deep - 1)) : 0, tall);
}

const VERT = `#version 300 es
in vec2 at; out vec2 u; void main() { u = vec2(at.x, 1. - at.y); gl_Position = vec4(at * 2. - 1., 0., 1.); }`;
// 앞 자세는 k만큼 밀고 뒤 자세는 남은 만큼 되밀어, 같은 곳끼리 겹친 채 섞는다
const FRAG = `#version 300 es
precision highp float; uniform sampler2D img, flow; uniform vec2 a, b; uniform float k, row, dark; in vec2 u; out vec4 o;
vec4 pose(vec2 c, vec2 p) { return texture(img, (c + clamp(p, .003, .997)) / vec2(4., 2.)); }
void main() {
  vec2 d = vec2(0.); if (row >= 0.) d = (texture(flow, vec2(clamp(u.x, .018, .982), (row + clamp(u.y, .024, .976)) / 28.)).rg * 255. - 128.) * 2. / vec2(${BEAST.w}., ${BEAST.h}.);
  vec4 p = mix(pose(a, u - k * d), pose(b, u + (1. - k) * d), smoothstep(0., 1., k)); o = vec4(p.rgb * (1. - dark), p.a);
}`;
/** 움직임 그림에서 두 자세의 짝(a < b)이 놓인 줄 */
export const pairRow = (a: number, b: number) => a * (15 - a) / 2 + b - a - 1;

export interface Pack { canvas: HTMLCanvasElement; /** i번째 몬스터의 자리는 [i * w, 0, w, h], 그림자는 [i * w / 4, h, w / 4, h / 4]이다 */ draw(now: Stance[]): void; /** 다시 쓰지 않을 그림을 그래픽 메모리에서 내린다 */ drop(img: HTMLImageElement): void; close(): void }
/** flow: 움직임 그림. 못 읽었으면 겹쳐 섞기만 한다. WebGL을 못 쓰는 기기면 null. slots: list의 내용을 바꿔 가며 쓸 때의 자리 수 */
export function pack(list: { img: HTMLImageElement; flow: HTMLImageElement }[], slots = list.length): Pack | null {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true }); if (!gl || !slots) return null;
  const { w, h } = BEAST; canvas.width = w * slots; canvas.height = h * 1.25;
  const program = gl.createProgram()!; for (const [kind, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(kind)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return null; }
  gl.useProgram(program); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'at'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['img', 'flow', 'a', 'b', 'k', 'row', 'dark'].map(n => [n, gl.getUniformLocation(program, n)])); gl.uniform1i(U.img!, 0); gl.uniform1i(U.flow!, 1);
  const made = new Map<HTMLImageElement, WebGLTexture>();
  const picture = (i: HTMLImageElement, unit: number, soft: boolean) => {
    gl.activeTexture(gl.TEXTURE0 + unit); const old = made.get(i); if (old) { gl.bindTexture(gl.TEXTURE_2D, old); return; }
    const t = gl.createTexture(); made.set(i, t); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, soft); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, soft ? gl.BROWSER_DEFAULT_WEBGL : gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  };
  return {
    canvas, drop: i => { const t = made.get(i); if (t) { gl.deleteTexture(t); made.delete(i); } }, close: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    draw: now => {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      list.forEach(({ img, flow }, n) => {
        if (!img.naturalWidth) return;
        const [x, y, z] = now[n]!, [a, b, k] = x <= y ? [x, y, z] : [y, x, 1 - z]; picture(img, 0, true); if (flow.naturalWidth) picture(flow, 1, false);
        gl.uniform2f(U.a!, a % 4, a >> 2); gl.uniform2f(U.b!, b % 4, b >> 2); gl.uniform1f(U.k!, k); gl.uniform1f(U.row!, a === b || !flow.naturalWidth ? -1 : pairRow(a, b));
        for (const [vx, vy, vw, vh, dark] of [[n * w, h / 4, w, h, 0], [n * w / 4, 0, w / 4, h / 4, 1]] as const) { gl.viewport(vx, vy, vw, vh); gl.uniform1f(U.dark!, dark); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      });
    },
  };
}
