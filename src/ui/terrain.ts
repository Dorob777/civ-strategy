/* 월드맵의 땅을 그래픽 칩으로 그린다: 실사 바탕 땅, 흐르는 물과 빛의 반짝임, 바람에 흔들리는 나무 */
import { CELL, LANDS, type Field, type Tree } from './ground.ts';
import { load } from './paint.ts';

const SIDE = 512, CELLS = 8, SLOT = 256, NOISE = 256, WIDE = 48; // 땅 그림의 크기, 나무 그림판의 칸 수와 칸의 크기, 무늬의 크기, 땅의 종류를 재는 칸(px)

const COMMON = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform float time, night, dim, calm; uniform vec2 from, span; uniform sampler2D wave;
vec3 dusk(vec3 c) { float l = dot(c, vec3(.3, .59, .11)); return mix(c, mix(vec3(l), c, .55) * vec3(.42, .54, .80), dim); }
`;
const QUAD = `${COMMON}
out vec2 p; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); p = from + q * span; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0, 1); }`;
const LAND = `${COMMON}
in vec2 p; out vec4 color;
uniform sampler2DArray ground; uniform sampler2D field, landA, landB; uniform vec2 world, eye, look;
vec2 dx, dy;
/* 같은 그림이 되풀이되어 보이지 않게 자리마다 다르게 민 두 장을 섞는다 */
vec3 tile(float n, vec2 p, float side) {
  float k = texture(wave, p / 1700.).b * 9., a = floor(k), f = k - a; vec2 u = p / side, oa = sin(vec2(3, 7) * a), ob = sin(vec2(3, 7) * (a + 1.));
  vec3 ca = textureGrad(ground, vec3(u + oa, n), dx / side, dy / side).rgb, cb = textureGrad(ground, vec3(u + ob, n), dx / side, dy / side).rgb;
  return mix(ca, cb, smoothstep(.2, .8, f - .1 * dot(ca - cb, vec3(1))));
}
/* 물결 마루에서 잠깐씩 빛나는 점들. 가로로 길쭉하고, 점마다 다른 때에 켜졌다 꺼진다 */
float glint(vec2 p, vec2 size, float rate) {
  vec2 q = p / size, c = floor(q), g = fract(q) - .5; vec3 r = fract(sin(vec3(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)), dot(c, vec2(419.2, 371.9)))) * 43758.5453);
  g -= (r.xy - .5) * vec2(.3, .5); return exp(-dot(g * vec2(3.4, 5.), g * vec2(3.4, 5.))) * pow(.5 + .5 * sin(time * rate * (.6 + r.z) + r.x * 40.), 10.) * step(.35, r.y);
}
vec2 rip(vec2 u) { return texture(wave, u).rg * 2. - 1.; }
void main() {
  dx = dFdx(p); dy = dFdy(p);
  vec2 bent = p + (rip(p / 540.) * 16. + rip(p / 230.) * 7.) * calm; vec4 f = texture(field, (bent / ${CELL}. + .5) / vec2(textureSize(field, 0))), la = texture(landA, p / world), lb = texture(landB, p / world);
  float w[8] = float[](la.r, la.g, la.b, la.a, lb.r, lb.g, lb.b, lb.a), n1 = texture(wave, p / 2900.).b, n2 = texture(wave, p / 760.).b, n3 = texture(wave, p / 170.).a;
  float speed = length(f.zw), sea = 1. - smoothstep(.03, .1, speed), snow = w[0], ice = w[1], swamp = w[6], lava = w[7], total = 0.;
  float d = f.r + ((n2 - .5) * 22. + (n3 - .5) * 10.) * calm;
  vec2 t = 24. / vec2(textureSize(field, 0)) / ${CELL}., u = (p / ${CELL}. + .5) / vec2(textureSize(field, 0));
  vec2 slope = vec2(texture(field, u + vec2(t.x, 0)).g - texture(field, u - vec2(t.x, 0)).g, texture(field, u + vec2(0, t.y)).g - texture(field, u - vec2(0, t.y)).g) * 7. + rip(p / 620.) * .16;
  float bare = clamp((n2 - .66) * 2.6 + (n3 - .5) * .8 + length(slope) * .5 - .2 + smoothstep(34., 2., d + (n3 - .5) * 30.) * 1.1, 0., 1.);
  vec3 c = vec3(0);
  for (int i = 0; i < 8; i++) if (w[i] > .02) {
    vec3 a = tile(float(i * 2), p, 330.), b = a;
    if (bare > .02) { b = tile(float(i * 2 + 1), p, 300.); a = mix(a, b, smoothstep(.25, .75, bare + (dot(b - a, vec3(.5))) * .9)); }
    c += a * w[i]; total += w[i];
  }
  c /= max(total, .01);
  // 바닷가의 모래
  if (sea > .01 && d < 90. && lava + ice + snow < .9) c = mix(c, tile(10., p, 300.) * vec3(.95, .93, .9), sea * smoothstep(80., 30., d + (n3 - .5) * 40.) * (1. - lava - ice - snow));
  // 넓게 달라지는 빛깔, 비탈의 볕과 그늘, 지나가는 구름의 그림자
  c *= mix(.8, 1.18, n1); c = mix(c, c * vec3(1.13, 1.02, .76), smoothstep(.5, .75, texture(wave, p / 1500. + .37).b) * .5 * (1. - snow - ice));
  vec3 sun = normalize(vec3(-.5, -.6, .75)); float shade = dot(normalize(vec3(-slope, 1)), sun) / sun.z; c *= clamp(mix(1., shade, .8), .66, 1.45);
  float cloud = smoothstep(.45, .85, textureLod(wave, p / 5200. + time * vec2(.0022, .0013), 3.).b); c *= 1. - .18 * cloud;
  c *= mix(.62, 1., smoothstep(-4., 14., d));
  c = dusk(mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.16));
  if (d < 6.) {
    float z = clamp(-d / mix(130., 48., smoothstep(.4, .9, speed)), 0., 1.); vec2 go = sea > .5 ? vec2(.1, .06) : f.zw, q = p / 210.;
    float a = fract(time * .22), b = fract(a + .5), m = abs(1. - 2. * a);
    vec2 flow = mix(rip(q - go * a * 1.1), rip(q - go * b * 1.1 + .37), m), n = flow * .9 + rip(p / 97. + time * vec2(.016, .011) - go * time * .05) * .7 + rip(p / 43. - time * vec2(.021, -.017) - go * time * .09) * .55;
    vec3 shallow = vec3(.25, .42, .38), deep = vec3(.035, .145, .19);
    shallow = mix(shallow, vec3(.22, .25, .13), swamp); deep = mix(deep, vec3(.06, .085, .045), swamp); shallow = mix(shallow, vec3(.42, .62, .68), max(ice, snow)); deep = mix(deep, vec3(.05, .2, .29), max(ice, snow)); deep = mix(deep, vec3(.02, .1, .17), sea * .7);
    vec3 v = dusk(mix(shallow, deep, 1. - exp(-z * 3.4))); v = mix(c * mix(vec3(.75, .9, .88), vec3(1), .3), v, smoothstep(0., .42, z + .03));
    // 하늘이 비친 빛
    float face = clamp(.5 + n.y * .55 - n.x * .25, 0., 1.); v = mix(v, mix(vec3(.58, .71, .8), vec3(.13, .19, .33), night), (.1 + .3 * face * face) * smoothstep(0., .3, z));
    // 윤슬: 볕은 넓게, 달빛은 세로로 긴 길을 이루어 물결의 마루마다 반짝인다
    vec2 s = (p - eye) / look; float day = .3 + 1.1 * exp(-dot((s - vec2(.25, -.3)) * vec2(1.3, 1.), (s - vec2(.25, -.3)) * vec2(1.3, 1.)) * 1.6), moon = .1 + 1.25 * exp(-pow((s.x - .12 + n.x * .12) / .3, 2.)) * (.55 + .45 * exp(-s.y * s.y));
    float light = mix(day * (1. - .7 * cloud), moon, night), fine = length(dx) < .9 ? 1. : .35; // 멀리서 보면 점이 뭉개지므로 줄인다
    vec2 o = p + n * 5.; float swell = smoothstep(.35, .75, texture(wave, p / vec2(310., 120.) + time * vec2(.012, .02) - go * time * .03).a), crest = smoothstep(.1, .9, dot(n, vec2(-.3, -.8)));
    float spark = (glint(o, vec2(9., 4.5), 3.1) + glint(o + 31., vec2(6., 3.2), 4.3) * .8 + glint(o * .9 + 77., vec2(14., 6.), 2.2)) * (.25 + 1.3 * swell) * fine * light * 1.5 + crest * (.05 + .16 * swell) * light; spark *= smoothstep(.02, .25, z);
    v += mix(vec3(1., .94, .78), vec3(.74, .86, 1.), night) * spark;
    // 물가의 거품과 밀려오는 파도
    float lap = smoothstep(7., 1., abs(-d - 6. - 4. * sin(time * .8 + n2 * 20.))) * smoothstep(.42, .62, n3 + .1), roll = smoothstep(.8, 1., fract(-d / 62. + time * .11 + n2 * 1.4)) * smoothstep(210., 20., -d) * smoothstep(.4, .65, texture(wave, p / 130. + time * .01).a) * sea;
    v = mix(v, mix(vec3(.9, .95, .95), vec3(.3, .38, .54), night), clamp(lap * mix(.14, .6, sea) + roll * .55 + smoothstep(.5, .9, speed) * smoothstep(.55, .8, texture(wave, p / 74. - go * time * .2).a) * .1, 0., .8) * (1. - swamp * .8));
    // 얼음 땅의 물에는 얼음이 떠 있고, 용암 땅에는 용암이 흐른다
    float floe = smoothstep(.5, .56, texture(wave, p / 330. + time * .0012).b + (.3 - z) * .25) * max(ice, snow * .7); v = mix(v, dusk(vec3(.8, .88, .93)) * (.9 + .15 * n3), floe * smoothstep(0., .1, z));
    float hot = smoothstep(.36, .62, texture(wave, p / 190. - go * time * .012 + flow * .05).a + .12 * sin(time * .7 + n2 * 12.)); v = mix(v, mix(vec3(.13, .035, .02), vec3(1., .42, .07), hot) + vec3(.5, .2, .02) * hot * hot, lava);
    c = mix(c, v, smoothstep(3., -4., d));
  }
  c += vec3(.5, .13, .02) * lava * smoothstep(50., 0., d) * smoothstep(-3., 3., d) * .6;
  // 세계의 끝은 짙은 물빛으로 잠긴다
  float rim = min(min(p.x, p.y), min(world.x - p.x, world.y - p.y)); c = mix(mix(vec3(.05, .13, .17), vec3(.03, .06, .11), night), c, smoothstep(-10., 130., rim));
  color = vec4(c, 1);
}`;
const TREES = `${COMMON}
layout(location = 0) in vec4 box; layout(location = 1) in vec4 kind; uniform float veil; out vec2 uv; flat out vec2 slot; out float leaf; flat out float seed;
void main() {
  float h = float(gl_VertexID >> 1) / 6., x = float(gl_VertexID & 1) - .5, sway = kind.z, wind = texture(wave, box.xy / 2600. - time * vec2(.018, .01)).b; seed = box.x * .37 + box.y * .11;
  float gust = smoothstep(.3, .75, wind), bend = sway * pow(h, 1.6) * (gust * .09 + .05 * (.35 + gust) * sin(time * 1.5 + seed) + .012 * sin(time * 3.7 + seed * 2.3));
  vec2 at = vec2(x * box.z + bend * box.w, -h * box.w); if (veil > .5) at = vec2(at.x + h * box.w * .46, -h * box.w * .26 + 2.);
  vec2 q = (box.xy + at - from) / span; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0, 1);
  slot = vec2(mod(kind.x, ${CELLS}.), floor(kind.x / ${CELLS}.)); uv = vec2(.5 + x * kind.w, 1. - h * kind.y); leaf = sway * smoothstep(.2, .5, h);
}`;
const LEAF = `${COMMON}
in vec2 uv; flat in vec2 slot; in float leaf; flat in float seed; uniform sampler2D art; uniform float veil; out vec4 color;
void main() {
  vec2 u = uv + (texture(wave, uv * 1.7 + seed + time * vec2(.11, .07)).rg - .5) * leaf * .034; vec2 at = (slot + clamp(u, .012, .988)) / ${CELLS}.;
  if (veil > .5) { color = vec4(0, 0, 0, texture(art, at, 2.).a * mix(.42, .3, night)); return; }
  vec4 c = texture(art, at, -.7); c *= min(1.7, 1. / max(c.a, .01)); // 잔잎이 작게 보일 때 흐려지지 않게 한다
  float glint = (texture(wave, uv * 1.1 + seed - time * .05).b - .5) * leaf * .35;
  color = vec4(dusk(mix(vec3(dot(c.rgb, vec3(.3, .59, .11))), c.rgb, 1. + .3 * step(.01, leaf)) * (1.12 + glint)), c.a);
}`;

/** 가장자리가 이어지는 무늬. rg: 물결의 기울기, b: 큰 얼룩, a: 잔 얼룩(모두 0~255) */
function pattern(): Uint8Array {
  const N = NOISE, rnd = (i: number, j: number, n: number) => { let v = Math.imul(i + 1, 374761393) ^ Math.imul(j + 1, 668265263) ^ Math.imul(n + 1, 1274126177); v = Math.imul(v ^ v >>> 13, 1103515245); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
  const cloud = (first: number, times: number, seed: number) => {
    const out = new Float32Array(N * N); let sum = 0;
    for (let o = 0, k = first, a = 1; o < times; o++, k *= 2, a *= 0.5) { sum += a; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x * k / N, v = y * k / N, i = Math.floor(u), j = Math.floor(v), s = (u - i) ** 2 * (3 - 2 * (u - i)), t = (v - j) ** 2 * (3 - 2 * (v - j)), r = (i: number, j: number) => rnd(i % k, j % k, seed + o); out[y * N + x]! += a * ((r(i, j) * (1 - s) + r(i + 1, j) * s) * (1 - t) + (r(i, j + 1) * (1 - s) + r(i + 1, j + 1) * s) * t); } }
    const lo = out.reduce((m, v) => Math.min(m, v)), hi = out.reduce((m, v) => Math.max(m, v)); return out.map(v => (v - lo) / (hi - lo));
  };
  const swell = cloud(6, 4, 1), large = cloud(4, 5, 20), fine = cloud(10, 4, 40), px = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, at = (x: number, y: number) => swell[(y + N) % N * N + (x + N) % N]!, tilt = (v: number) => 127.5 + Math.max(-1, Math.min(1, v * 7)) * 127.5;
    px.set([tilt(at(x + 1, y) - at(x - 1, y)), tilt(at(x, y + 1) - at(x, y - 1)), large[i]! * 255, fine[i]! * 255], i * 4);
  }
  return px;
}

export interface View { x: number; y: number; width: number; height: number; eye: [number, number]; look: [number, number]; time: number; night: number; dim: number; calm: number }
export interface Painter { canvas: HTMLCanvasElement; ready: boolean; on: Field | null; world: (field: Field, landAt: (x: number, y: number) => string, width: number, height: number) => void; trees: (list: Tree[]) => void; draw: (v: View) => void }

/** 그림판 하나를 만들어 계속 쓴다. 그래픽 칩을 쓸 수 없으면 null */
export function painter(): Painter | null {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  let land: WebGLProgram, wood: WebGLProgram, sheet: WebGLBuffer, rows: WebGLVertexArrayObject, blank: WebGLVertexArrayObject, count = 0, shapes: Record<string, { wide: number; tall: number }> = {}, last: Parameters<Painter['world']> | null = null, list: Tree[] = [];
  const names = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>();
  const at = (p: WebGLProgram, n: string) => { const m = names.get(p)!; if (!m.has(n)) m.set(n, gl.getUniformLocation(p, n)); return m.get(n)!; };
  const program = (...code: [string, string]) => {
    const p = gl.createProgram(); code.forEach((text, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getAttachedShaders(p)!.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p));
    names.set(p, new Map()); return p;
  };
  const texture = (unit: number, type: number, wrap: number, mips: boolean) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(type, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]] as const) gl.texParameteri(type, k, v); };
  const me: Painter = {
    canvas, ready: false, on: null,
    world(field, landAt, width, height) {
      last = [field, landAt, width, height]; me.on = field;
      gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, field.w, field.h, 0, gl.RGBA, gl.FLOAT, field.data);
      // 땅의 종류마다의 몫. 둘레를 두 번 흐려 이웃한 땅과 넓게 섞는다
      const w = Math.ceil(width / WIDE), h = Math.ceil(height / WIDE), what = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) what[y * w + x] = LANDS.indexOf(landAt((x + 0.5) * WIDE, (y + 0.5) * WIDE));
      const px = [new Uint8Array(w * h * 4), new Uint8Array(w * h * 4)], R = 3;
      LANDS.forEach((_, n) => { let a = Float32Array.from(what, v => v === n ? 1 : 0); for (const s of [1, w, 1, w]) { const b = new Float32Array(a.length), end = s === 1 ? w : h; for (let i = 0; i < a.length; i++) { const c = s === 1 ? i % w : Math.floor(i / w); let sum = 0; for (let o = -R; o <= R; o++) sum += a[i + (Math.max(0, Math.min(end - 1, c + o)) - c) * s]!; b[i] = sum / (R * 2 + 1); } a = b; } a.forEach((v, i) => { px[n >> 2]![i * 4 + n % 4] = v * 255; }); });
      px.forEach((d, n) => { gl.activeTexture(gl.TEXTURE3 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); });
    },
    trees(next) {
      list = next; const a = new Float32Array(list.length * 8); count = 0;
      for (const o of list) { const s = shapes[`${o.land}-${o.n}`]; if (s) a.set([o.x, o.y + 3, o.w, o.w * s.tall / s.wide, LANDS.indexOf(o.land) * CELLS + o.n - 1, s.tall, o.sway, s.wide * (o.flip ? -1 : 1)], count++ * 8); }
      gl.bindBuffer(gl.ARRAY_BUFFER, sheet); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW);
    },
    draw(v) {
      if (!me.ready || !last || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      const both = (p: WebGLProgram) => { gl.useProgram(p); gl.uniform1f(at(p, 'time'), v.time); gl.uniform1f(at(p, 'night'), v.night); gl.uniform1f(at(p, 'dim'), v.dim); gl.uniform1f(at(p, 'calm'), v.calm); gl.uniform2f(at(p, 'from'), v.x, v.y); gl.uniform2f(at(p, 'span'), v.width, v.height); };
      both(land); gl.uniform2f(at(land, 'world'), last[2], last[3]); gl.uniform2f(at(land, 'eye'), ...v.eye); gl.uniform2f(at(land, 'look'), ...v.look); gl.disable(gl.BLEND); gl.bindVertexArray(blank); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!count) return;
      both(wood); gl.enable(gl.BLEND); gl.bindVertexArray(rows);
      for (const cast of [1, 0]) { gl.uniform1f(at(wood, 'veil'), cast); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 14, count); }
    },
  };
  const start = async () => {
    me.ready = false; names.clear(); land = program(QUAD, LAND); wood = program(TREES, LEAF); blank = gl.createVertexArray(); rows = gl.createVertexArray(); sheet = gl.createBuffer();
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(rows); gl.bindBuffer(gl.ARRAY_BUFFER, sheet); for (const n of [0, 1]) { gl.enableVertexAttribArray(n); gl.vertexAttribPointer(n, 4, gl.FLOAT, false, 32, n * 16); gl.vertexAttribDivisor(n, 1); }
    texture(0, gl.TEXTURE_2D, gl.REPEAT, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NOISE, NOISE, 0, gl.RGBA, gl.UNSIGNED_BYTE, pattern()); gl.generateMipmap(gl.TEXTURE_2D);
    for (const n of [2, 3, 4]) texture(n, gl.TEXTURE_2D, gl.CLAMP_TO_EDGE, false);
    texture(5, gl.TEXTURE_2D, gl.CLAMP_TO_EDGE, true); texture(1, gl.TEXTURE_2D_ARRAY, gl.REPEAT, true); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, SIDE, SIDE, LANDS.length * 2);
    for (const p of [land, wood]) { gl.useProgram(p); ['wave', 'ground', 'field', 'landA', 'landB', 'art'].forEach((n, i) => gl.uniform1i(at(p, n), i)); }
    if (last) me.world(...last);
    const grounds = await Promise.all(LANDS.flatMap(n => [load(`g-${n}.jpg`), load(`g-${n}-2.jpg`)])), arts = await Promise.all(LANDS.flatMap(l => Array.from({ length: CELLS }, async (_, n) => [`${l}-${n + 1}`, await load(`o-${l}-${n + 1}.webp`)] as const)));
    if (gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE1); grounds.forEach((i, n) => { if (i) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, n, SIDE, SIDE, 1, gl.RGBA, gl.UNSIGNED_BYTE, i); }); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    const board = document.createElement('canvas'), q = board.getContext('2d')!; board.width = board.height = CELLS * SLOT; q.imageSmoothingQuality = 'high'; shapes = {};
    arts.forEach(([name, i], n) => { if (!i) return; const room = SLOT - 12, k = room / Math.max(i.naturalWidth, i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k; q.drawImage(i, n % CELLS * SLOT + (SLOT - w) / 2, (Math.floor(n / CELLS) + 1) * SLOT - h - 4, w, h); shapes[name] = { wide: (w + 8) / SLOT, tall: (h + 8) / SLOT }; });
    gl.activeTexture(gl.TEXTURE5); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, board); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    me.ready = true; me.trees(list);
  };
  // 다른 앱을 오래 쓰다 오면 그래픽 칩의 기억이 지워질 수 있다. 돌아오면 다시 만든다
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); me.ready = false; }); canvas.addEventListener('webglcontextrestored', () => void start());
  void start();
  return me;
}
